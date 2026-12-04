import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderGit2,
  Loader2,
  Map,
  Plus,
} from 'lucide-react';
import type { NavSection, StudentWorkspace, WeeklyActionTask } from '../types';
import { RadialProgressRing, SkillProficiencyChart } from './Charts';

interface DashboardViewProps {
  student: StudentWorkspace;
  onNavigate: (section: NavSection) => void;
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: Omit<WeeklyActionTask, 'id'>) => void;
  onGenerateWeeklyBrief: () => Promise<void>;
  isGeneratingAgent: boolean;
}

export function DashboardView({
  student,
  onNavigate,
  onToggleTask,
  onAddTask,
  onGenerateWeeklyBrief,
  isGeneratingAgent,
}: DashboardViewProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<WeeklyActionTask['category']>('Learn');

  const totalMilestones = student.roadmap.reduce((acc, p) => acc + p.milestones.length, 0);
  const completedMilestones = student.roadmap.reduce(
    (acc, p) => acc + p.milestones.filter((m) => m.completed).length,
    0
  );
  const roadmapPct = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  const avgSkillPct =
    student.skills.length > 0
      ? Math.round(student.skills.reduce((acc, s) => acc + s.proficiency, 0) / student.skills.length)
      : 0;

  const completedTasks = student.weeklyTasks.filter((t) => t.completed).length;
  const activeProjects = student.projects.filter((p) => p.status !== 'Recommended').length;
  const latestAgentMessage = [...student.agentHistory].reverse().find((m) => m.role === 'assistant');

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask({
      title: newTaskTitle.trim(),
      category: newTaskCategory,
      dueLabel: 'This Week',
      priority: 'High',
      completed: false,
    });
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-8">
      {/* Hero Welcome Banner */}
      <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="text-indigo-300 font-medium">{student.educationStage}</span>
            <span aria-hidden="true">·</span>
            <span>{student.schoolOrCollege}</span>
            <span aria-hidden="true">·</span>
            <span>{student.weeklyHoursAvailable} hrs/week capacity</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
            Welcome back, {student.name.split(' ')[0]}
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Selected career goal: <span className="text-white font-semibold">{student.careerGoal}</span>.
            Continue building foundational skills, shipping portfolio projects, and tracking your weekly milestones.
          </p>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <RadialProgressRing percentage={roadmapPct} size={84} strokeWidth={7} label="Roadmap" />
          <div className="space-y-2">
            <button
              onClick={() => onNavigate('roadmap')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 text-sm font-medium text-white transition-colors whitespace-nowrap"
            >
              <span>Open My Roadmap</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate('discover')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-4 py-2 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
            >
              <span>Refine Career Fit</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#11192C] border border-slate-800/80 p-5 space-y-1">
          <div className="text-xs font-medium text-slate-400">Roadmap Progress</div>
          <div className="font-mono text-2xl font-semibold text-white tabular-nums">{roadmapPct}%</div>
          <div className="text-xs text-slate-400 tabular-nums">
            {completedMilestones} of {totalMilestones} milestones completed
          </div>
        </div>

        <div className="rounded-xl bg-[#11192C] border border-slate-800/80 p-5 space-y-1">
          <div className="text-xs font-medium text-slate-400">Average Skill Mastery</div>
          <div className="font-mono text-2xl font-semibold text-white tabular-nums">{avgSkillPct}%</div>
          <div className="text-xs text-slate-400 tabular-nums">
            Across {student.skills.length} tracked competencies
          </div>
        </div>

        <div className="rounded-xl bg-[#11192C] border border-slate-800/80 p-5 space-y-1">
          <div className="text-xs font-medium text-slate-400">Portfolio Projects</div>
          <div className="font-mono text-2xl font-semibold text-white tabular-nums">{student.projects.length}</div>
          <div className="text-xs text-slate-400 tabular-nums">
            {activeProjects} active or completed builds
          </div>
        </div>

        <div className="rounded-xl bg-[#11192C] border border-slate-800/80 p-5 space-y-1">
          <div className="text-xs font-medium text-slate-400">Weekly Action Plan</div>
          <div className="font-mono text-2xl font-semibold text-white tabular-nums">
            {completedTasks}/{student.weeklyTasks.length}
          </div>
          <div className="text-xs text-slate-400">Tasks completed this week</div>
        </div>
      </section>

      {/* Main 2-Column Operational Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Today's Tasks + Skills Progress */}
        <div className="xl:col-span-7 space-y-6">
          {/* Today's Recommended Tasks */}
          <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">Today&apos;s Recommended Tasks</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Actionable steps aligned with your {student.careerGoal} roadmap
                </p>
              </div>
              <button
                onClick={() => onNavigate('learn')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap"
              >
                Full Learning Plan
              </button>
            </div>

            {student.weeklyTasks.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-sm text-slate-400">No tasks scheduled yet for this week.</p>
                <button
                  onClick={onGenerateWeeklyBrief}
                  disabled={isGeneratingAgent}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-medium text-white disabled:opacity-60"
                >
                  {isGeneratingAgent && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Generate Weekly Plan with AI</span>
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-800/70">
                {student.weeklyTasks.map((task) => (
                  <li key={task.id} className="py-3 flex items-start gap-3">
                    <button
                      onClick={() => onToggleTask(task.id)}
                      className="mt-0.5 text-slate-400 hover:text-indigo-400 transition-colors shrink-0"
                      aria-label={task.completed ? `Mark "${task.title}" incomplete` : `Complete "${task.title}"`}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-sm font-medium ${
                          task.completed ? 'text-slate-500 line-through' : 'text-slate-100'
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                        <span>{task.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{task.dueLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className={task.priority === 'High' ? 'text-amber-400' : 'text-slate-400'}>
                          {task.priority} priority
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleQuickAdd} className="pt-2 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a daily study or build task..."
                className="flex-1 rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <select
                value={newTaskCategory}
                onChange={(e) => setNewTaskCategory(e.target.value as WeeklyActionTask['category'])}
                className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Learn">Learn</option>
                <option value="Build">Build</option>
                <option value="Practice">Practice</option>
                <option value="Apply">Apply</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 text-xs font-medium text-white whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Task</span>
              </button>
            </form>
          </section>

          {/* Skills Progress Tracker */}
          <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">Skills Progress Tracker</h3>
                <p className="text-xs text-slate-400 mt-0.5">Current proficiency vs target readiness benchmark</p>
              </div>
              <button
                onClick={() => onNavigate('learn')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap"
              >
                Update Skills
              </button>
            </div>
            <SkillProficiencyChart skills={student.skills} />
          </section>
        </div>

        {/* Right 5 Cols: AI Career Agent + Projects + Opportunities */}
        <div className="xl:col-span-5 space-y-6">
          {/* AI Career Agent Brief */}
          <section className="rounded-xl bg-[#11192C] border border-indigo-500/30 p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
                  <Bot className="h-4 w-4 text-indigo-300" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-white">AI Career Agent</h3>
                  <p className="text-xs text-slate-400">Context-aware next best action</p>
                </div>
              </div>
              <button
                onClick={() => onNavigate('agent')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap"
              >
                Open Chat
              </button>
            </div>

            {latestAgentMessage ? (
              <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
                {latestAgentMessage.nextBestAction && (
                  <div className="py-2.5 border-y border-slate-800/80">
                    <div className="text-xs font-semibold text-indigo-300 mb-1">Next Best Action</div>
                    <p className="text-sm text-slate-100">{latestAgentMessage.nextBestAction}</p>
                  </div>
                )}
                {latestAgentMessage.skillGapAlert && (
                  <p className="text-xs text-amber-300/90">
                    Skill Gap Focus: {latestAgentMessage.skillGapAlert}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-400">
                Ask the AI Career Agent for a personalised weekly plan based on your progress.
              </p>
            )}

            <button
              onClick={onGenerateWeeklyBrief}
              disabled={isGeneratingAgent}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2.5 text-xs font-medium text-white transition-colors disabled:opacity-60"
            >
              {isGeneratingAgent ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing Progress...</span>
                </>
              ) : (
                <>
                  <Bot className="h-4 w-4" />
                  <span>Generate Fresh Weekly Action Plan</span>
                </>
              )}
            </button>
          </section>

          {/* Recommended Projects Preview */}
          <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <FolderGit2 className="h-4 w-4 text-indigo-400" />
                <h3 className="font-display text-base font-semibold text-white">Recommended Projects</h3>
              </div>
              <button
                onClick={() => onNavigate('projects')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap"
              >
                View All
              </button>
            </div>

            {student.projects.length === 0 ? (
              <div className="py-4 text-sm text-slate-400">
                No projects generated yet. Visit Build Projects to generate tailored blueprints.
              </div>
            ) : (
              <div className="divide-y divide-slate-800/70">
                {student.projects.slice(0, 3).map((proj) => {
                  const doneSteps = proj.steps.filter((s) => s.done).length;
                  return (
                    <div key={proj.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          onClick={() => onNavigate('projects')}
                          className="text-sm font-medium text-slate-100 hover:text-indigo-300 text-left truncate"
                        >
                          {proj.title}
                        </button>
                        <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                          {doneSteps}/{proj.steps.length} steps
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span>{proj.level}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{proj.techStack.slice(0, 3).join(', ')}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Upcoming Hackathons & Internships */}
          <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Map className="h-4 w-4 text-indigo-400" />
                <h3 className="font-display text-base font-semibold text-white">Verified Opportunities</h3>
              </div>
              <button
                onClick={() => onNavigate('opportunities')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap"
              >
                Explore Hub
              </button>
            </div>

            <div className="divide-y divide-slate-800/70">
              {student.opportunities.slice(0, 3).map((opp) => (
                <div key={opp.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-medium text-slate-100 leading-snug">{opp.title}</div>
                    <a
                      href={opp.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-indigo-300 shrink-0 p-0.5"
                      aria-label={`Open ${opp.title} official site`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>{opp.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opp.organizer}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300/90">{opp.deadline}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
