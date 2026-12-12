import { Plus } from 'lucide-react';
import { useState } from 'react';
import Button from '@/components/ui/Button';
import type { UserDebt } from '@/types/debt';
import DebtFormDialog from './DebtFormDialog';

interface AddDebtButtonProps {
  /** Only the plus sign on phones. */
  isCompact?: boolean;
  className?: string;
  onSaved?: (debt: UserDebt) => void;
}

export default function AddDebtButton({ isCompact, className, onSaved }: AddDebtButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button
        className={`min-h-12 shadow-none ${isCompact ? 'px-3.5 lg:px-5.5' : 'px-5.5'} ${className ?? ''}`}
        onClick={() => setIsOpen(true)}
      >
        <Plus size={20} aria-hidden />
        <span className={isCompact ? 'max-lg:sr-only' : undefined}>Thêm khoản nợ</span>
      </Button>
      {isOpen && <DebtFormDialog onClose={() => setIsOpen(false)} onSaved={onSaved} />}
    </>
  );
}
