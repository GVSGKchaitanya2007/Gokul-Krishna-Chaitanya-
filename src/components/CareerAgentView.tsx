import React, { useState } from 'react';
import { Bot, Check, Loader2, Plus, Send } from 'lucide-react';
import type { StudentWorkspace, WeeklyActionTask } from '../types';

interface CareerAgentViewProps {
  student: StudentWorkspace;
  onSendMessage: (message: string, mode: 'chat' | 'weekly_plan' | 'skill_gap_audit') => Promise<void>;
  onAddSuggestedTask: (task: Omit<WeeklyActionTask, 'id'>) => void;
  isLoading: boolean;
}

const QUICK_PROMPTS: {
  label: string;
  prompt: string;
  mode: 'chat' | 'weekly_plan' | 'skill_gap_audit';
}[] = [
  {
    label: 'Generate Weekly Action Plan',
    prompt: 'Create my personalised weekly action plan based on my current skills, projects, and roadmap progress.',
    mode: 'weekly_plan',
  },
  {
    label: 'Run Skill-Gap Audit',
    prompt: 'Audit my current skill proficiency against my career goal and highlight my top skill gaps.',
    mode: 'skill_gap_audit',
  },
  {
    label: 'Next Best Action',
    prompt: 'What is the single highest-impact action I should complete over the next 48 hours?',
    mode: 'chat',
  },
  {
    label: 'Internship Readiness Steps',
    prompt: 'What concrete steps, projects, and hackathons will prepare me for my first software engineering internship?',
    mode: 'chat',
  },
];

export function CareerAgentView({
  student,
  onSendMessage,
  onAddSuggestedTask,
  isLoading,
}: CareerAgentViewProps) {
  const [input, setInput] = useState('');
  const [addedTasks, setAddedTasks] = useState<Record<string, boolean>>({});

  const totalMilestones = student.roadmap.reduce((acc, p) => acc + p.milestones.length, 0);
  const doneMilestones = student.roadmap.reduce(
    (acc, p) => acc + p.milestones.filter((m) => m.completed).length,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input.trim();
    setInput('');
    await onSendMessage(text, 'chat');
  };

  const handleAddTask = (
    key: string,
    task: { title: string; category: WeeklyActionTask['category']; priority: 'High' | 'Medium' }
  ) => {
    onAddSuggestedTask({
      title: task.title,
      category: task.category,
      dueLabel: 'This Week',
      priority: task.priority,
      completed: false,
    });
    setAddedTasks((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left 4 Cols: Agent Context Memory & Quick Actions */}
      <aside className="xl:col-span-4 space-y-5">
        <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
              <Bot className="h-5 w-5 text-indigo-300" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-white">CareerPilot Agent</h2>
              <p className="text-xs text-slate-400">Aware of your profile, skills &amp; progress</p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/70 space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Student</span>
              <span className="text-slate-200 font-medium">{student.name}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Education Stage</span>
              <span className="text-slate-200">{student.educationStage}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Career Goal</span>
              <span className="text-indigo-300 font-medium">{student.careerGoal}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Roadmap Milestones</span>
              <span className="font-mono text-slate-200 tabular-nums">
                {doneMilestones}/{totalMilestones}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Skills Tracked</span>
              <span className="font-mono text-slate-200 tabular-nums">{student.skills.length}</span>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-3">
          <h3 className="font-display text-sm font-semibold text-white">Strategic Actions</h3>
          <div className="space-y-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp.label}
                onClick={() => onSendMessage(qp.prompt, qp.mode)}
                disabled={isLoading}
                className="w-full text-left rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-800 px-3.5 py-2.5 text-xs font-medium text-slate-200 transition-colors disabled:opacity-50"
              >
                {qp.label}
              </button>
            ))}
          </div>
        </section>
      </aside>

      {/* Right 8 Cols: Conversation & Action Output */}
      <section className="xl:col-span-8 rounded-xl bg-[#11192C] border border-slate-800/80 flex flex-col min-h-[620px] max-h-[78vh]">
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-white">Personalised Career Coaching</h3>
            <p className="text-xs text-slate-400">
              Ask about subject choices, coding practice, project ideas, or internship strategy
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {student.agentHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-2xl rounded-xl p-4 space-y-3 ${
                  msg.role === 'user'
                    ? 'bg-indigo-600/20 border border-indigo-500/30 text-slate-100'
                    : 'bg-slate-900/80 border border-slate-800 text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-4 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-300">
                    {msg.role === 'user' ? student.name : 'CareerPilot AI Agent'}
                  </span>
                  <span className="font-mono tabular-nums">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="text-sm leading-relaxed whitespace-pre-line">{msg.content}</div>

                {msg.nextBestAction && (
                  <div className="pt-3 border-t border-slate-800 space-y-1">
                    <div className="text-xs font-semibold text-indigo-300">Recommended Next Best Action</div>
                    <p className="text-xs text-slate-200">{msg.nextBestAction}</p>
                  </div>
                )}

                {msg.skillGapAlert && (
                  <div className="text-xs text-amber-300/90">
                    Skill Gap Alert: {msg.skillGapAlert}
                  </div>
                )}

                {msg.suggestedTasks && msg.suggestedTasks.length > 0 && (
                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <div className="text-xs font-semibold text-slate-300">Suggested Weekly Tasks</div>
                    <div className="space-y-2">
                      {msg.suggestedTasks.map((task, idx) => {
                        const key = `${msg.id}-${idx}`;
                        const added = addedTasks[key];
                        return (
                          <div
                            key={key}
                            className="flex items-center justify-between gap-3 rounded-lg bg-[#0B1120] border border-slate-800/80 px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="text-slate-200 font-medium">{task.title}</div>
                              <div className="text-slate-500">
                                {task.category} · {task.priority} priority
                              </div>
                            </div>
                            <button
                              onClick={() => handleAddTask(key, task)}
                              disabled={added}
                              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                                added
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                              }`}
                            >
                              {added ? (
                                <>
                                  <Check className="h-3 w-3" />
                                  <span>Added</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="h-3 w-3" />
                                  <span>Add Task</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2.5 text-sm text-indigo-300">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>CareerPilot AI Agent is reviewing your progress and formulating recommendations...</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-slate-800/80 flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask anything about becoming a ${student.careerGoal}...`}
            className="flex-1 rounded-lg bg-slate-900 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </form>
      </section>
    </div>
  );
}
