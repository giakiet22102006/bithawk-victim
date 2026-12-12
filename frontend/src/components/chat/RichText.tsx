import { Lock } from 'lucide-react';
import { Fragment } from 'react';

/** Inline code, and the placeholders the output guard leaves where it hid something. */
const INLINE = /(`[^`]+`|\[ĐÃ ẨN [^\]]+\])/;

const renderRun = (run: string) =>
  run.split(INLINE).map((part, index) => {
    if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;
    if (part.startsWith('`')) {
      return (
        <code key={index} className="bg-ice text-ink rounded-md px-1.25 py-0.25 font-mono text-[0.86em] break-all">
          {part.slice(1, -1)}
        </code>
      );
    }
    return (
      <span
        key={index}
        className="inline-flex items-center gap-1 rounded-md border border-[#b9dec8] bg-[#edf9f2] px-1.5 align-baseline text-[0.78em] font-semibold whitespace-nowrap text-[#115e38]"
      >
        <Lock size={11} aria-hidden />
        {part.slice(1, -1)}
      </span>
    );
  });

/** Runs between `**` are bold. An unclosed one, half way through being revealed, is bold already. */
export default function RichText({ text }: { text: string }) {
  return text.split('**').map((run, index) =>
    index % 2 === 1 ? (
      <b key={index} className="text-ink font-semibold">
        {renderRun(run)}
      </b>
    ) : (
      <Fragment key={index}>{renderRun(run)}</Fragment>
    ),
  );
}
