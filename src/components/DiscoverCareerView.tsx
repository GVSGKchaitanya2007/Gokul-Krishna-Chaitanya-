import React, { useState } from 'react';
import { ArrowRight, Check, Compass, Loader2, Sparkles } from 'lucide-react';
import type { EducationStage, NavSection, StudentWorkspace } from '../types';

const EDUCATION_STAGES: EducationStage[] = [
  'Class 10 Completed',
  'Intermediate (Class 11-12)',
  'Diploma Student',
  'Undergraduate Student',
  'Final-Year Placement Prep',
  'Fresher Job Seeker',
];

interface DiscoverCareerViewProps {
  student: StudentWorkspace;
  onUpdateProfileFields: (patch: Partial<StudentWorkspace>) => Promise<void>;
  onRunDiscovery: (answers: {
    problemPreference: string;
    workStyle: string;
    strengths: string;
    additionalNotes?: string;
  }) => Promise<void>;
  onSelectGoalAndBuildRoadmap: (careerTitle: string) => Promise<void>;
  onNavigate: (section: NavSection) => void;
  isDiscovering: boolean;
  isGeneratingRoadmap: boolean;
}

export function DiscoverCareerView({
  student,
  onUpdateProfileFields,
  onRunDiscovery,
  onSelectGoalAndBuildRoadmap,
  isDiscovering,
  isGeneratingRoadmap,
}: DiscoverCareerViewProps) {
  const [educationStage, setEducationStage] = useState<EducationStage>(student.educationStage);
  const [subjectsText, setSubjectsText] = useState(student.favoriteSubjects.join(', '));
  const [interestsText, setInterestsText] = useState(student.interests.join(', '));
  const [problemPreference, setProblemPreference] = useState(
    'Breaking down logical or mathematical puzzles and building tools with code'
  );
  const [workStyle, setWorkStyle] = useState(
    'Hands-on building, experimenting with computers, and solving structured problems'
  );
  const [strengths, setStrengths] = useState(
    student.assessmentNotes || 'Strong in mathematics, computers, logical reasoning, and consistent self-learning.'
  );
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [selectingGoal, setSelectingGoal] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const favoriteSubjects = subjectsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const interests = interestsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await onUpdateProfileFields({
      educationStage,
      favoriteSubjects: favoriteSubjects.length ? favoriteSubjects : student.favoriteSubjects,
      interests: interests.length ? interests : student.interests,
      assessmentNotes: strengths,
    });

    await onRunDiscovery({
      problemPreference,
      workStyle,
      strengths,
      additionalNotes,
    });
  };

  const handleChooseCareer = async (title: string) => {
    setSelectingGoal(title);
    try {
      await onSelectGoalAndBuildRoadmap(title);
    } finally {
      setSelectingGoal(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Intro Section */}
      <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 sm:p-8">
        <div className="max-w-3xl space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-300">
            <Compass className="h-4 w-4" />
            <span>AI Career &amp; Pathway Assessment</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white text-balance">
            Discover the Right Career Path from {student.educationStage}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Tell CareerPilot AI about your academic stage, favourite subjects, and how you like to solve problems.
            Gemini will analyze your profile and recommend best-fit careers, clear reasoning, and educational pathways.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Assessment Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-5"
        >
          <h3 className="font-display text-base font-semibold text-white">Student Interest Assessment</h3>

          <div className="space-y-1.5">
            <label htmlFor="disc-stage" className="block text-xs font-medium text-slate-300">
              Current Education Stage
            </label>
            <select
              id="disc-stage"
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
            <label htmlFor="disc-subjects" className="block text-xs font-medium text-slate-300">
              Favourite Subjects (comma separated)
            </label>
            <input
              id="disc-subjects"
              type="text"
              required
              value={subjectsText}
              onChange={(e) => setSubjectsText(e.target.value)}
              placeholder="Mathematics, Computer Science, Physics"
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="disc-interests" className="block text-xs font-medium text-slate-300">
              Core Interests (comma separated)
            </label>
            <input
              id="disc-interests"
              type="text"
              required
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              placeholder="Problem-Solving, Computers, App Building"
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="disc-prob" className="block text-xs font-medium text-slate-300">
              What kind of problems do you enjoy solving?
            </label>
            <select
              id="disc-prob"
              value={problemPreference}
              onChange={(e) => setProblemPreference(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Breaking down logical or mathematical puzzles and building tools with code">
                Logical / math puzzles &amp; coding systems
              </option>
              <option value="Analyzing patterns in numbers, charts, and real-world datasets">
                Data patterns, statistics &amp; AI insights
              </option>
              <option value="Designing intuitive user experiences, visuals, and digital products">
                Product design, interfaces &amp; user flows
              </option>
              <option value="Securing systems, investigating networks, and fixing hardware/software bugs">
                Systems architecture, networks &amp; cybersecurity
              </option>
              <option value="Leading teams, organizing projects, and solving business/user challenges">
                Product strategy, business &amp; entrepreneurship
              </option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="disc-style" className="block text-xs font-medium text-slate-300">
              Preferred Learning &amp; Work Style
            </label>
            <input
              id="disc-style"
              type="text"
              required
              value={workStyle}
              onChange={(e) => setWorkStyle(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="disc-strengths" className="block text-xs font-medium text-slate-300">
              Strengths &amp; Current Experience
            </label>
            <textarea
              id="disc-strengths"
              rows={3}
              required
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="disc-notes" className="block text-xs font-medium text-slate-300">
              Questions or constraints (optional)
            </label>
            <input
              id="disc-notes"
              type="text"
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="e.g. Should I pick Class 11 MPC or Diploma CS?"
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={isDiscovering}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-60"
          >
            {isDiscovering ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing Profile with Gemini AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Analyze &amp; Recommend Careers</span>
              </>
            )}
          </button>
        </form>

        {/* Results Panel */}
        <div className="xl:col-span-7 space-y-6">
          {isDiscovering ? (
            <div className="rounded-xl bg-[#11192C] border border-slate-800/80 p-8 space-y-4">
              <div className="flex items-center gap-3 text-sm text-indigo-300">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Evaluating academic background, interests, and career pathways...</span>
              </div>
              <div className="space-y-3">
                <div className="h-24 rounded-lg bg-slate-800/60 animate-pulse" />
                <div className="h-24 rounded-lg bg-slate-800/60 animate-pulse" />
              </div>
            </div>
          ) : !student.discovery ? (
            <div className="rounded-xl bg-[#11192C] border border-slate-800/80 p-8 text-center space-y-3">
              <h3 className="font-display text-lg font-semibold text-white">Ready to Discover Your Path</h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                Complete the assessment form on the left to receive AI-powered career matches, educational pathways,
                and alternative options.
              </p>
            </div>
          ) : (
            <>
              {/* Pathway Summary */}
              <section className="rounded-xl bg-[#11192C] border border-indigo-500/30 p-6 space-y-2">
                <div className="text-xs font-semibold text-indigo-300">Recommended Educational Pathway</div>
                <p className="text-sm text-slate-200 leading-relaxed">{student.discovery.pathwaySummary}</p>
              </section>

              {/* Recommended Careers */}
              <div className="space-y-4">
                <h3 className="font-display text-base font-semibold text-white">Top AI-Matched Career Paths</h3>
                {student.discovery.recommendedCareers.map((career) => {
                  const isCurrentGoal =
                    student.careerGoal.toLowerCase() === career.title.toLowerCase();
                  const isBusy = isGeneratingRoadmap && selectingGoal === career.title;

                  return (
                    <article
                      key={career.title}
                      className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <h4 className="font-display text-lg font-bold text-white">{career.title}</h4>
                            <span className="font-mono text-xs font-semibold text-indigo-300 tabular-nums">
                              {career.fitScore}% match
                            </span>
                          </div>
                          <p className="text-sm text-slate-300">{career.summary}</p>
                        </div>

                        <button
                          onClick={() => handleChooseCareer(career.title)}
                          disabled={isGeneratingRoadmap}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            isCurrentGoal
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                          } disabled:opacity-60`}
                        >
                          {isBusy ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Building Roadmap...</span>
                            </>
                          ) : isCurrentGoal ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Active Goal · Rebuild Roadmap</span>
                            </>
                          ) : (
                            <>
                              <span>Select &amp; Build Roadmap</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800/70 text-xs">
                        <div className="space-y-1">
                          <div className="font-semibold text-slate-300">Why it fits you</div>
                          <p className="text-slate-400 leading-relaxed">{career.whyRecommended}</p>
                        </div>
                        <div className="space-y-1">
                          <div className="font-semibold text-slate-300">Educational Pathway</div>
                          <p className="text-slate-400 leading-relaxed">{career.educationalPathway}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 pt-1">
                        <span className="text-slate-300 font-medium">Core Skills:</span>
                        <span>{career.coreSkills.join(' · ')}</span>
                        <span aria-hidden="true">|</span>
                        <span className="text-slate-300 font-medium">Entry Roles:</span>
                        <span>{career.starterRoles.join(' · ')}</span>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Alternative Career Options */}
              {student.discovery.alternativeCareers.length > 0 && (
                <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 space-y-3">
                  <h3 className="font-display text-base font-semibold text-white">Alternative Career Options</h3>
                  <div className="divide-y divide-slate-800/70">
                    {student.discovery.alternativeCareers.map((alt) => (
                      <div
                        key={alt.title}
                        className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                      >
                        <div>
                          <div className="text-sm font-medium text-slate-100">{alt.title}</div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {alt.reason} · Key skill: {alt.keySkill}
                          </p>
                        </div>
                        <button
                          onClick={() => handleChooseCareer(alt.title)}
                          disabled={isGeneratingRoadmap}
                          className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap shrink-0 text-left"
                        >
                          Switch to this goal
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
