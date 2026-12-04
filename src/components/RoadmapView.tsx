import React, { useState } from 'react';
import { CheckCircle2, Circle, Loader2, Map, RefreshCw } from 'lucide-react';
import type { StudentWorkspace } from '../types';

interface RoadmapViewProps {
  student: StudentWorkspace;
  onToggleMilestone: (phaseId: string, milestoneId: string) => void;
  onRegenerateRoadmap: (newGoal: string) => Promise<void>;
  isGenerating: boolean;
}

export function RoadmapView({
  student,
  onToggleMilestone,
  onRegenerateRoadmap,
  isGenerating,
}: RoadmapViewProps) {
  const [goalInput, setGoalInput] = useState(student.careerGoal);
  const [typeFilter, setTypeFilter] = useState<string>('All');

  const totalMilestones = student.roadmap.reduce((acc, p) => acc + p.milestones.length, 0);
  const completedMilestones = student.roadmap.reduce(
    (acc, p) => acc + p.milestones.filter((m) => m.completed).length,
    0
  );
  const overallPct = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  const handleRegenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalInput.trim()) return;
    await onRegenerateRoadmap(goalInput.trim());
  };

  return (
    <div className="space-y-8">
      {/* Header & Goal Control */}
      <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-indigo-300">
              <Map className="h-4 w-4" />
              <span>Personalised Career Roadmap · {student.educationStage}</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              Path to Becoming a {student.careerGoal}
            </h2>
            <p className="text-sm text-slate-400">
              Track skills, courses, certifications, portfolio projects, and internship milestones step by step.
            </p>
          </div>

          <div className="w-full lg:w-72 space-y-2 shrink-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Overall Completion</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {overallPct}% ({completedMilestones}/{totalMilestones})
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>
        </div>

        <form onSubmit={handleRegenerate} className="pt-4 border-t border-slate-800/70 flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="roadmap-goal" className="sr-only">
              Target Career Goal
            </label>
            <input
              id="roadmap-goal"
              type="text"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder="Enter target career goal (e.g. Software Engineer, Data Scientist)..."
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 text-sm font-medium text-white whitespace-nowrap disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating Roadmap...</span>
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                <span>Generate / Update Roadmap with AI</span>
              </>
            )}
          </button>
        </form>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#11192C] border border-slate-800/80">
          {['All', 'Skill', 'Course', 'Certification', 'Project', 'Internship'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                typeFilter === t
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-400">
          Click any milestone checkbox to save progress automatically
        </div>
      </div>

      {/* Roadmap Phases */}
      {isGenerating ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-40 rounded-xl bg-[#11192C] border border-slate-800/80 animate-pulse" />
          ))}
        </div>
      ) : student.roadmap.length === 0 ? (
        <div className="rounded-xl bg-[#11192C] border border-slate-800/80 p-10 text-center space-y-3">
          <h3 className="font-display text-lg font-semibold text-white">No Roadmap Generated Yet</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Enter your desired career goal above and click Generate Roadmap to build your personalised plan.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {student.roadmap.map((phase) => {
            const visibleMilestones =
              typeFilter === 'All'
                ? phase.milestones
                : phase.milestones.filter((m) => m.type === typeFilter);
            const phaseDone = phase.milestones.filter((m) => m.completed).length;
            const phasePct =
              phase.milestones.length > 0 ? Math.round((phaseDone / phase.milestones.length) * 100) : 0;

            return (
              <section
                key={phase.id}
                className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800/70">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="text-indigo-300 font-semibold">Phase {phase.phaseNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span>{phase.goalType} Goal</span>
                      <span aria-hidden="true">·</span>
                      <span>{phase.timeframe}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">{phase.title}</h3>
                    <p className="text-xs text-slate-400">{phase.summary}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-28 h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${phasePct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-200 tabular-nums">
                      {phasePct}%
                    </span>
                  </div>
                </div>

                {visibleMilestones.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">
                    No {typeFilter} milestones in this phase. Switch filter to All to view all items.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-800/70">
                    {visibleMilestones.map((ms) => (
                      <li key={ms.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3.5">
                        <button
                          onClick={() => onToggleMilestone(phase.id, ms.id)}
                          className="mt-0.5 text-slate-400 hover:text-indigo-400 transition-colors shrink-0"
                          aria-label={ms.completed ? `Unmark ${ms.title}` : `Complete ${ms.title}`}
                        >
                          {ms.completed ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                          ) : (
                            <Circle className="h-5 w-5" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-sm font-medium ${
                                ms.completed ? 'text-slate-500 line-through' : 'text-slate-100'
                              }`}
                            >
                              {ms.title}
                            </span>
                            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums shrink-0">
                              <span className="text-indigo-300 font-sans">{ms.type}</span>
                              <span aria-hidden="true">·</span>
                              <span>{ms.estimatedWeeks}w</span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed">{ms.description}</p>
                          {ms.provider && (
                            <div className="text-[11px] text-slate-500">Recommended source: {ms.provider}</div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
