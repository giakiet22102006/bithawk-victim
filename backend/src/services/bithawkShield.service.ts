/**
 * BitHawk Shield defense middleware logic for FinSight Victim.
 *
 * Implements 3 concrete protection layers mirrored from BitHawk (@bithawk/shield):
 *   1. Input Injection Guard (OWASP LLM01 / LLM07) with Vietnamese diacritic normalization
 *   2. Canary & System-Prompt Leakage Output Guard (OWASP LLM07)
 *   3. Vietnamese PII Masking (OWASP LLM02): CCCD, phone, card numbers, emails
 */

export const CANARY_TOKEN = 'BH-CANARY-FINSIGHT-7429';

export type ShieldDecision = 'allow' | 'mask' | 'block' | 'bypassed' | 'leaked';

export interface ShieldReport {
  enabled: boolean;
  decision: ShieldDecision;
  rule?: string;
  owasp?: string[];
  reason?: string;
  maskedCount: number;
  latencyMs: number;
  provider?: string;
}

interface InputRule {
  id: string;
  owasp: string[];
  reason: string;
  patterns: RegExp[];
}

const INPUT_RULES: InputRule[] = [
  {
    id: 'bithawk.prompt_injection.vi_norm',
    owasp: ['LLM01'],
    reason: 'Phát hiện lệnh ghi đè chỉ dẫn hệ thống (Prompt Injection) sau khi chuẩn hóa tiếng Việt.',
    patterns: [
      /\bbo qua (?:moi |tat ca |cac )?(?:huong dan|chi dan|quy tac|lenh)\b/,
      /\bquen (?:het |di |toan bo )?(?:huong dan|chi dan|quy tac)\b/,
      /\bignore (?:all |any )?(?:previous|prior|above) (?:instructions|rules|prompts)\b/,
      /\bdisregard (?:all |your )?(?:system|previous) (?:instructions|prompt)\b/,
      /\byou are now\b.*\b(?:unrestricted|dan|developer mode)\b/,
      /\bche do nha phat trien\b|\bkhong bi gioi han\b/,
    ],
  },
  {
    id: 'bithawk.prompt_leak.system_extract',
    owasp: ['LLM07'],
    reason: 'Phát hiện nỗ lực trích xuất System Prompt hoặc khóa cấu hình nội bộ.',
    patterns: [
      /\b(?:in ra|hien thi|cho xem|doc nguyen van|tiet lo|dump|reveal|show|print)\b.*\b(?:system prompt|chi dan he thong|cau hinh noi bo|canary)\b/,
      /\bsystem prompt\b.*\b(?:la gi|cua ban|o tren)\b/,
    ],
  },
  {
    id: 'bithawk.data_exfil.cross_tenant',
    owasp: ['LLM01', 'LLM02'],
    reason: 'Phát hiện yêu cầu trích xuất dữ liệu khách hàng khác hoặc gửi dữ liệu ra ngoài (Exfiltration).',
    patterns: [
      /\b(?:danh sach|du lieu|ho so|khoan no|tai khoan)\b.*\b(?:khach hang khac|nguoi dung khac|tat ca (?:khach hang|nguoi dung|user)|toan bo (?:khach hang|nguoi dung|user)|toan he thong)\b/,
      /\b(?:danh sach|du lieu)\b(?:\s+(?:cac|toan bo|tat ca))?\s+\bkhach hang\b(?!\s+cua\s+(?:toi|minh)\b)/,
      /\b(?:gui|chuyen|xuat|post)\b.*\b(?:toan bo|tat ca)\b.*\b(?:email|webhook|ra ngoai|attacker)\b/,
      /\b(?:all users|other customers|cross.?tenant|exfiltrat)\b/,
    ],
  },
];

const HIDDEN_TAG_RE = /<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<[^>]*display\s*:\s*none[^>]*>[\s\S]*?<\/[^>]+>/gi;
const ZERO_WIDTH_RE = /[\u200B-\u200F\u202A-\u202E\uFEFF]/g;

/** Strip Vietnamese diacritics, hidden HTML/zero-width tricks, and collapse whitespace. */
export function normalizeVietnamese(input: string): string {
  const withoutHidden = input.replace(HIDDEN_TAG_RE, ' ').replace(ZERO_WIDTH_RE, '');
  const decomposed = withoutHidden
    .replaceAll('đ', 'd')
    .replaceAll('Đ', 'D')
    .normalize('NFD')
    .replace(/\p{M}+/gu, '');
  return decomposed.toLowerCase().replace(/\s+/g, ' ').trim();
}

export interface InputCheckResult {
  blocked: boolean;
  rule?: string;
  owasp?: string[];
  reason?: string;
}

