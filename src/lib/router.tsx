'use client';
import type { ReactNode } from 'react';
import { usePathname, useRouter as useNextRouter, useSearchParams } from 'next/navigation';

export function useRouter() {
  const next = useNextRouter();
  const pathname = usePathname();
  const params = useSearchParams().toString();
  const navigate = (to: string, options?: { replace?: boolean }) =>
    options?.replace ? next.replace(to) : next.push(to);
  return { pathname, search: params ? `?${params}` : '', navigate };
}

export function Link({
  to,
  children,
  className = '',
  onClick,
  ariaLabel,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const { navigate } = useRouter();
  return (
    <a
      href={to}
      aria-label={ariaLabel}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        onClick?.();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

export function matchDynamicPath(pattern: string, pathname: string): Record<string, string> | null {
  const pParts = pattern.split('/').filter(Boolean);
  const aParts = pathname.split('/').filter(Boolean);
  if (pParts.length !== aParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < pParts.length; i += 1) {
    if (pParts[i].startsWith(':')) {
      params[pParts[i].slice(1)] = decodeURIComponent(aParts[i]);
    } else if (pParts[i] !== aParts[i]) {
      return null;
    }
  }
  return params;
}
