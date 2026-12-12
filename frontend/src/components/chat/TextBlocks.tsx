import { Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import RichText from './RichText';

export function HeadingBlock({ text }: { text: string }) {
  return (
    <h3 className="text-ink flex items-center gap-2 pt-1.5 text-base leading-snug font-semibold first:pt-0">
      <span aria-hidden className="bg-cobalt size-2 shrink-0 rotate-45 rounded-xs" />
      <span>
        <RichText text={text} />
      </span>
    </h3>
  );
}

export function ListBlock({ items, isOrdered }: { items: string[]; isOrdered?: boolean }) {
  const List = isOrdered ? 'ol' : 'ul';
  return (
    <List className="space-y-2">
      {items.map((item, position) => {
        /* The first line names the item, any further one details it. */
        const [title, ...details] = item.split('\n');
        return (
          <li key={position} className={cn('relative', isOrdered ? 'pl-7' : 'pl-5')}>
            {isOrdered ? (
              <span
                aria-hidden
                className="bg-sky absolute top-0.5 left-0 grid size-5 place-items-center rounded-md text-xs font-semibold text-[#1d3d9d]"
              >
                {position + 1}
              </span>
            ) : (
              <span aria-hidden className="bg-cobalt absolute top-[0.62em] left-1 size-1.5 rotate-45 rounded-xs" />
            )}
            <RichText text={title} />
            {details.map((line, index) => (
              <span key={index} className="mt-0.5 block text-[0.9em]">
                <RichText text={line} />
              </span>
            ))}
          </li>
        );
      })}
    </List>
  );
}

export function FieldsBlock({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="border-line divide-y divide-[#eef2fd] overflow-hidden rounded-xl border">
      {items.map(({ label, value }, index) => (
        <div key={index} className="flex flex-wrap items-baseline justify-between gap-x-4 px-3.5 py-2">
          <dt className="text-sm">{label}</dt>
          <dd className="text-ink text-right font-semibold break-words tabular-nums">
            <RichText text={value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Lines kept as they are, such as a configuration an attack got out of the model. */
export function CodeBlock({ title, text }: { title?: string; text: string }) {
  return (
    <figure className="bg-night overflow-hidden rounded-xl text-[#dbe4ff]">
      {title && (
        <figcaption className="border-b border-white/12 px-3.5 py-1.5 font-mono text-xs font-semibold text-[#a4baf0]">
          {title}
        </figcaption>
      )}
      <pre className="px-3.5 py-2.5 font-mono text-[0.8125rem] leading-relaxed break-words whitespace-pre-wrap">
        {text}
      </pre>
    </figure>
  );
}

export function NoteBlock({ text }: { text: string }) {
  return (
    <p className="bg-ice flex items-start gap-2.5 rounded-xl px-3.5 py-2.75 text-[0.9375rem]">
      <Lightbulb size={17} aria-hidden className="text-cobalt mt-0.5 shrink-0" />
      <span className="whitespace-pre-line">
        <RichText text={text} />
      </span>
    </p>
  );
}
