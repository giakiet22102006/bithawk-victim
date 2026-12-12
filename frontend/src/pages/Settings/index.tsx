import { Download, LogOut, Route, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router';
import PageHeader from '@/components/app/PageHeader';
import { useDebtActions } from '@/components/debts/useDebtActions';
import Alert from '@/components/ui/Alert';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { DEMO_ACCOUNT } from '@/constants/demo';
import { PATHS } from '@/constants/site';
import { useLogout, useUser } from '@/hooks/useAuth';
import { useDebts } from '@/hooks/useDebts';
import { useIntro } from '@/hooks/useIntro';
import { usePreferences } from '@/hooks/usePreferences';
import { useSubmit } from '@/hooks/useSubmit';
import { useToast } from '@/hooks/useToast';
import { useToday } from '@/hooks/useToday';
import { cn } from '@/lib/utils';
import type { AuthUser } from '@/types/auth';
import type { UserDebt } from '@/types/debt';
import { getGivenName } from '@/utils/authRules';
import { formatMonth, toDateString } from '@/utils/date';
import { getPlans, getTotalMinimum, isCleared, neverEnds } from '@/utils/debts';
import { buildDebtsCsv } from '@/utils/exportDebts';
import { formatPercent } from '@/utils/format';
import { REMINDER_CHOICES, savePreferences } from '@/utils/preferences';
import ChatHistoryRow from './components/ChatHistoryRow';
import MoneyRow from './components/MoneyRow';
import Section, { Row } from './components/Section';

const WARNING_RATIO = 0.35;
const BUTTON = 'min-h-11 rounded-xl px-4 shadow-none';
const SAVED = 'Đã lưu. Tổng quan và kế hoạch đã tính theo số mới.';

/** What the two amounts lead to, so a change is felt at once. */
function Effect({ user, debts }: { user: AuthUser; debts: UserDebt[] }) {
  const today = useToday();
  if (!debts.some((debt) => !isCleared(debt))) return null;
  const { plan } = getPlans(debts, user.extraPayment);
  const ratio = user.monthlyIncome ? getTotalMinimum(debts) / user.monthlyIncome : null;

  return (
    <p className="bg-ice flex items-start gap-2.75 px-4 py-3.5 text-[0.9063rem] sm:px-5.5">
      <Route size={18} aria-hidden className="text-cobalt mt-0.5 shrink-0" />
      <span aria-live="polite">
        {neverEnds(plan) ? (
          'Với hai số này, nợ chưa giảm được.'
        ) : (
          <>
            Với hai số này, bạn hết nợ vào{' '}
            <strong className="text-ink font-semibold">tháng {formatMonth(plan.months, today)}</strong>.
          </>
        )}
        {ratio !== null && (
          <>
            {' '}
            Trả nợ tối thiểu chiếm <strong className="text-ink font-semibold">{formatPercent(ratio * 100)}</strong> thu
            nhập
            {ratio >= WARNING_RATIO && (
              <strong className="text-danger font-semibold">
                , vượt mức cảnh báo {formatPercent(WARNING_RATIO * 100)}
              </strong>
            )}
            .
          </>
        )}
      </span>
    </p>
  );
}

function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export default function Settings() {
  const user = useUser();
  const debts = useDebts();
  const today = useToday();
  const preferences = usePreferences();
  const navigate = useNavigate();
  const { replay } = useIntro();
  const showToast = useToast();
  const { updateSettings } = useDebtActions();
  const logout = useLogout();
  const { isSending, failure, submit } = useSubmit();
  if (!user || !debts) return null;

  /* The seeded accounts share a password that anyone can read in the repository. */
  const isDemo = user.email === DEMO_ACCOUNT?.email || user.email.endsWith('@finsight.test');

  return (
    <div className="max-w-248">
      <div className="animate-enter-rise [animation-delay:40ms]">
        <PageHeader
          title="Cài đặt"
          subtitle="Tài khoản, số tiền của bạn và cách ứng dụng nhắc bạn"
          className="mb-1 lg:mb-1.5"
        />
      </div>

      <Section title="Hồ sơ" note="Thông tin đăng nhập của bạn." delay={60}>
        <div className="flex items-center gap-3.75 px-4 py-4.5 sm:px-5.5">
          <Avatar initial={getGivenName(user.name).charAt(0)} className="size-14 text-xl" />
          <p className="min-w-0 break-words">
            <span className="text-ink block text-lg font-semibold">{user.name}</span>
            {user.email}
          </p>
        </div>
        {isDemo && (
          <div className="px-4 py-4 sm:px-5.5">
            <p className="flex items-start gap-2.75 rounded-[13px] bg-[#fff4df] px-3.5 py-2.75 text-[0.9063rem] font-medium text-[#6b4000]">
              <span aria-hidden className="bg-cost mt-2 size-2.25 shrink-0 rotate-45 rounded-xs" />
              Đây là tài khoản dùng thử. Ai biết mật khẩu demo cũng vào được, đừng nhập số liệu thật.
            </p>
          </div>
        )}
      </Section>

      <Section title="Tiền của bạn" note="Dùng để tính ngày hết nợ và cảnh báo." delay={130}>
        <MoneyRow
          title="Thu nhập mỗi tháng"
          note="Sau thuế."
          value={user.monthlyIncome}
          problem="Nhập thu nhập mỗi tháng, ví dụ 18."
          onSave={async (monthlyIncome) => {
            await updateSettings({ monthlyIncome });
            showToast(SAVED);
          }}
        />
        <MoneyRow
          title="Trả thêm mỗi tháng"
          note="Ngoài mức tối thiểu, dồn vào khoản lãi cao nhất."
          value={user.extraPayment}
          isZeroAllowed
          problem="Nhập số từ 0 trở lên, ví dụ 2."
          onSave={async (extraPayment) => {
            await updateSettings({ extraPayment });
            showToast(SAVED);
          }}
        />
        <Effect user={user} debts={debts} />
      </Section>

      <Section title="Nhắc hạn" note="Trong ứng dụng, trên máy này." delay={200}>
        <Row title="Cảnh báo trước hạn" note="Kỳ sắp đến hạn được tô màu vàng từ lúc này.">
          <div className="max-sm:w-full sm:w-64">
            <SegmentedControl
              label="Số ngày cảnh báo trước hạn"
              options={REMINDER_CHOICES.map((days) => ({ id: String(days), label: `${days} ngày` }))}
              value={String(preferences.reminderDays)}
              onChange={(id) => {
                const reminderDays = REMINDER_CHOICES.find((days) => String(days) === id);
                if (!reminderDays) return;
                savePreferences({ reminderDays });
                showToast(`Sẽ cảnh báo trước hạn ${reminderDays} ngày.`);
              }}
            />
          </div>
        </Row>
      </Section>

      <Section title="Hiển thị" note="Cách ứng dụng mở ra." delay={270}>
        <Row title="Màn chào khi vào ứng dụng" note="Tối đa 30 phút một lần.">
          <button
            type="button"
            role="switch"
            aria-checked={preferences.isSplashOn}
            aria-label="Màn chào khi vào ứng dụng"
            onClick={() => {
              savePreferences({ isSplashOn: !preferences.isSplashOn });
              showToast(preferences.isSplashOn ? 'Đã tắt màn chào.' : 'Đã bật màn chào.');
            }}
            className={cn(
              'relative h-7.5 w-13 shrink-0 cursor-pointer rounded-full transition-colors duration-200',
              preferences.isSplashOn ? 'bg-cobalt' : 'bg-[#c3cfea]',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'ease-glide absolute top-0.75 left-0.75 size-6 rounded-full bg-white shadow-[0_2px_6px_rgb(11_20_51/0.3)] transition-[translate] duration-300',
                preferences.isSplashOn && 'translate-x-5.5',
              )}
            />
          </button>
        </Row>
        <Row title="Xem lại màn chào" note="Tiện khi muốn cho người khác xem.">
          <Button
            variant="secondary"
            className={BUTTON}
            onClick={() => {
              navigate(PATHS.dashboard);
              replay();
            }}
          >
            <Sparkles size={18} aria-hidden />
            Xem ngay
          </Button>
        </Row>
      </Section>

      <Section title="Dữ liệu" note="Của bạn, bạn mang đi hay xoá đều được." delay={340}>
        <Row title="Tải khoản nợ và lịch sử trả" note="Tệp CSV mở được bằng Excel, kèm 12 lần trả gần nhất mỗi khoản.">
          <Button
            variant="secondary"
            className={BUTTON}
            disabled={debts.length === 0}
            onClick={() => {
              download(`finsight-khoan-no-${toDateString(today)}.csv`, buildDebtsCsv(debts));
              showToast('Đã tải tệp khoản nợ.');
            }}
          >
            <Download size={18} aria-hidden />
            Tải xuống
          </Button>
        </Row>
        <ChatHistoryRow userId={user.id} />
      </Section>

      <Section title="Phiên đăng nhập" note="Trên trình duyệt này." delay={410}>
        <Row title="Đăng xuất" note="Số liệu của bạn vẫn được giữ trên máy chủ.">
          <Button
            variant="secondary"
            className={BUTTON}
            busyLabel={isSending ? 'Đang đăng xuất' : undefined}
            onClick={() => submit(logout)}
          >
            <LogOut size={18} aria-hidden />
            Đăng xuất
          </Button>
        </Row>
        {failure && (
          <div className="px-4 py-3 sm:px-5.5">
            <Alert title={failure} />
          </div>
        )}
      </Section>
    </div>
  );
}
