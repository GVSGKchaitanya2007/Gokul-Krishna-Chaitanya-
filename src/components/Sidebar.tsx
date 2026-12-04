import React from 'react';
import {
  Bot,
  Briefcase,
  Compass,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Map,
  Plus,
  RotateCcw,
  User,
  X,
} from 'lucide-react';
import type { NavSection, StudentWorkspace } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  students: StudentWorkspace[];
  activeStudent: StudentWorkspace;
  onSwitchStudent: (studentId: string) => void;
  onOpenNewStudentModal: () => void;
  onResetDemo: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover Career', icon: Compass },
  { id: 'roadmap', label: 'My Roadmap', icon: Map },
  { id: 'learn', label: 'Learn Skills', icon: GraduationCap },
  { id: 'projects', label: 'Build Projects', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
  { id: 'agent', label: 'AI Career Agent', icon: Bot },
  { id: 'profile', label: 'My Profile', icon: User },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  students,
  activeStudent,
  onSwitchStudent,
  onOpenNewStudentModal,
  onResetDemo,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const initials = activeStudent.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1120] border-r border-slate-800/80 w-64">
      {/* Brand Mark */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800/80 shrink-0">
        <button
          onClick={() => {
            onSelectSection('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
        >
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-sm">
            <Compass className="h-4 w-4 text-white" />
          </div>
          <span className="font-display text-base font-bold tracking-tight text-slate-100 whitespace-nowrap">
            CareerPilot AI
          </span>
        </button>
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-400 hover:text-slate-100 rounded-md"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600/20 to-violet-600/15 text-white border border-indigo-500/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Student Switcher */}
      <div className="p-3 border-t border-slate-800/80 space-y-2.5 shrink-0">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="h-8 w-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-indigo-300 shrink-0">
            {initials || 'ST'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-slate-200 truncate">{activeStudent.name}</div>
            <div className="text-[11px] text-slate-400 truncate">{activeStudent.educationStage}</div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="student-switcher" className="sr-only">
            Switch Student Profile
          </label>
          <select
            id="student-switcher"
            value={activeStudent.id}
            onChange={(e) => onSwitchStudent(e.target.value)}
            className="w-full rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {students.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name} · {st.careerGoal}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenNewStudentModal}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Student</span>
            </button>
            <button
              onClick={onResetDemo}
              title="Reset Rahul Sharma demo journey"
              className="flex items-center justify-center gap-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Demo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">{sidebarContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
