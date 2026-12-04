import React from 'react';
import type { SkillProgress } from '../types';

export function RadialProgressRing({
  percentage,
  size = 72,
  strokeWidth = 6,
  label,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.14)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#careerpilot-ring-grad)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
        <defs>
          <linearGradient id="careerpilot-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-sm font-semibold text-slate-100 tabular-nums">{clamped}%</span>
        {label && <span className="text-[10px] text-slate-400">{label}</span>}
      </div>
    </div>
  );
}

export function SkillProficiencyChart({ skills }: { skills: SkillProgress[] }) {
  if (!skills || skills.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-slate-400">
        No skills tracked yet. Add skills in Learn Skills to visualize progress.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {skills.slice(0, 6).map((skill) => {
        const pct = Math.max(0, Math.min(100, skill.proficiency));
        const target = Math.max(0, Math.min(100, skill.targetLevel));
        const gap = Math.max(0, target - pct);

        return (
          <div key={skill.id} className="space-y-1.5">
            <div className="flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-medium text-slate-200 truncate">{skill.name}</span>
                <span className="text-slate-500 shrink-0 hidden sm:inline">·</span>
                <span className="text-slate-400 shrink-0 hidden sm:inline">{skill.category}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                <span className="text-slate-300">{pct}%</span>
                <span className="text-slate-500">/ {target}%</span>
                {gap > 0 ? (
                  <span className="text-amber-400 text-[11px]">-{gap}% gap</span>
                ) : (
                  <span className="text-emerald-400 text-[11px]">Target met</span>
                )}
              </div>
            </div>
            <div className="relative h-2 w-full rounded-full bg-slate-800/80 overflow-hidden">
              {/* Target marker */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-slate-400/50 z-10"
                style={{ left: `${target}%` }}
                title={`Target: ${target}%`}
              />
              {/* Current proficiency bar */}
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
