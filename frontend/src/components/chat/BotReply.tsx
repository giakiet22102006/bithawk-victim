import { RotateCcw, TriangleAlert } from 'lucide-react';
import LogoTile from '@/components/LogoTile';
import StartLink from '@/components/StartLink';
import Button from '@/components/ui/Button';
import type { Chat } from '@/hooks/useChat';
import type { BotMessage } from '@/types/chat';
import { getQuestion, takeWords, toPlainText } from '@/utils/chat';
import MessageActions from './MessageActions';
import RateForm from './RateForm';
import ReplyBlocks from './ReplyBlocks';

const SMALL_BUTTON = 'min-h-11 rounded-[11px] px-4 text-sm shadow-none';
const CHIP =
  'border-field text-ink hover:border-cobalt hover:bg-ice min-h-9 cursor-pointer rounded-[10px] border px-3.25 py-1.25 text-left text-sm leading-snug font-medium transition-colors duration-200';
const REASONS = ['Không đúng ý', 'Khó hiểu', 'Thiếu thông tin'];

function Dots({ label }: { label: string }) {
  return (
    <p className="flex min-h-8 items-center gap-1.25 text-sm">
      {['', '[animation-delay:150ms]', '[animation-delay:300ms]'].map((delay) => (
        <i key={delay} aria-hidden className={`animate-hop bg-haze size-1.75 rounded-full ${delay}`} />
      ))}
      <span className="ml-2">{label}</span>
    </p>
  );
}

interface BotReplyProps {
  message: BotMessage;
  isLast: boolean;
  chat: Chat;
}

function Answer({ message, isLast, chat }: BotReplyProps) {
  const { id, status, reply, request, vote } = message;
  const blocks = !reply ? [] : status === 'done' ? reply.blocks : takeWords(reply.blocks, message.shown);
  const isComplete = status === 'done';

  return (
    <>
      <ReplyBlocks
        blocks={blocks}
        proposal={{
          decision: message.decision,
          accept: (extraPayment) => chat.accept(id, extraPayment),
          decline: () => chat.decline(id),
        }}
      />
      {status === 'stopped' && <p className="mt-1.5 text-[0.8438rem] text-[#6b789f]">Bạn đã dừng câu trả lời.</p>}
      {isComplete && reply?.actions && reply.actions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {reply.actions.map((action) =>
            action === 'start' ? (
              <StartLink key={action} className={SMALL_BUTTON} />
            ) : (
              <Button key={action} variant="secondary" className={SMALL_BUTTON} onClick={() => chat.askTopic('calc')}>
                {request.loan ? 'Tính khoản khác' : 'Tính khoản vay của tôi'}
              </Button>
            ),
          )}
        </div>
      )}
      {isComplete && reply?.hasRateForm && <RateForm onSubmit={chat.calculate} />}
      {(isComplete || status === 'stopped') && (
        <MessageActions
          time={message.time}
          text={toPlainText(blocks)}
          vote={vote}
          onVote={(next) => chat.vote(id, next)}
          onRetry={() => chat.retry(id)}
        />
      )}
      {vote === 'down' &&
        (message.hasReason ? (
          <p className="mt-2 text-sm">Cảm ơn bạn đã góp ý.</p>
        ) : (
          <div className="mt-2 text-sm">
            Chưa ổn ở đâu?
            <div className="mt-2 flex flex-wrap gap-2">
              {REASONS.map((reason) => (
                <button key={reason} type="button" className={CHIP} onClick={() => chat.giveReason(id)}>
                  {reason}
                </button>
              ))}
            </div>
          </div>
        ))}
      {isComplete && isLast && reply?.followUps && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {reply.followUps.map((topic) => (
            <button key={topic} type="button" className={CHIP} onClick={() => chat.askTopic(topic)}>
              {getQuestion(topic)}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export default function BotReply(props: BotReplyProps) {
  const { message, chat } = props;
  return (
    <div className="animate-pop mb-4 grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2.5 text-[#2b3864]">
      <LogoTile className="mt-0.5 text-[0.875rem]" />
      <div>
        {message.status === 'pending' ? (
          <Dots label={chat.thinkingLabel} />
        ) : message.status === 'error' ? (
          <div
            role="alert"
            className="rounded-[14px] border border-[#efc3c0] bg-[#fdf1f0] px-3.75 py-3.25 text-[#7d1a14]"
          >
            <p className="text-danger flex items-center gap-2 font-semibold">
              <TriangleAlert size={18} aria-hidden />
              Chưa gửi được
            </p>
            <p>Trợ lý đang bận hoặc mạng chập chờn. Câu hỏi của bạn vẫn còn đây.</p>
            <Button
              variant="secondary"
              className={`${SMALL_BUTTON} mt-2.5 bg-white`}
              onClick={() => chat.retry(message.id)}
            >
              <RotateCcw size={16} aria-hidden />
              Thử lại
            </Button>
          </div>
        ) : (
          <Answer {...props} />
        )}
      </div>
    </div>
  );
}
