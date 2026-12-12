import { useState } from 'react';
import Avatar from '@/components/ui/Avatar';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import { useLogout, useUser } from '@/hooks/useAuth';
import { getGivenName } from '@/utils/authRules';

/** Account and sign-out where there is no side navigation. */
export default function AccountButton() {
  const user = useUser();
  const logout = useLogout();
  const [isOpen, setIsOpen] = useState(false);
  if (!user) return null;
  const avatar = <Avatar initial={getGivenName(user.name).charAt(0)} />;
  return (
    <>
      <button
        type="button"
        aria-label="Tài khoản"
        onClick={() => setIsOpen(true)}
        className="grid size-11 cursor-pointer place-items-center rounded-full lg:hidden"
      >
        {avatar}
      </button>
      {isOpen && (
        <Dialog title="Tài khoản" onClose={() => setIsOpen(false)}>
          <DialogForm
            onSubmit={logout}
            onCancel={() => setIsOpen(false)}
            submitLabel="Đăng xuất"
            busyLabel="Đang đăng xuất"
            cancelLabel="Ở lại"
          >
            <div className="flex items-center gap-3">
              {avatar}
              <p className="min-w-0 break-words">
                <span className="text-ink block font-semibold">{user.name}</span>
                {user.email}
              </p>
            </div>
          </DialogForm>
        </Dialog>
      )}
    </>
  );
}
