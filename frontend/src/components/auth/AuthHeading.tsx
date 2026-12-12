import type { ReactNode } from 'react';

export default function AuthHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h1 className="type-display short:text-[2.2rem] text-[2.1rem] leading-[1.15] lg:text-[2.6rem]">{title}</h1>
      <p className="mt-2.5 text-[1.0625rem]">{children}</p>
    </>
  );
}
