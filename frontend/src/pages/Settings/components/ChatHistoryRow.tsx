import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import Button from '@/components/ui/Button';
import { useToast } from '@/hooks/useToast';
import { getChatKeys, loadChats } from '@/utils/chatStorage';
import { Row } from './Section';

const BUTTON = 'min-h-11 rounded-xl px-4 shadow-none';

/** Forgets both of this account's chat histories on this device. Asks once more first. */
export default function ChatHistoryRow({ userId }: { userId: string }) {
  const keys = Object.values(getChatKeys(userId));
  const [count, setCount] = useState(() => keys.reduce((sum, key) => sum + loadChats(key).length, 0));
  const [isConfirming, setIsConfirming] = useState(false);
  const showToast = useToast();

  const wipe = () => {
    for (const key of keys) localStorage.removeItem(key);
    setCount(0);
    setIsConfirming(false);
    showToast('Đã xoá lịch sử trò chuyện trên máy này.');
  };

  return (
    <Row
      title="Lịch sử trò chuyện"
      note={count ? `${count} cuộc trò chuyện đang lưu trên máy này.` : 'Không có cuộc trò chuyện nào trên máy này.'}
    >
      {count > 0 &&
        (isConfirming ? (
          <span className="flex flex-wrap gap-2">
            <Button variant="danger" className={BUTTON} onClick={wipe}>
              Xoá hẳn
            </Button>
            <Button variant="secondary" className={BUTTON} autoFocus onClick={() => setIsConfirming(false)}>
              Giữ lại
            </Button>
          </span>
        ) : (
          <Button
            variant="secondary"
            className={`${BUTTON} text-danger hover:border-danger`}
            onClick={() => setIsConfirming(true)}
          >
            <Trash2 size={18} aria-hidden />
            Xoá
          </Button>
        ))}
    </Row>
  );
}
