import React, { useState } from 'react';
import { CheckCircle2, Circle, FolderGit2, GitBranch, Loader2, Sparkles } from 'lucide-react';
import type { ProjectBlueprint, StudentWorkspace } from '../types';

interface BuildProjectsViewProps {
  student: StudentWorkspace;
  onGenerateProjects: (levelFilter: string) => Promise<void>;
  onToggleProjectStep: (projectId: string, stepNumber: number) => void;
  onUpdateProjectStatus: (projectId: string, status: ProjectBlueprint['status']) => void;
  isGenerating: boolean;
}

export function BuildProjectsView({
  student,
  onGenerateProjects,
  onToggleProjectStep,
  onUpdateProjectStatus,
  isGenerating,
}: BuildProjectsViewProps) {
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [openGuideId, setOpenGuideId] = useState<string | null>(student.projects[0]?.id ?? null);

  const filteredProjects =
    levelFilter === 'All'
      ? student.projects
      : student.projects.filter((p) => p.level === levelFilter);

  return (
    <div className="space-y-8">
      {/* Header & AI Project Generator */}
      <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-300">
            <FolderGit2 className="h-4 w-4" />
            <span>AI Project Builder &amp; GitHub Portfolio</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            Build Real Projects for Your {student.careerGoal} Portfolio
          </h2>
          <p className="text-sm text-slate-300">
            Projects matched to your current skills ({student.skills.slice(0, 3).map((s) => s.name).join(', ')}).
            Follow step-by-step build plans and GitHub README checklists.
          </p>
        </div>

        <button
          onClick={() => onGenerateProjects(levelFilter)}
          disabled={isGenerating}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Designing Projects...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Recommend New Projects with AI</span>
            </>
          )}
        </button>
      </section>

      {/* Level Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#11192C] border border-slate-800/80">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                levelFilter === lvl ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-400 font-mono tabular-nums">
          Showing {filteredProjects.length} project blueprints
        </div>
      </div>

      {/* Project Blueprints */}
      {isGenerating ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-52 rounded-xl bg-[#11192C] border border-slate-800/80 animate-pulse" />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-xl bg-[#11192C] border border-slate-800/80 p-10 text-center space-y-3">
          <h3 className="font-display text-lg font-semibold text-white">No {levelFilter} Projects Yet</h3>
          <p className="text-sm text-slate-400">
            Click &ldquo;Recommend New Projects with AI&rdquo; to generate {levelFilter} builds tailored to your skills.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredProjects.map((project) => {
            const doneCount = project.steps.filter((s) => s.done).length;
            const pct = project.steps.length > 0 ? Math.round((doneCount / project.steps.length) * 100) : 0;
            const isGuideOpen = openGuideId === project.id;

            return (
              <article
                key={project.id}
                className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span
                        className={`font-semibold ${
                          project.level === 'Beginner'
                            ? 'text-emerald-400'
                            : project.level === 'Intermediate'
                            ? 'text-indigo-300'
                            : 'text-amber-400'
                        }`}
                      >
                        {project.level}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">~{project.estimatedDays} days</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.techStack.join(' · ')}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-white">{project.title}</h3>
                    <p className="text-sm text-slate-300">{project.objective}</p>
                    <p className="text-xs text-slate-400">Problem solved: {project.problemSolved}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <select
                      value={project.status}
                      onChange={(e) =>
                        onUpdateProjectStatus(project.id, e.target.value as ProjectBlueprint['status'])
                      }
                      aria-label={`Project status for ${project.title}`}
                      className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Recommended">Recommended</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <span className="font-mono text-xs text-slate-300 tabular-nums">{pct}%</span>
                  </div>
                </div>

                {/* Step-by-Step Development Plan */}
                <div className="pt-4 border-t border-slate-800/70 space-y-3">
                  <div className="text-xs font-semibold text-slate-300">Step-by-Step Development Plan</div>
                  <ul className="divide-y divide-slate-800/70">
                    {project.steps.map((step) => (
                      <li key={step.stepNumber} className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-3">
                        <button
                          onClick={() => onToggleProjectStep(project.id, step.stepNumber)}
                          className="mt-0.5 text-slate-400 hover:text-indigo-400 shrink-0"
                          aria-label={`Toggle step ${step.stepNumber}`}
                        >
                          {step.done ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Circle className="h-4 w-4" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-sm font-medium ${
                              step.done ? 'text-slate-500 line-through' : 'text-slate-100'
                            }`}
                          >
                            {step.stepNumber}. {step.title}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">{step.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* GitHub Portfolio Guidance Toggle */}
                <div className="pt-3 border-t border-slate-800/70">
                  <button
                    onClick={() => setOpenGuideId(isGuideOpen ? null : project.id)}
                    className="inline-flex items-center gap-2 text-xs font-medium text-indigo-300 hover:text-indigo-200"
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    <span>
                      {isGuideOpen ? 'Hide GitHub Portfolio Guidance' : 'Show GitHub Portfolio Guidance'}
                    </span>
                  </button>

                  {isGuideOpen && (
                    <div className="mt-3 pt-3 border-t border-slate-800/60 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div>
                        <div className="text-slate-400 mb-1">Suggested Repo Name</div>
                        <div className="font-mono text-slate-100">{project.githubGuidance.repoNameSuggestion}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 mb-1">README Sections to Include</div>
                        <div className="text-slate-200">{project.githubGuidance.readmeSections.join(' · ')}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 mb-1">Commit &amp; PR Strategy</div>
                        <div className="text-slate-300 leading-relaxed">{project.githubGuidance.commitTips}</div>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
