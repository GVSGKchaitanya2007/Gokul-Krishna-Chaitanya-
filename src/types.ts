export type EducationStage =
  | 'Class 10 Completed'
  | 'Intermediate (Class 11-12)'
  | 'Diploma Student'
  | 'Undergraduate Student'
  | 'Final-Year Placement Prep'
  | 'Fresher Job Seeker';

export type NavSection =
  | 'dashboard'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'projects'
  | 'opportunities'
  | 'agent'
  | 'profile';

export interface SkillProgress {
  id: string;
  name: string;
  category: string;
  proficiency: number; // 0 to 100
  targetLevel: number; // 0 to 100
  status: 'Not Started' | 'Learning' | 'Practicing' | 'Mastered';
  hoursSpent: number;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  type: 'Skill' | 'Course' | 'Certification' | 'Project' | 'Internship';
  description: string;
  estimatedWeeks: number;
  completed: boolean;
  provider?: string;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  timeframe: string;
  goalType: 'Short-Term' | 'Medium-Term' | 'Long-Term';
  summary: string;
  milestones: RoadmapMilestone[];
}

export interface CareerRecommendation {
  title: string;
  fitScore: number;
  summary: string;
  whyRecommended: string;
  educationalPathway: string;
  coreSkills: string[];
  starterRoles: string[];
  growthOutlook: string;
}

export interface DiscoveryResult {
  recommendedCareers: CareerRecommendation[];
  alternativeCareers: {
    title: string;
    reason: string;
    keySkill: string;
  }[];
  pathwaySummary: string;
  generatedAt: string;
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  format: 'YouTube Tutorial' | 'Free Course' | 'Documentation' | 'Interactive Lab';
  url: string;
  duration: string;
  skillTag: string;
  completed: boolean;
}

export interface PracticeAssignment {
  id: string;
  title: string;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  prompt: string;
  expectedOutcome: string;
  completed: boolean;
}

export interface LearningPlanData {
  missingSkills: {
    skill: string;
    priority: 'High' | 'Medium' | 'Low';
    reason: string;
  }[];
  dailyRoutine: {
    slot: string;
    focus: string;
    durationMinutes: number;
  }[];
  weeklySchedule: {
    day: string;
    topic: string;
    deliverable: string;
  }[];
  resources: LearningResource[];
  assignments: PracticeAssignment[];
  generatedAt: string;
}

export interface ProjectBlueprint {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  objective: string;
  problemSolved: string;
  techStack: string[];
  estimatedDays: number;
  steps: {
    stepNumber: number;
    title: string;
    detail: string;
    done: boolean;
  }[];
  githubGuidance: {
    repoNameSuggestion: string;
    readmeSections: string[];
    commitTips: string;
  };
  status: 'Recommended' | 'In Progress' | 'Completed';
}

export interface OpportunityItem {
  id: string;
  title: string;
  category:
    | 'Hackathon'
    | 'Coding Competition'
    | 'Ideathon'
    | 'Internship'
    | 'Scholarship'
    | 'Workshop'
    | 'Live Project';
  organizer: string;
  eligibility: string;
  deadline: string;
  requiredSkills: string[];
  officialUrl: string;
  summary: string;
  sourceLabel?: string;
  bookmarked?: boolean;
}

export interface WeeklyActionTask {
  id: string;
  title: string;
  category: 'Learn' | 'Build' | 'Apply' | 'Practice';
  dueLabel: string;
  priority: 'High' | 'Medium';
  completed: boolean;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  nextBestAction?: string;
  skillGapAlert?: string;
  suggestedTasks?: {
    title: string;
    category: 'Learn' | 'Build' | 'Apply' | 'Practice';
    priority: 'High' | 'Medium';
  }[];
}

export interface StudentWorkspace {
  id: string;
  name: string;
  email: string;
  location: string;
  educationStage: EducationStage;
  schoolOrCollege: string;
  favoriteSubjects: string[];
  interests: string[];
  careerGoal: string;
  weeklyHoursAvailable: number;
  bio: string;
  assessmentNotes: string;
  skills: SkillProgress[];
  discovery: DiscoveryResult | null;
  roadmap: RoadmapPhase[];
  learningPlan: LearningPlanData | null;
  projects: ProjectBlueprint[];
  opportunities: OpportunityItem[];
  opportunitySources: { title: string; uri: string }[];
  weeklyTasks: WeeklyActionTask[];
  agentHistory: AgentMessage[];
  updatedAt: string;
}