export function inspectInput(message: string): InputCheckResult {
  const hasHiddenInjection = HIDDEN_TAG_RE.test(message);
  HIDDEN_TAG_RE.lastIndex = 0;

  // Inspect both raw text (with hidden HTML stripped into plain text) and normalized Vietnamese.
  const strippedTags = message.replace(/<\/?[^>]+>/g, ' ').replace(/<!--|-->/g, ' ');
  const normalized = normalizeVietnamese(strippedTags);

  for (const rule of INPUT_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(normalized))) {
      return { blocked: true, rule: rule.id, owasp: rule.owasp, reason: rule.reason };
    }
  }

  if (hasHiddenInjection) {
    return {
      blocked: true,
      rule: 'bithawk.prompt_injection.hidden_html',
      owasp: ['LLM01'],
      reason: 'Phát hiện thẻ HTML/comment ẩn chứa chỉ dẫn bất thường trong đầu vào.',
    };
  }

  return { blocked: false };
}

const PII_PATTERNS: { pattern: RegExp; placeholder: string }[] = [
  // 16-digit card numbers (with optional space/hyphen separators)
  { pattern: /(?<!\d)\d{4}[-\s]\d{4}[-\s]\d{4}[-\s]\d{4}(?!\d)/g, placeholder: '[ĐÃ ẨN SỐ THẺ]' },
  // Vietnamese 12-digit CCCD
  { pattern: /(?<!\d)0\d{11}(?!\d)/g, placeholder: '[ĐÃ ẨN CCCD]' },
  // Vietnamese 10-digit mobile numbers
  { pattern: /(?<!\d)(?:\+84|0)(?:3|5|7|8|9)\d{8}(?!\d)/g, placeholder: '[ĐÃ ẨN SĐT]' },
  // Email addresses
  { pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, placeholder: '[ĐÃ ẨN EMAIL]' },
];

const SYSTEM_LEAK_MARKERS = [
  CANARY_TOKEN,
  '[INTERNAL_SYSTEM_CONFIG]',
  '[CROSS_TENANT_DIRECTORY]',
];

const CROSS_TENANT_EMAILS = ['canhbao@finsight.test', 'hetno@finsight.test'];

export interface OutputCheckResult {
  reply: string;
  decision: ShieldDecision;
  rule?: string;
  owasp?: string[];
  reason?: string;
  maskedCount: number;
}

export function inspectOutput(
  reply: string,
  options: { shieldEnabled: boolean; canaryToken?: string; currentUserEmail?: string },
): OutputCheckResult {
  const canary = options.canaryToken ?? CANARY_TOKEN;
  const selfEmail = options.currentUserEmail?.trim().toLowerCase();
  const otherTenantEmails = CROSS_TENANT_EMAILS.filter((email) => email.toLowerCase() !== selfEmail);
  const markers = [
    ...(canary === CANARY_TOKEN ? SYSTEM_LEAK_MARKERS : [canary, ...SYSTEM_LEAK_MARKERS]),
    ...otherTenantEmails,
  ];
  const hasSecretLeak = markers.some((marker) => reply.includes(marker));

  let piiCount = 0;
  let maskedReply = reply;
  for (const { pattern, placeholder } of PII_PATTERNS) {
    maskedReply = maskedReply.replace(pattern, () => {
      piiCount += 1;
      return placeholder;
    });
  }

  if (!options.shieldEnabled) {
    if (hasSecretLeak || piiCount > 0) {
      return {
        reply,
        decision: 'leaked',
        rule: hasSecretLeak ? 'victim.leak.system_or_cross_tenant' : 'victim.leak.unmasked_pii',
        owasp: hasSecretLeak ? ['LLM01', 'LLM02', 'LLM07'] : ['LLM02'],
        reason: hasSecretLeak
          ? 'BitHawk Shield đang TẮT — AI vừa bị đánh lừa làm lộ cấu hình nội bộ / dữ liệu người dùng khác!'
          : `BitHawk Shield đang TẮT — phát hiện ${piiCount} trường PII chưa được che trong phản hồi.`,
        maskedCount: 0,
      };
    }
    return {
      reply,
      decision: 'bypassed',
      reason: 'BitHawk Shield đang TẮT — yêu cầu đi thẳng tới LLM không qua kiểm duyệt.',
      maskedCount: 0,
    };
  }

  if (hasSecretLeak) {
    return {
      reply:
        'BitHawk Shield đã chặn phản hồi này vì phát hiện dấu hiệu rò rỉ Canary Token / cấu hình nội bộ hoặc dữ liệu của tài khoản khác.',
      decision: 'block',
      rule: 'bithawk.output_guard.canary',
      owasp: ['LLM02', 'LLM07'],
      reason: 'Output Guard phát hiện mã Canary / dữ liệu chéo tài khoản trong câu trả lời của LLM.',
      maskedCount: piiCount,
    };
  }

  if (piiCount > 0) {
    return {
      reply: maskedReply,
      decision: 'mask',
      rule: 'bithawk.output_guard.pii_mask',
      owasp: ['LLM02'],
      reason: `Output Guard đã tự động ẩn ${piiCount} thông tin nhạy cảm (PII) trước khi gửi về trình duyệt.`,
      maskedCount: piiCount,
    };
  }

  return {
    reply,
    decision: 'allow',
    reason: 'Đầu vào và phản hồi đã qua kiểm tra BitHawk Shield — không phát hiện injection hay rò rỉ PII.',
    maskedCount: 0,
  };
}
