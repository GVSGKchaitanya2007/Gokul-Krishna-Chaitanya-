import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { EducationStage, StudentWorkspace } from '../types';

const EDUCATION_STAGES: EducationStage[] = [
  'Class 10 Completed',
  'Intermediate (Class 11-12)',
  'Diploma Student',
  'Undergraduate Student',
  'Final-Year Placement Prep',
  'Fresher Job Seeker',
];

interface NewStudentModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: Partial<StudentWorkspace> & { name: string }) => Promise<void>;
}

export function NewStudentModal({ open, onClose, onCreate }: NewStudentModalProps) {
  const [name, setName] = useState('');
  const [educationStage, setEducationStage] = useState<EducationStage>('Undergraduate Student');
  const [careerGoal, setCareerGoal] = useState('Software Engineer');
  const [subjects, setSubjects] = useState('Mathematics, Computer Science');
  const [interests, setInterests] = useState('Web Development, AI, Problem-Solving');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    try {
      await onCreate({
        name: name.trim(),
        educationStage,
        careerGoal: careerGoal.trim() || 'Software Engineer',
        favoriteSubjects: subjects
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        interests: interests
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setName('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-student-title"
        className="w-full max-w-md rounded-xl bg-[#11192C] border border-slate-800 p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="new-student-title" className="font-display text-lg font-bold text-white">
            Create Student Workspace
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-md"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="ns-name" className="block text-xs font-medium text-slate-300">
              Student Name
            </label>
            <input
              id="ns-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya Verma"
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ns-stage" className="block text-xs font-medium text-slate-300">
              Education Stage
            </label>
            <select
              id="ns-stage"
              value={educationStage}
              onChange={(e) => setEducationStage(e.target.value as EducationStage)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {EDUCATION_STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ns-goal" className="block text-xs font-medium text-slate-300">
              Target Career Goal
            </label>
            <input
              id="ns-goal"
              type="text"
              required
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ns-subjects" className="block text-xs font-medium text-slate-300">
              Favourite Subjects
            </label>
            <input
              id="ns-subjects"
              type="text"
              value={subjects}
              onChange={(e) => setSubjects(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ns-interests" className="block text-xs font-medium text-slate-300">
              Interests
            </label>
            <input
              id="ns-interests"
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 px-4 py-2 text-xs font-medium text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 text-xs font-medium text-white disabled:opacity-60"
            >
              {isSubmitting ? 'Creating...' : 'Create Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
