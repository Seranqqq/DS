import React, { ReactNode } from "react";

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export default function Header({ title, subtitle, actions }: HeaderProps) {
  return (
    <div className="mb-6 flex min-w-0 flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
      <div className="min-w-0">
        <h1 className="break-words text-xl font-black tracking-tight text-slate-900 sm:text-2xl">{title}</h1>
        {subtitle && <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex min-w-0 flex-wrap items-center gap-2 self-start sm:self-auto">{actions}</div>}
    </div>
  );
}
