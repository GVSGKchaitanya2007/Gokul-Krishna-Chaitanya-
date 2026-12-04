import React from 'react';
import { Bot, Menu } from 'lucide-react';
import type { NavSection, StudentWorkspace } from '../types';

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  discover: 'Discover Career',
  roadmap: 'My Roadmap',
  learn: 'Learn Skills',
  projects: 'Build Projects',
  opportunities: 'Opportunities',
  agent: 'AI Career Agent',
  profile: 'My Profile',
};

interface TopBarProps {
  activeSection: NavSection;
  student: StudentWorkspace;
  onOpenMobileMenu: () => void;
  onNavigate: (section: NavSection) => void;
}

export function TopBar({ activeSection, student, onOpenMobileMenu, onNavigate }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-[#080D1A]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
      {/* Zone 1: Left Breadcrumb / Section Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800/60"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-500 hidden sm:inline whitespace-nowrap">CareerPilot OS</span>
          <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <h1 className="font-display text-base sm:text-lg font-semibold text-slate-100 truncate">
            {SECTION_TITLES[activeSection]}
          </h1>
        </div>
      </div>

      {/* Zone 2: Clean Contextual Metadata (no pills) */}
      <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 truncate">
        <span className="text-slate-200 font-medium truncate">{student.name}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate">{student.educationStage}</span>
        <span aria-hidden="true">·</span>
        <span className="text-indigo-300 truncate">Goal: {student.careerGoal}</span>
      </div>

      {/* Zone 3: Single Primary Action */}
      <div className="shrink-0">
        <button
          onClick={() => onNavigate(activeSection === 'agent' ? 'discover' : 'agent')}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 text-xs sm:text-sm font-medium text-white transition-all whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <Bot className="h-4 w-4 shrink-0" />
          <span>{activeSection === 'agent' ? 'Career Discovery' : 'Ask Career Agent'}</span>
        </button>
      </div>
    </header>
  );
}
