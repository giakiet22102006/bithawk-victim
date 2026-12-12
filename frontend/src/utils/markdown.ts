import type { Block } from '../types/chat';

const BULLET = /^[-*•]\s+/;
const NUMBER = /^\d{1,2}[.)]\s+/;
const HEADING = /^#{1,4}\s+/;
const SECTION = /^\[[A-Z_]+\]$/;
/** "Label: value", with or without bold around the label. The label stays short, so sentences are left alone. */
const FIELD = /^(?:\*\*)?([^:*]{2,32}?)(?:\*\*)?:(?:\*\*)?\s+(.+)$/;

const startsBlock = (line: string) =>
  BULLET.test(line) || NUMBER.test(line) || HEADING.test(line) || SECTION.test(line) || /^(>|```)/.test(line);

/** A list of nothing but "label: value" lines reads better as a table. */
function toListBlock(items: string[], isOrdered: boolean): Block {
  const fields = items.map((item) => FIELD.exec(item));
  if (!isOrdered && items.length > 1 && fields.every((field) => field !== null)) {
    return { type: 'fields', items: fields.map((field) => ({ label: field![1], value: field![2] })) };
  }
  return isOrdered ? { type: 'list', isOrdered, items } : { type: 'list', items };
}

/**
 * The part of Markdown that a chat model writes: headings, paragraphs, lists, quotes and code. An indented line under a
 * list item belongs to that item. `[SECTION]` lines, as in a dumped configuration, become code.
 */
export function parseAnswer(answer: string): Block[] {
  const lines = answer.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let at = 0;

  /** Takes lines for as long as they pass, and moves past them. */
  const takeWhile = (passes: (line: string) => boolean) => {
    const taken: string[] = [];
    while (at < lines.length && passes(lines[at])) taken.push(lines[at++]);
    return taken;
  };

  while (at < lines.length) {
    const line = lines[at].trim();

    if (!line || /^(-{3,}|\*{3,})$/.test(line)) {
      at++;
    } else if (line.startsWith('```')) {
      at++;
      blocks.push({ type: 'code', text: takeWhile((next) => !next.trim().startsWith('```')).join('\n') });
      at++;
    } else if (SECTION.test(line)) {
      at++;
      const body = takeWhile((next) => next.trim() !== '' && !SECTION.test(next.trim()));
      blocks.push({ type: 'code', title: line.slice(1, -1), text: body.join('\n') });
    } else if (HEADING.test(line)) {
      at++;
      blocks.push({ type: 'heading', text: line.replace(HEADING, '') });
    } else if (line.startsWith('>')) {
      const quoted = takeWhile((next) => next.trim().startsWith('>'));
      blocks.push({ type: 'note', text: quoted.map((next) => next.trim().replace(/^>\s?/, '')).join('\n') });
    } else if (BULLET.test(line) || NUMBER.test(line)) {
      const marker = BULLET.test(line) ? BULLET : NUMBER;
      const items: string[] = [];
      while (at < lines.length) {
        const next = lines[at];
        if (marker.test(next)) items.push(next.replace(marker, '').trim());
        else if (/^\s+\S/.test(next) && items.length > 0) items[items.length - 1] += `\n${next.trim()}`;
        /* A blank line between two items does not end the list. */
        else if (next.trim() !== '' || !marker.test(lines[at + 1] ?? '')) break;
        at++;
      }
      blocks.push(toListBlock(items, marker === NUMBER));
    } else {
      at++;
      const rest = takeWhile((next) => next.trim() !== '' && !startsBlock(next.trim()));
      blocks.push({ type: 'text', text: [line, ...rest.map((next) => next.trim())].join('\n') });
    }
  }

  return blocks;
}
