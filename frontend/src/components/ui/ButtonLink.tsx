import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { getButtonClass, type ButtonVariant } from './buttonStyles';

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
}

export default function ButtonLink({ variant, className, ...props }: ButtonLinkProps) {
  return <Link className={getButtonClass(variant, className)} {...props} />;
}
