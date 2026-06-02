/** Shared card shell for scale views — eliminates duplicated 115-char className. */

import React from 'react';

interface Props {
  children: React.ReactNode;
  className?: string;
}

const BASE = 'rounded-3xl border border-slate-200/80 bg-white/95 shadow-xl shadow-slate-100/40 backdrop-blur-lg overflow-hidden flex flex-col p-5 space-y-4';

export const ScaleCardShell: React.FC<Props> = ({ children, className }) => (
  <div className={className ? `${BASE} ${className}` : BASE}>{children}</div>
);
