/** Step 3: Brace tracking. */

import React from 'react';
import { SKIN_ISSUES } from '../types';

interface BraceState {
  worn: boolean;
  hours: number;
  comfort: number;
  skinIssue: string;
  adjustment: string;
}

interface Props {
  brace: BraceState;
  setBrace: React.Dispatch<React.SetStateAction<BraceState>>;
}

export const TrackBraceStep: React.FC<Props> = ({ brace, setBrace }) => (
  <div className="space-y-6">
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-3">今天佩戴支具了吗？</label>
      <div className="flex gap-3">
        <button
          onClick={() => setBrace({ ...brace, worn: true })}
          className={`flex-1 py-3 rounded-xl border-2 transition-all ${
            brace.worn ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >已佩戴</button>
        <button
          onClick={() => setBrace({ ...brace, worn: false })}
          className={`flex-1 py-3 rounded-xl border-2 transition-all ${
            !brace.worn ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >未佩戴</button>
      </div>
    </div>

    {brace.worn && (
      <>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">佩戴时长（小时）</label>
          <input type="number" min="0" max="24" value={brace.hours}
            onChange={(e) => setBrace({ ...brace, hours: parseInt(e.target.value) || 0 })}
            className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
            placeholder="建议16小时" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">皮肤情况</label>
          <select value={brace.skinIssue} onChange={(e) => setBrace({ ...brace, skinIssue: e.target.value })}
            className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500">
            {SKIN_ISSUES.map((issue) => (<option key={issue} value={issue}>{issue}</option>))}
          </select>
        </div>
      </>
    )}
  </div>
);
