/** Step 1: Pain tracking. */

import React from 'react';
import { PAIN_LOCATIONS, PAIN_TRIGGERS } from '../types';

interface PainState {
  hasPain: boolean;
  level: number;
  location: string[];
  trigger: string;
  description: string;
}

interface Props {
  pain: PainState;
  setPain: React.Dispatch<React.SetStateAction<PainState>>;
}

export const TrackPainStep: React.FC<Props> = ({ pain, setPain }) => (
  <div className="space-y-6">
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-3">今天有疼痛吗？</label>
      <div className="flex gap-3">
        <button
          onClick={() => setPain({ ...pain, hasPain: false })}
          className={`flex-1 py-3 rounded-xl border-2 transition-all ${
            !pain.hasPain ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >无疼痛</button>
        <button
          onClick={() => setPain({ ...pain, hasPain: true })}
          className={`flex-1 py-3 rounded-xl border-2 transition-all ${
            pain.hasPain ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >有疼痛</button>
      </div>
    </div>

    {pain.hasPain && (
      <>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">疼痛程度（{pain.level}/10）</label>
          <input type="range" min="1" max="10" value={pain.level}
            onChange={(e) => setPain({ ...pain, level: parseInt(e.target.value) })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500" />
          <div className="flex justify-between text-xs text-slate-500 mt-1"><span>轻微</span><span>中等</span><span>剧烈</span></div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">疼痛位置（可多选）</label>
          <div className="flex flex-wrap gap-2">
            {PAIN_LOCATIONS.map((loc) => (
              <button key={loc} onClick={() => {
                const newLocations = pain.location.includes(loc) ? pain.location.filter((l) => l !== loc) : [...pain.location, loc];
                setPain({ ...pain, location: newLocations });
              }} className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                pain.location.includes(loc) ? 'bg-emerald-100 border-emerald-500 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}>{loc}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">疼痛诱因</label>
          <select value={pain.trigger} onChange={(e) => setPain({ ...pain, trigger: e.target.value })}
            className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500">
            <option value="">请选择</option>
            {PAIN_TRIGGERS.map((t) => (<option key={t} value={t}>{t}</option>))}
          </select>
        </div>
      </>
    )}
  </div>
);
