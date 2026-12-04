import type {
  DiscoveryResult,
  LearningPlanData,
  OpportunityItem,
  ProjectBlueprint,
  RoadmapPhase,
  StudentWorkspace,
  AgentMessage,
} from '../types';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchStudents(): Promise<{
  activeStudentId: string;
  students: StudentWorkspace[];
}> {
  return requestJson('/api/students');
}

export async function createStudentProfile(
  payload: Partial<StudentWorkspace> & { name: string }
): Promise<StudentWorkspace> {
  return requestJson('/api/students', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function switchActiveStudent(studentId: string): Promise<StudentWorkspace> {
  return requestJson('/api/students/active', {
    method: 'POST',
    body: JSON.stringify({ studentId }),
  });
}

export async function resetDemoProfile(): Promise<StudentWorkspace> {
  return requestJson('/api/students/reset-demo', {
    method: 'POST',
  });
}

export async function saveStudent(student: StudentWorkspace): Promise<StudentWorkspace> {
  return requestJson(`/api/students/${encodeURIComponent(student.id)}`, {
    method: 'PUT',
    body: JSON.stringify(student),
  });
}

export async function discoverCareersAI(
  studentId: string,
  assessmentAnswers: {
    problemPreference: string;
    workStyle: string;
    strengths: string;
    additionalNotes?: string;
  }
): Promise<{ discovery: DiscoveryResult; student: StudentWorkspace }> {
  return requestJson('/api/ai/discover-careers', {
    method: 'POST',
    body: JSON.stringify({ studentId, assessmentAnswers }),
  });
}

export async function generateRoadmapAI(
  studentId: string,
  careerGoal?: string
): Promise<{ roadmap: RoadmapPhase[]; student: StudentWorkspace }> {
  return requestJson('/api/ai/generate-roadmap', {
    method: 'POST',
    body: JSON.stringify({ studentId, careerGoal }),
  });
}

export async function generateLearningPlanAI(
  studentId: string,
  focusArea?: string
): Promise<{ learningPlan: LearningPlanData; student: StudentWorkspace }> {
  return requestJson('/api/ai/learning-plan', {
    method: 'POST',
    body: JSON.stringify({ studentId, focusArea }),
  });
}

export async function recommendProjectsAI(
  studentId: string,
  levelFilter: string
): Promise<{ projects: ProjectBlueprint[]; student: StudentWorkspace }> {
  return requestJson('/api/ai/recommend-projects', {
    method: 'POST',
    body: JSON.stringify({ studentId, levelFilter }),
  });
}

export async function fetchLiveOpportunitiesAI(
  studentId: string,
  category: string,
  query: string
): Promise<{
  opportunities: OpportunityItem[];
  sources: { title: string; uri: string }[];
  student: StudentWorkspace;
}> {
  return requestJson('/api/ai/opportunities', {
    method: 'POST',
    body: JSON.stringify({ studentId, category, query }),
  });
}

export async function sendAgentMessageAI(
  studentId: string,
  message: string,
  mode: 'chat' | 'weekly_plan' | 'skill_gap_audit' = 'chat'
): Promise<{ assistantMessage: AgentMessage; student: StudentWorkspace }> {
  return requestJson('/api/ai/agent', {
    method: 'POST',
    body: JSON.stringify({ studentId, message, mode }),
  });
}
