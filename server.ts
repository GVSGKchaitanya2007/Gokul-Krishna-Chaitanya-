import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  GeminiApiError,
  generateCareerRoadmap,
  generateLearningPlan,
  generateProjectBlueprints,
  runCareerAgentTurn,
  runCareerDiscovery,
  searchLiveOpportunities,
} from './server/gemini';
import {
  createNewStudent,
  getAllStudents,
  getStudentById,
  resetRahulDemo,
  saveStudentWorkspace,
  setActiveStudent,
} from './server/store';
import type { AgentMessage, StudentWorkspace } from './src/types';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'CareerPilot AI' });
  });

  // Student workspace CRUD
  app.get('/api/students', (_req, res) => {
    const data = getAllStudents();
    res.json(data);
  });

  app.post('/api/students', (req, res) => {
    const body = req.body as Partial<StudentWorkspace> & { name?: string };
    if (!body?.name || !body.name.trim()) {
      res.status(400).json({ error: 'Student name is required.' });
      return;
    }
    const created = createNewStudent({ ...body, name: body.name });
    res.status(201).json(created);
  });

  app.post('/api/students/active', (req, res) => {
    const { studentId } = req.body as { studentId?: string };
    if (!studentId) {
      res.status(400).json({ error: 'studentId is required.' });
      return;
    }
    const active = setActiveStudent(studentId);
    if (!active) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }
    res.json(active);
  });

  app.post('/api/students/reset-demo', (_req, res) => {
    const rahul = resetRahulDemo();
    res.json(rahul);
  });

  app.put('/api/students/:id', (req, res) => {
    const { id } = req.params;
    const existing = getStudentById(id);
    if (!existing) {
      res.status(404).json({ error: 'Student workspace not found.' });
      return;
    }
    const incoming = req.body as Partial<StudentWorkspace>;
    const merged: StudentWorkspace = {
      ...existing,
      ...incoming,
      id: existing.id,
    };
    const saved = saveStudentWorkspace(merged);
    res.json(saved);
  });

  // AI Endpoints
  app.post('/api/ai/discover-careers', async (req, res) => {
    try {
      const { studentId, assessmentAnswers } = req.body as {
        studentId: string;
        assessmentAnswers: {
          problemPreference: string;
          workStyle: string;
          strengths: string;
          additionalNotes?: string;
        };
      };
      const student = getStudentById(studentId);
      if (!student) {
        res.status(404).json({ error: 'Student workspace not found.' });
        return;
      }
      const discovery = await runCareerDiscovery(student, assessmentAnswers);
      const updated = saveStudentWorkspace({ ...student, discovery });
      res.json({ discovery, student: updated });
    } catch (err) {
      const status = err instanceof GeminiApiError ? err.status : 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Career discovery failed.' });
    }
  });

  app.post('/api/ai/generate-roadmap', async (req, res) => {
    try {
      const { studentId, careerGoal } = req.body as { studentId: string; careerGoal?: string };
      const student = getStudentById(studentId);
      if (!student) {
        res.status(404).json({ error: 'Student workspace not found.' });
        return;
      }
      const goalToUse = careerGoal?.trim() || student.careerGoal;
      const roadmap = await generateCareerRoadmap(student, goalToUse);
      const updated = saveStudentWorkspace({
        ...student,
        careerGoal: goalToUse,
        roadmap,
      });
      res.json({ roadmap, student: updated });
    } catch (err) {
      const status = err instanceof GeminiApiError ? err.status : 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Roadmap generation failed.' });
    }
  });

  app.post('/api/ai/learning-plan', async (req, res) => {
    try {
      const { studentId, focusArea } = req.body as { studentId: string; focusArea?: string };
      const student = getStudentById(studentId);
      if (!student) {
        res.status(404).json({ error: 'Student workspace not found.' });
        return;
      }
      const learningPlan = await generateLearningPlan(student, focusArea);
      const updated = saveStudentWorkspace({ ...student, learningPlan });
      res.json({ learningPlan, student: updated });
    } catch (err) {
      const status = err instanceof GeminiApiError ? err.status : 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Learning plan generation failed.' });
    }
  });

  app.post('/api/ai/recommend-projects', async (req, res) => {
    try {
      const { studentId, levelFilter } = req.body as { studentId: string; levelFilter?: string };
      const student = getStudentById(studentId);
      if (!student) {
        res.status(404).json({ error: 'Student workspace not found.' });
        return;
      }
      const projects = await generateProjectBlueprints(student, levelFilter || 'All');
      const existingInProgressOrDone = student.projects.filter((p) => p.status !== 'Recommended');
      const mergedProjects = [...existingInProgressOrDone, ...projects];
      const updated = saveStudentWorkspace({ ...student, projects: mergedProjects });
      res.json({ projects: mergedProjects, student: updated });
    } catch (err) {
      const status = err instanceof GeminiApiError ? err.status : 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Project recommendation failed.' });
    }
  });

  app.post('/api/ai/opportunities', async (req, res) => {
    try {
      const { studentId, category, query } = req.body as {
        studentId: string;
        category?: string;
        query?: string;
      };
      const student = getStudentById(studentId);
      if (!student) {
        res.status(404).json({ error: 'Student workspace not found.' });
        return;
      }
      const { opportunities, sources } = await searchLiveOpportunities(
        student,
        category || 'All',
        query || ''
      );
      const bookmarked = student.opportunities.filter((o) => o.bookmarked);
      const seenUrls = new Set(bookmarked.map((b) => b.officialUrl));
      const merged = [...bookmarked, ...opportunities.filter((o) => !seenUrls.has(o.officialUrl))];
      const updated = saveStudentWorkspace({
        ...student,
        opportunities: merged,
        opportunitySources: sources.length > 0 ? sources : student.opportunitySources,
      });
      res.json({ opportunities: merged, sources: updated.opportunitySources, student: updated });
    } catch (err) {
      const status = err instanceof GeminiApiError ? err.status : 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Live opportunity search failed.' });
    }
  });

  app.post('/api/ai/agent', async (req, res) => {
    try {
      const { studentId, message, mode } = req.body as {
        studentId: string;
        message: string;
        mode?: 'chat' | 'weekly_plan' | 'skill_gap_audit';
      };
      const student = getStudentById(studentId);
      if (!student) {
        res.status(404).json({ error: 'Student workspace not found.' });
        return;
      }
      if (!message || !message.trim()) {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }

      const result = await runCareerAgentTurn(student, message.trim(), mode || 'chat');
      const now = new Date().toISOString();

      const userMsg: AgentMessage = {
        id: `msg-u-${Date.now()}`,
        role: 'user',
        content: message.trim(),
        createdAt: now,
      };
      const assistantMsg: AgentMessage = {
        id: `msg-a-${Date.now() + 1}`,
        role: 'assistant',
        content: result.reply,
        createdAt: new Date().toISOString(),
        nextBestAction: result.nextBestAction,
        skillGapAlert: result.skillGapAlert,
        suggestedTasks: result.suggestedTasks,
      };

      const updated = saveStudentWorkspace({
        ...student,
        agentHistory: [...student.agentHistory, userMsg, assistantMsg],
      });

      res.json({ assistantMessage: assistantMsg, student: updated });
    } catch (err) {
      const status = err instanceof GeminiApiError ? err.status : 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'AI Career Agent request failed.' });
    }
  });

  // Vite dev middleware or production static assets
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`CareerPilot AI server running on http://0.0.0.0:${port}`);
  });
}

startServer();
