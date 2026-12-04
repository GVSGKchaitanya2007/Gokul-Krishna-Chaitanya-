import React, { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  createStudentProfile,
  discoverCareersAI,
  fetchLiveOpportunitiesAI,
  fetchStudents,
  generateLearningPlanAI,
  generateRoadmapAI,
  recommendProjectsAI,
  resetDemoProfile,
  saveStudent,
  sendAgentMessageAI,
  switchActiveStudent,
} from './api/client';
import { BuildProjectsView } from './components/BuildProjectsView';
import { CareerAgentView } from './components/CareerAgentView';
import { DashboardView } from './components/DashboardView';
import { DiscoverCareerView } from './components/DiscoverCareerView';
import { LearnSkillsView } from './components/LearnSkillsView';
import { NewStudentModal } from './components/NewStudentModal';
import { OpportunitiesView } from './components/OpportunitiesView';
import { ProfileView } from './components/ProfileView';
import { RoadmapView } from './components/RoadmapView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import type { NavSection, ProjectBlueprint, SkillProgress, StudentWorkspace, WeeklyActionTask } from './types';

export default function App() {
  const [students, setStudents] = useState<StudentWorkspace[]>([]);
  const [activeStudent, setActiveStudent] = useState<StudentWorkspace | null>(null);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Loading states per AI subsystem
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
  const [isGeneratingLearning, setIsGeneratingLearning] = useState(false);
  const [isGeneratingProjects, setIsGeneratingProjects] = useState(false);
  const [isSearchingOpps, setIsSearchingOpps] = useState(false);
  const [isAgentBusy, setIsAgentBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchStudents();
        setStudents(data.students);
        const current =
          data.students.find((s) => s.id === data.activeStudentId) || data.students[0] || null;
        setActiveStudent(current);
      } catch (err) {
        setErrorBanner(err instanceof Error ? err.message : 'Failed to load student workspaces.');
      } finally {
        setInitialLoading(false);
      }
    })();
  }, []);

  const syncUpdatedStudent = (updated: StudentWorkspace) => {
    setActiveStudent(updated);
    setStudents((prev) => {
      const exists = prev.some((s) => s.id === updated.id);
      return exists ? prev.map((s) => (s.id === updated.id ? updated : s)) : [...prev, updated];
    });
  };

  const persistMutation = async (mutator: (curr: StudentWorkspace) => StudentWorkspace) => {
    if (!activeStudent) return;
    const optimistic = mutator(activeStudent);
    syncUpdatedStudent(optimistic);
    try {
      const saved = await saveStudent(optimistic);
      syncUpdatedStudent(saved);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save progress.');
    }
  };

  const handleSwitchStudent = async (studentId: string) => {
    try {
      setErrorBanner(null);
      const active = await switchActiveStudent(studentId);
      syncUpdatedStudent(active);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not switch student profile.');
    }
  };

  const handleCreateStudent = async (payload: Partial<StudentWorkspace> & { name: string }) => {
    try {
      setErrorBanner(null);
      const created = await createStudentProfile(payload);
      syncUpdatedStudent(created);
      setActiveSection('discover');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to create student profile.');
    }
  };

  const handleResetDemo = async () => {
    try {
      setErrorBanner(null);
      const rahul = await resetDemoProfile();
      syncUpdatedStudent(rahul);
      setActiveSection('dashboard');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to reset demo journey.');
    }
  };

  const handleRunDiscovery = async (answers: {
    problemPreference: string;
    workStyle: string;
    strengths: string;
    additionalNotes?: string;
  }) => {
    if (!activeStudent) return;
    setIsDiscovering(true);
    setErrorBanner(null);
    try {
      const { student } = await discoverCareersAI(activeStudent.id, answers);
      syncUpdatedStudent(student);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Career discovery failed.');
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleGenerateRoadmap = async (careerGoal?: string, redirect = false) => {
    if (!activeStudent) return;
    setIsGeneratingRoadmap(true);
    setErrorBanner(null);
    try {
      const { student } = await generateRoadmapAI(activeStudent.id, careerGoal);
      syncUpdatedStudent(student);
      if (redirect) setActiveSection('roadmap');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Roadmap generation failed.');
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  const handleGenerateLearningPlan = async (focusArea?: string) => {
    if (!activeStudent) return;
    setIsGeneratingLearning(true);
    setErrorBanner(null);
    try {
      const { student } = await generateLearningPlanAI(activeStudent.id, focusArea);
      syncUpdatedStudent(student);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Learning plan generation failed.');
    } finally {
      setIsGeneratingLearning(false);
    }
  };

  const handleGenerateProjects = async (levelFilter: string) => {
    if (!activeStudent) return;
    setIsGeneratingProjects(true);
    setErrorBanner(null);
    try {
      const { student } = await recommendProjectsAI(activeStudent.id, levelFilter);
      syncUpdatedStudent(student);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Project generation failed.');
    } finally {
      setIsGeneratingProjects(false);
    }
  };

  const handleSearchLiveOpportunities = async (category: string, query: string) => {
    if (!activeStudent) return;
    setIsSearchingOpps(true);
    setErrorBanner(null);
    try {
      const { student } = await fetchLiveOpportunitiesAI(activeStudent.id, category, query);
      syncUpdatedStudent(student);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Live opportunity search failed.');
    } finally {
      setIsSearchingOpps(false);
    }
  };

  const handleSendAgentMessage = async (
    message: string,
    mode: 'chat' | 'weekly_plan' | 'skill_gap_audit' = 'chat'
  ) => {
    if (!activeStudent) return;
    setIsAgentBusy(true);
    setErrorBanner(null);
    try {
      const { student } = await sendAgentMessageAI(activeStudent.id, message, mode);
      syncUpdatedStudent(student);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'AI Career Agent failed.');
    } finally {
      setIsAgentBusy(false);
    }
  };

  const handleGenerateWeeklyBriefFromDashboard = async () => {
    await handleSendAgentMessage(
      'Generate a fresh weekly action plan and identify my highest-impact next best action based on my current skills and roadmap.',
      'weekly_plan'
    );
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-[#080D1A] flex items-center justify-center p-6">
        <div className="space-y-3 text-center">
          <div className="h-8 w-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto" />
          <p className="text-sm text-slate-400">Loading CareerPilot AI workspace...</p>
        </div>
      </div>
    );
  }

  if (!activeStudent) {
    return (
      <div className="min-h-screen bg-[#080D1A] flex items-center justify-center p-6 text-slate-200">
        <div className="rounded-xl bg-[#11192C] border border-slate-800 p-8 max-w-md text-center space-y-4">
          <h1 className="font-display text-xl font-bold text-white">Workspace Unavailable</h1>
          <p className="text-sm text-slate-400">{errorBanner || 'Could not initialize student profile.'}</p>
          <button
            onClick={handleResetDemo}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-medium text-white"
          >
            Load Demo Student (Rahul)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080D1A] text-slate-100 flex">
      {/* Subtle top-right indigo ambient gradient */}
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.10),transparent_55%)]"
        aria-hidden="true"
      />

      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        students={students}
        activeStudent={activeStudent}
        onSwitchStudent={handleSwitchStudent}
        onOpenNewStudentModal={() => setNewModalOpen(true)}
        onResetDemo={handleResetDemo}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="relative flex-1 min-w-0 flex flex-col">
        <TopBar
          activeSection={activeSection}
          student={activeStudent}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActiveSection}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-[1400px] w-full mx-auto">
          {errorBanner && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-red-950/60 border border-red-500/40 px-4 py-3 flex items-start justify-between gap-3 text-sm text-red-200"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 text-red-400 mt-0.5 shrink-0" />
                <span>{errorBanner}</span>
              </div>
              <button
                onClick={() => setErrorBanner(null)}
                className="text-red-300 hover:text-white shrink-0"
                aria-label="Dismiss error"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeSection === 'dashboard' && (
                <DashboardView
                  student={activeStudent}
                  onNavigate={setActiveSection}
                  onToggleTask={(taskId) =>
                    persistMutation((curr) => ({
                      ...curr,
                      weeklyTasks: curr.weeklyTasks.map((t) =>
                        t.id === taskId ? { ...t, completed: !t.completed } : t
                      ),
                    }))
                  }
                  onAddTask={(task: Omit<WeeklyActionTask, 'id'>) =>
                    persistMutation((curr) => ({
                      ...curr,
                      weeklyTasks: [
                        ...curr.weeklyTasks,
                        { ...task, id: `task-${Date.now()}` },
                      ],
                    }))
                  }
                  onGenerateWeeklyBrief={handleGenerateWeeklyBriefFromDashboard}
                  isGeneratingAgent={isAgentBusy}
                />
              )}

              {activeSection === 'discover' && (
                <DiscoverCareerView
                  student={activeStudent}
                  onUpdateProfileFields={(patch) =>
                    persistMutation((curr) => ({ ...curr, ...patch }))
                  }
                  onRunDiscovery={handleRunDiscovery}
                  onSelectGoalAndBuildRoadmap={(title) => handleGenerateRoadmap(title, true)}
                  onNavigate={setActiveSection}
                  isDiscovering={isDiscovering}
                  isGeneratingRoadmap={isGeneratingRoadmap}
                />
              )}

              {activeSection === 'roadmap' && (
                <RoadmapView
                  student={activeStudent}
                  onToggleMilestone={(phaseId, milestoneId) =>
                    persistMutation((curr) => ({
                      ...curr,
                      roadmap: curr.roadmap.map((p) =>
                        p.id === phaseId
                          ? {
                              ...p,
                              milestones: p.milestones.map((m) =>
                                m.id === milestoneId ? { ...m, completed: !m.completed } : m
                              ),
                            }
                          : p
                      ),
                    }))
                  }
                  onRegenerateRoadmap={(newGoal) => handleGenerateRoadmap(newGoal, false)}
                  isGenerating={isGeneratingRoadmap}
                />
              )}

              {activeSection === 'learn' && (
                <LearnSkillsView
                  student={activeStudent}
                  onUpdateSkill={(skillId, proficiency) =>
                    persistMutation((curr) => ({
                      ...curr,
                      skills: curr.skills.map((s) =>
                        s.id === skillId
                          ? {
                              ...s,
                              proficiency,
                              status:
                                proficiency >= s.targetLevel
                                  ? 'Mastered'
                                  : proficiency >= 40
                                  ? 'Practicing'
                                  : proficiency > 0
                                  ? 'Learning'
                                  : 'Not Started',
                            }
                          : s
                      ),
                    }))
                  }
                  onAddSkill={(skill: Omit<SkillProgress, 'id'>) =>
                    persistMutation((curr) => ({
                      ...curr,
                      skills: [...curr.skills, { ...skill, id: `sk-${Date.now()}` }],
                    }))
                  }
                  onGenerateLearningPlan={handleGenerateLearningPlan}
                  onToggleResource={(resourceId) =>
                    persistMutation((curr) => ({
                      ...curr,
                      learningPlan: curr.learningPlan
                        ? {
                            ...curr.learningPlan,
                            resources: curr.learningPlan.resources.map((r) =>
                              r.id === resourceId ? { ...r, completed: !r.completed } : r
                            ),
                          }
                        : null,
                    }))
                  }
                  onToggleAssignment={(assignmentId) =>
                    persistMutation((curr) => ({
                      ...curr,
                      learningPlan: curr.learningPlan
                        ? {
                            ...curr.learningPlan,
                            assignments: curr.learningPlan.assignments.map((a) =>
                              a.id === assignmentId ? { ...a, completed: !a.completed } : a
                            ),
                          }
                        : null,
                    }))
                  }
                  isGenerating={isGeneratingLearning}
                />
              )}

              {activeSection === 'projects' && (
                <BuildProjectsView
                  student={activeStudent}
                  onGenerateProjects={handleGenerateProjects}
                  onToggleProjectStep={(projectId, stepNumber) =>
                    persistMutation((curr) => ({
                      ...curr,
                      projects: curr.projects.map((p) =>
                        p.id === projectId
                          ? {
                              ...p,
                              steps: p.steps.map((s) =>
                                s.stepNumber === stepNumber ? { ...s, done: !s.done } : s
                              ),
                            }
                          : p
                      ),
                    }))
                  }
                  onUpdateProjectStatus={(projectId, status: ProjectBlueprint['status']) =>
                    persistMutation((curr) => ({
                      ...curr,
                      projects: curr.projects.map((p) =>
                        p.id === projectId ? { ...p, status } : p
                      ),
                    }))
                  }
                  isGenerating={isGeneratingProjects}
                />
              )}

              {activeSection === 'opportunities' && (
                <OpportunitiesView
                  student={activeStudent}
                  onSearchLiveOpportunities={handleSearchLiveOpportunities}
                  onToggleBookmark={(oppId) =>
                    persistMutation((curr) => ({
                      ...curr,
                      opportunities: curr.opportunities.map((o) =>
                        o.id === oppId ? { ...o, bookmarked: !o.bookmarked } : o
                      ),
                    }))
                  }
                  isSearching={isSearchingOpps}
                />
              )}

              {activeSection === 'agent' && (
                <CareerAgentView
                  student={activeStudent}
                  onSendMessage={handleSendAgentMessage}
                  onAddSuggestedTask={(task) =>
                    persistMutation((curr) => ({
                      ...curr,
                      weeklyTasks: [...curr.weeklyTasks, { ...task, id: `task-${Date.now()}` }],
                    }))
                  }
                  isLoading={isAgentBusy}
                />
              )}

              {activeSection === 'profile' && (
                <ProfileView
                  student={activeStudent}
                  onSaveProfile={(patch) => persistMutation((curr) => ({ ...curr, ...patch }))}
                  onResetDemo={handleResetDemo}
                  onNavigate={setActiveSection}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <NewStudentModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onCreate={handleCreateStudent}
      />
    </div>
  );
}
