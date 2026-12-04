import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  GraduationCap,
  Loader2,
  Plus,
  Sparkles,
} from 'lucide-react';
import type { SkillProgress, StudentWorkspace } from '../types';

interface LearnSkillsViewProps {
  student: StudentWorkspace;
  onUpdateSkill: (skillId: string, proficiency: number) => void;
  onAddSkill: (skill: Omit<SkillProgress, 'id'>) => void;
  onGenerateLearningPlan: (focusArea?: string) => Promise<void>;
  onToggleResource: (resourceId: string) => void;
  onToggleAssignment: (assignmentId: string) => void;
  isGenerating: boolean;
}

export function LearnSkillsView({
  student,
  onUpdateSkill,
  onAddSkill,
  onGenerateLearningPlan,
  onToggleResource,
  onToggleAssignment,
  isGenerating,
}: LearnSkillsViewProps) {
  const [focusArea, setFocusArea] = useState('');
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Programming');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    await onGenerateLearningPlan(focusArea.trim() || undefined);
  };

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    onAddSkill({
      name: newSkillName.trim(),
      category: newSkillCategory,
      proficiency: 15,
      targetLevel: 85,
      status: 'Learning',
      hoursSpent: 1,
    });
    setNewSkillName('');
  };

  const plan = student.learningPlan;

  return (
    <div className="space-y-8">
      {/* Header & AI Plan Trigger */}
      <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 sm:p-8 space-y-5">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-300">
            <GraduationCap className="h-4 w-4" />
            <span>AI Learning Assistant &amp; Skill Tracker</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            Skill Gaps, Free Courses &amp; Weekly Study Plan
          </h2>
          <p className="text-sm text-slate-300">
            Update your current skill levels below, then let Gemini diagnose missing competencies and build a
            personalised weekly schedule with verified free tutorials and practice assignments.
          </p>
        </div>

        <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3 pt-2">
          <input
            type="text"
            value={focusArea}
            onChange={(e) => setFocusArea(e.target.value)}
            placeholder="Optional focus (e.g. Git & JavaScript fundamentals, Data Structures)..."
            className="flex-1 rounded-lg bg-slate-900 border border-slate-800 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 text-sm font-medium text-white whitespace-nowrap disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Building Plan...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Generate AI Learning Plan</span>
              </>
            )}
          </button>
        </form>
      </section>

      {/* Interactive Skills Tracker */}
      <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Your Skill Proficiency</h3>
            <p className="text-xs text-slate-400">Adjust sliders as you learn and practice each topic</p>
          </div>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {student.skills.length} skills tracked
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {student.skills.map((skill) => (
            <div
              key={skill.id}
              className="rounded-lg bg-slate-900/60 border border-slate-800/80 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100 truncate">{skill.name}</div>
                  <div className="text-xs text-slate-400">
                    {skill.category} · {skill.status}
                  </div>
                </div>
                <span className="font-mono text-sm font-semibold text-indigo-300 tabular-nums shrink-0">
                  {skill.proficiency}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={skill.proficiency}
                onChange={(e) => onUpdateSkill(skill.id, Number(e.target.value))}
                aria-label={`${skill.name} proficiency percentage`}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>
          ))}
        </div>

        <form onSubmit={handleCreateSkill} className="pt-2 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            placeholder="Add a new skill to track (e.g. SQL, TypeScript, React)..."
            className="flex-1 rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={newSkillCategory}
            onChange={(e) => setNewSkillCategory(e.target.value)}
            className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="Programming">Programming</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
            <option value="Developer Tools">Developer Tools</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 text-xs font-medium text-white whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Skill</span>
          </button>
        </form>
      </section>

      {/* AI Generated Learning Plan Content */}
      {isGenerating ? (
        <div className="h-56 rounded-xl bg-[#11192C] border border-slate-800/80 animate-pulse" />
      ) : !plan ? (
        <div className="rounded-xl bg-[#11192C] border border-slate-800/80 p-8 text-center space-y-2">
          <p className="text-sm text-slate-300">
            Click &ldquo;Generate AI Learning Plan&rdquo; above to get missing skill diagnostics, free YouTube &amp;
            course recommendations, and practice assignments.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: Weekly Schedule + Free Resources + Assignments */}
          <div className="xl:col-span-7 space-y-6">
            {/* Free Learning Resources */}
            <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-indigo-400" />
                <h3 className="font-display text-lg font-semibold text-white">Free Learning Resources</h3>
              </div>
              <ul className="divide-y divide-slate-800/70">
                {plan.resources.map((res) => (
                  <li key={res.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3">
                    <button
                      onClick={() => onToggleResource(res.id)}
                      className="mt-0.5 text-slate-400 hover:text-indigo-400 shrink-0"
                      aria-label={res.completed ? `Unmark ${res.title}` : `Complete ${res.title}`}
                    >
                      {res.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-3">
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`text-sm font-medium hover:text-indigo-300 inline-flex items-center gap-1.5 ${
                            res.completed ? 'text-slate-500 line-through' : 'text-slate-100'
                          }`}
                        >
                          <span>{res.title}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        </a>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span>{res.format}</span>
                        <span aria-hidden="true">·</span>
                        <span>{res.provider}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{res.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-indigo-300">{res.skillTag}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Practice Questions & Assignments */}
            <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-white">Practice Assignments</h3>
              <ul className="divide-y divide-slate-800/70">
                {plan.assignments.map((asg) => (
                  <li key={asg.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3">
                    <button
                      onClick={() => onToggleAssignment(asg.id)}
                      className="mt-0.5 text-slate-400 hover:text-indigo-400 shrink-0"
                      aria-label={asg.completed ? `Unmark ${asg.title}` : `Complete ${asg.title}`}
                    >
                      {asg.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            asg.completed ? 'text-slate-500 line-through' : 'text-slate-100'
                          }`}
                        >
                          {asg.title}
                        </span>
                        <span className="text-xs text-slate-400">
                          {asg.topic} · {asg.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{asg.prompt}</p>
                      <p className="text-xs text-slate-400">Expected outcome: {asg.expectedOutcome}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Right 5 Cols: Missing Skills + Daily & Weekly Plan */}
          <div className="xl:col-span-5 space-y-6">
            <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-white">Missing Skills Diagnostic</h3>
              <div className="divide-y divide-slate-800/70">
                {plan.missingSkills.map((ms) => (
                  <div key={ms.skill} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-100">{ms.skill}</span>
                      <span
                        className={`text-xs font-medium ${
                          ms.priority === 'High'
                            ? 'text-red-400'
                            : ms.priority === 'Medium'
                            ? 'text-amber-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {ms.priority} Priority
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{ms.reason}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-white">Daily Learning Routine</h3>
              <div className="divide-y divide-slate-800/70">
                {plan.dailyRoutine.map((slot, i) => (
                  <div key={i} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono text-indigo-300 tabular-nums">{slot.slot}</div>
                      <div className="text-sm text-slate-200">{slot.focus}</div>
                    </div>
                    <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                      {slot.durationMinutes}m
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-white">7-Day Study Schedule</h3>
              <div className="divide-y divide-slate-800/70">
                {plan.weeklySchedule.map((item) => (
                  <div key={item.day} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-200">{item.day}</span>
                      <span className="text-indigo-300 truncate">{item.topic}</span>
                    </div>
                    <p className="text-xs text-slate-400">{item.deliverable}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
