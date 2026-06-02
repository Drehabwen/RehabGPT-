/** Step 4: Abnormal symptoms, mood, and sleep. */

import React from 'react';
import { Smile, Moon } from 'lucide-react';
import { ABNORMAL_SYMPTOMS } from '../types';

interface Props {
  abnormalSymptoms: string[];
  setAbnormalSymptoms: React.Dispatch<React.SetStateAction<string[]>>;
  mood: number;
  setMood: React.Dispatch<React.SetStateAction<number>>;
  sleep: number;
  setSleep: React.Dispatch<React.SetStateAction<number>>;
}

export const TrackOtherStep: React.FC<Props> = ({
  abnormalSymptoms, setAbnormalSymptoms, mood, setMood, sleep, setSleep,
}) => (
  <div className="space-y-6">
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-3">有异常症状吗？（可多选）</label>
      <div className="flex flex-wrap gap-2">
        {ABNORMAL_SYMPTOMS.map((symptom) => (
          <button key={symptom} onClick={() => {
            const newSymptoms = abnormalSymptoms.includes(symptom) ? abnormalSymptoms.filter((s) => s !== symptom) : [...abnormalSymptoms, symptom];
            setAbnormalSymptoms(newSymptoms);
          }} className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
            abnormalSymptoms.includes(symptom) ? 'bg-red-100 border-red-500 text-red-700' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
          }`}>{symptom}</button>
        ))}
      </div>
    </div>

    <MoodSleepPicker label="今日情绪" value={mood} onChange={setMood} Icon={Smile} />
    <MoodSleepPicker label="昨晚睡眠" value={sleep} onChange={setSleep} Icon={Moon} />
  </div>
);

/** Reusable 1-5 mood/sleep picker. */
const MoodSleepPicker: React.FC<{
  label: string; value: number; onChange: (v: number) => void; Icon: React.FC<{ size: number; className?: string }>;
}> = ({ label, value, onChange, Icon }) => (
  <div>
    <label className="block text-sm font-medium text-slate-700 mb-3">{label}（{value}/5）</label>
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((level) => (
        <button key={level} onClick={() => onChange(level)}
          className={`flex-1 py-3 rounded-xl border-2 transition-all ${
            value === level ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
          }`}>
          <Icon size={20} className="mx-auto mb-1" />
          <span className="text-xs">{level === 1 ? '很差' : level === 5 ? '很好' : level}</span>
        </button>
      ))}
    </div>
  </div>
);
