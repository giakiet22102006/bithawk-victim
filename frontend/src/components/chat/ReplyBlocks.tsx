import { Fragment } from 'react';
import { cn } from '@/lib/utils';
import type { Block } from '@/types/chat';
import ProposalCard, { type ProposalState } from './ProposalCard';
import RateStatement from './RateStatement';
import { BarsBlock, FigureBlock, RowsBlock } from './DataBlocks';

/** Runs between `**` are bold. */
const renderText = (text: string) =>
  text.split('**').map((run, index) =>
    index % 2 === 1 ? (
      <b key={index} className="text-ink font-semibold">
        {run}
      </b>
    ) : (
      <Fragment key={index}>{run}</Fragment>
    ),
  );

interface ReplyBlocksProps {
  blocks: Block[];
  proposal: ProposalState;
}

export default function ReplyBlocks({ blocks, proposal }: ReplyBlocksProps) {
  return (
    <div className="space-y-2.25">
      {blocks.map((block, index) => {
        if (block.type === 'statement') return <RateStatement key={index} loan={block.loan} />;
        if (block.type === 'bars') return <BarsBlock key={index} items={block.items} />;
        if (block.type === 'rows') return <RowsBlock key={index} items={block.items} />;
        if (block.type === 'figure') return <FigureBlock key={index} title={block.title} note={block.note} />;
        if (block.type === 'proposal') return <ProposalCard key={index} {...block} {...proposal} />;
        if (block.type === 'text') return <p key={index}>{renderText(block.text)}</p>;
        const List = block.isOrdered ? 'ol' : 'ul';
        return (
          <List key={index} className="space-y-1.25">
            {block.items.map((item, position) => (
              <li key={position} className={cn('relative', block.isOrdered ? 'pl-6.5' : 'pl-5')}>
                {block.isOrdered ? (
                  <span
                    aria-hidden
                    className="bg-sky absolute top-0.5 left-0 grid size-4.5 place-items-center rounded-md text-xs font-semibold text-[#1d3d9d]"
                  >
                    {position + 1}
                  </span>
                ) : (
                  <span aria-hidden className="bg-cobalt absolute top-[0.6em] left-1 size-1.5 rotate-45 rounded-xs" />
                )}
                {renderText(item)}
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
