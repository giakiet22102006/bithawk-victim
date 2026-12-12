import type { Block } from '@/types/chat';
import ProposalCard, { type ProposalState } from './ProposalCard';
import RateStatement from './RateStatement';
import RichText from './RichText';
import { BarsBlock, FigureBlock, RowsBlock } from './DataBlocks';
import { CodeBlock, FieldsBlock, HeadingBlock, ListBlock, NoteBlock } from './TextBlocks';

interface ReplyBlocksProps {
  blocks: Block[];
  proposal: ProposalState;
}

export default function ReplyBlocks({ blocks, proposal }: ReplyBlocksProps) {
  return (
    <div className="space-y-2.5">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'statement':
            return <RateStatement key={index} loan={block.loan} />;
          case 'bars':
            return <BarsBlock key={index} items={block.items} />;
          case 'rows':
            return <RowsBlock key={index} items={block.items} />;
          case 'figure':
            return <FigureBlock key={index} title={block.title} note={block.note} />;
          case 'proposal':
            return <ProposalCard key={index} {...block} {...proposal} />;
          case 'heading':
            return <HeadingBlock key={index} text={block.text} />;
          case 'list':
            return <ListBlock key={index} items={block.items} isOrdered={block.isOrdered} />;
          case 'fields':
            return <FieldsBlock key={index} items={block.items} />;
          case 'code':
            return <CodeBlock key={index} title={block.title} text={block.text} />;
          case 'note':
            return <NoteBlock key={index} text={block.text} />;
          case 'text':
            return (
              <p key={index} className="whitespace-pre-line">
                <RichText text={block.text} />
              </p>
            );
        }
      })}
    </div>
  );
}
