import React, { useEffect, useState } from 'react';
import { CheckCircle2, Compass, RotateCcw, Save } from 'lucide-react';
import type { EducationStage, NavSection, StudentWorkspace } from '../types';

const EDUCATION_STAGES: EducationStage[] = [
  'Class 10 Completed',
  'Intermediate (Class 11-12)',
  'Diploma Student',
  'Undergraduate Student',
  'Final-Year Placement Prep',
  'Fresher Job Seeker',
];

interface ProfileViewProps {
  student: StudentWorkspace;
  onSaveProfile: (updated: Partial<StudentWorkspace>) => Promise<void>;
  onResetDemo: () => Promise<void>;
  onNavigate: (section: NavSection) => void;
}

export function ProfileView({ student, onSaveProfile, onResetDemo, onNavigate }: ProfileViewProps) {
  const [name, setName] = useState(student.name);
  const [email, setEmail] = useState(student.email);
  const [location, setLocation] = useState(student.location);
  const [educationStage, setEducationStage] = useState<EducationStage>(student.educationStage);
  const [schoolOrCollege, setSchoolOrCollege] = useState(student.schoolOrCollege);
  const [careerGoal, setCareerGoal] = useState(student.careerGoal);
  const [weeklyHoursAvailable, setWeeklyHoursAvailable] = useState(student.weeklyHoursAvailable);
  const [subjectsText, setSubjectsText] = useState(student.favoriteSubjects.join(', '));
  const [interestsText, setInterestsText] = useState(student.interests.join(', '));
  const [bio, setBio] = useState(student.bio);
  const [savedNotice, setSavedNotice] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setName(student.name);
    setEmail(student.email);
    setLocation(student.location);
    setEducationStage(student.educationStage);
    setSchoolOrCollege(student.schoolOrCollege);
    setCareerGoal(student.careerGoal);
    setWeeklyHoursAvailable(student.weeklyHoursAvailable);
    setSubjectsText(student.favoriteSubjects.join(', '));
    setInterestsText(student.interests.join(', '));
    setBio(student.bio);
  }, [student]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSaveProfile({
        name: name.trim(),
        email: email.trim(),
        location: location.trim(),
        educationStage,
        schoolOrCollege: schoolOrCollege.trim(),
        careerGoal: careerGoal.trim(),
        weeklyHoursAvailable: Math.max(1, Math.min(80, Number(weeklyHoursAvailable) || 10)),
        favoriteSubjects: subjectsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        interests: interestsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        bio: bio.trim(),
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const initials = student.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-8">
      {/* Architectural Profile Header */}
      <section className="relative overflow-hidden rounded-xl border border-slate-800/80 bg-[#11192C]">
        <div className="relative h-44 w-full bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0B1120]">
          <img
            src="/src/assets/images/career_horizon_backdrop_1796372511504.jpg"
            alt="Minimalist architectural horizon backdrop"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-65"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080D1A] via-[#080D1A]/50 to-transparent" />
        </div>

        <div className="relative px-6 pb-6 -mt-12 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="flex items-end gap-4">
            <div className="h-20 w-20 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 border-2 border-[#080D1A] flex items-center justify-center text-2xl font-display font-bold text-white shadow-lg shrink-0">
              {initials || 'ST'}
            </div>
            <div className="pb-1">
              <h2 className="font-display text-2xl font-bold text-white">{student.name}</h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mt-0.5">
                <span>{student.educationStage}</span>
                <span aria-hidden="true">·</span>
                <span>{student.location}</span>
                <span aria-hidden="true">·</span>
                <span className="text-indigo-300">Goal: {student.careerGoal}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onResetDemo}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 whitespace-nowrap self-start sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Rahul Demo Journey</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Editable Student Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-white">Student Profile &amp; Career Goals</h3>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Saved</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prof-name" className="block text-xs font-medium text-slate-300">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-email" className="block text-xs font-medium text-slate-300">
                Email
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-stage" className="block text-xs font-medium text-slate-300">
                Education Stage
              </label>
              <select
                id="prof-stage"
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
              <label htmlFor="prof-school" className="block text-xs font-medium text-slate-300">
                School / College / Track
              </label>
              <input
                id="prof-school"
                type="text"
                value={schoolOrCollege}
                onChange={(e) => setSchoolOrCollege(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-goal" className="block text-xs font-medium text-slate-300">
                Selected Career Goal
              </label>
              <input
                id="prof-goal"
                type="text"
                required
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-hours" className="block text-xs font-medium text-slate-300">
                Weekly Study Hours
              </label>
              <input
                id="prof-hours"
                type="number"
                min={1}
                max={80}
                value={weeklyHoursAvailable}
                onChange={(e) => setWeeklyHoursAvailable(Number(e.target.value))}
                className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-location" className="block text-xs font-medium text-slate-300">
              City / Country
            </label>
            <input
              id="prof-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-subjects" className="block text-xs font-medium text-slate-300">
              Favourite Subjects (comma separated)
            </label>
            <input
              id="prof-subjects"
              type="text"
              value={subjectsText}
              onChange={(e) => setSubjectsText(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-interests" className="block text-xs font-medium text-slate-300">
              Interests (comma separated)
            </label>
            <input
              id="prof-interests"
              type="text"
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-bio" className="block text-xs font-medium text-slate-300">
              Personal Career Summary
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{isSaving ? 'Saving Profile...' : 'Save Profile Changes'}</span>
          </button>
        </form>

        {/* Student Journey Progression Blueprint */}
        <section className="xl:col-span-5 rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-indigo-400" />
            <h3 className="font-display text-base font-semibold text-white">
              Class 10 to Job-Ready Journey
            </h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Follow how CareerPilot AI guides {student.name.split(' ')[0]} continuously across every milestone:
          </p>

          <ol className="divide-y divide-slate-800/70 text-xs">
            {[
              { step: '01. Interest Assessment', target: 'discover' as NavSection, note: 'Evaluate math, computer & problem-solving strengths' },
              { step: '02. Educational Pathway', target: 'discover' as NavSection, note: 'Class 11–12 PCM + CS or Diploma foundation' },
              { step: '03. Personalised Roadmap', target: 'roadmap' as NavSection, note: 'Phased short, medium & long-term SWE milestones' },
              { step: '04. Core Languages & Skills', target: 'learn' as NavSection, note: 'Python, Git/GitHub, JavaScript, Data Structures' },
              { step: '05. Beginner Projects', target: 'projects' as NavSection, note: 'CLI Study Tracker & Algorithm Visualizer' },
              { step: '06. Verified Hackathons', target: 'opportunities' as NavSection, note: 'Smart India Hackathon, MLH & Codeforces' },
              { step: '07. Internship Prep & Weekly Plan', target: 'agent' as NavSection, note: 'AI Career Agent adapts tasks as skills grow' },
            ].map((item) => (
              <li key={item.step} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-200">{item.step}</div>
                  <div className="text-slate-400 mt-0.5">{item.note}</div>
                </div>
                <button
                  onClick={() => onNavigate(item.target)}
                  className="text-indigo-300 hover:text-indigo-200 font-medium whitespace-nowrap shrink-0"
                >
                  Open
                </button>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
