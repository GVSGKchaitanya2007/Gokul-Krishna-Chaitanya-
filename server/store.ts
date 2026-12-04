import fs from 'fs';
import path from 'path';
import { createRahulDemoWorkspace } from './seedData';
import type { StudentWorkspace } from '../src/types';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'careerpilot_db.json');

interface StoreShape {
  activeStudentId: string;
  students: Record<string, StudentWorkspace>;
}

function ensureStoreFile(): StoreShape {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const rahul = createRahulDemoWorkspace();
    const initial: StoreShape = {
      activeStudentId: rahul.id,
      students: {
        [rahul.id]: rahul,
      },
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StoreShape;
    if (!parsed.students || Object.keys(parsed.students).length === 0) {
      const rahul = createRahulDemoWorkspace();
      const reset: StoreShape = {
        activeStudentId: rahul.id,
        students: { [rahul.id]: rahul },
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(reset, null, 2), 'utf-8');
      return reset;
    }
    return parsed;
  } catch {
    const rahul = createRahulDemoWorkspace();
    const fallback: StoreShape = {
      activeStudentId: rahul.id,
      students: { [rahul.id]: rahul },
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function writeStore(data: StoreShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function getAllStudents(): { activeStudentId: string; students: StudentWorkspace[] } {
  const store = ensureStoreFile();
  return {
    activeStudentId: store.activeStudentId,
    students: Object.values(store.students),
  };
}

export function getStudentById(id: string): StudentWorkspace | null {
  const store = ensureStoreFile();
  return store.students[id] ?? null;
}

export function setActiveStudent(id: string): StudentWorkspace | null {
  const store = ensureStoreFile();
  if (!store.students[id]) return null;
  store.activeStudentId = id;
  writeStore(store);
  return store.students[id];
}

export function saveStudentWorkspace(workspace: StudentWorkspace): StudentWorkspace {
  const store = ensureStoreFile();
  const updated: StudentWorkspace = {
    ...workspace,
    updatedAt: new Date().toISOString(),
  };
  store.students[updated.id] = updated;
  store.activeStudentId = updated.id;
  writeStore(store);
  return updated;
}

export function createNewStudent(input: Partial<StudentWorkspace> & { name: string }): StudentWorkspace {
  const store = ensureStoreFile();
  const slug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 32);
  const id = `${slug || 'student'}-${Date.now().toString(36)}`;
  const now = new Date().toISOString();

  const workspace: StudentWorkspace = {
    id,
    name: input.name.trim(),
    email: input.email?.trim() || `${slug || 'student'}@careerpilot.local`,
    location: input.location?.trim() || 'India',
    educationStage: input.educationStage || 'Class 10 Completed',
    schoolOrCollege: input.schoolOrCollege?.trim() || 'Not specified yet',
    favoriteSubjects: input.favoriteSubjects?.length ? input.favoriteSubjects : ['Mathematics', 'Computer Science'],
    interests: input.interests?.length ? input.interests : ['Problem-Solving', 'Technology'],
    careerGoal: input.careerGoal?.trim() || 'Software Engineer',
    weeklyHoursAvailable: input.weeklyHoursAvailable || 10,
    bio: input.bio?.trim() || 'Focused on building career-ready skills step by step.',
    assessmentNotes: input.assessmentNotes?.trim() || '',
    skills: input.skills?.length
      ? input.skills
      : [
          {
            id: `sk-${Date.now()}-1`,
            name: 'Core Logic & Problem Solving',
            category: 'Fundamentals',
            proficiency: 30,
            targetLevel: 85,
            status: 'Learning',
            hoursSpent: 4,
          },
        ],
    discovery: null,
    roadmap: [],
    learningPlan: null,
    projects: [],
    opportunities: createRahulDemoWorkspace().opportunities,
    opportunitySources: createRahulDemoWorkspace().opportunitySources,
    weeklyTasks: [],
    agentHistory: [
      {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        createdAt: now,
        content: `Welcome to CareerPilot AI, ${input.name.trim()}. Start by running an AI Career Discovery assessment or generating your personalised roadmap for ${input.careerGoal?.trim() || 'your target career'}.`,
        nextBestAction: 'Complete your AI Career Discovery assessment to align your roadmap and learning plan.',
      },
    ],
    updatedAt: now,
  };

  store.students[id] = workspace;
  store.activeStudentId = id;
  writeStore(store);
  return workspace;
}

export function resetRahulDemo(): StudentWorkspace {
  const store = ensureStoreFile();
  const rahul = createRahulDemoWorkspace();
  store.students[rahul.id] = rahul;
  store.activeStudentId = rahul.id;
  writeStore(store);
  return rahul;
}
