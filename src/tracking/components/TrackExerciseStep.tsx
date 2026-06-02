/** Step 2: Exercise tracking. */

import React from 'react';
import { EXERCISE_TYPES } from '../types';

interface ExerciseState {
  completed: boolean;
  exercises: string[];
  duration: number;
  difficulty: number;
  notes: string;
}

interface Props {
  exercise: ExerciseState;
  setExercise: React.Dispatch<React.SetStateAction<ExerciseState>>;
}

export const TrackExerciseStep: React.FC<Props> = ({ exercise, setExercise }) => (
  <div className="space-y-6">
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-3">今天完成康复训练了吗？</label>
      <div className="flex gap-3">
        <button
          onClick={() => setExercise({ ...exercise, completed: true })}
          className={`flex-1 py-3 rounded-xl border-2 transition-all ${
            exercise.completed ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >已完成</button>
        <button
          onClick={() => setExercise({ ...exercise, completed: false })}
          className={`flex-1 py-3 rounded-xl border-2 transition-all ${
            !exercise.completed ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >未完成</button>
      </div>
    </div>

    {exercise.completed && (
      <>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">做了哪些动作？（可多选）</label>
          <div className="flex flex-wrap gap-2">
            {EXERCISE_TYPES.map((ex) => (
              <button key={ex} onClick={() => {
                const newExercises = exercise.exercises.includes(ex) ? exercise.exercises.filter((e) => e !== ex) : [...exercise.exercises, ex];
                setExercise({ ...exercise, exercises: newExercises });
              }} className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                exercise.exercises.includes(ex) ? 'bg-emerald-100 border-emerald-500 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}>{ex}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">训练时长（分钟）</label>
          <input type="number" min="0" max="180" value={exercise.duration}
            onChange={(e) => setExercise({ ...exercise, duration: parseInt(e.target.value) || 0 })}
            className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
            placeholder="例如：30" />
        </div>
      </>
    )}
  </div>
);
