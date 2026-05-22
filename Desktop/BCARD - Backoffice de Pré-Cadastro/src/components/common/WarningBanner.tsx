import type { ReactNode } from 'react';
import { AlertTriangle, Info } from 'lucide-react';

interface WarningBannerProps {
  variant?: 'warning' | 'info';
  children: ReactNode;
}

export function WarningBanner({
  variant = 'warning',
  children,
}: WarningBannerProps) {
  const Icon = variant === 'warning' ? AlertTriangle : Info;
  return (
    <div className={`banner banner--${variant}`} role="status">
      <Icon size={20} aria-hidden />
      <div>{children}</div>
    </div>
  );
}
