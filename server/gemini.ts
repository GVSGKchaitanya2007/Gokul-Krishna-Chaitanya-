import { GoogleGenAI, Type } from '@google/genai';
import type {
  DiscoveryResult,
  LearningPlanData,
  OpportunityItem,
  ProjectBlueprint,
  RoadmapPhase,
  StudentWorkspace,
} from '../src/types';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiApiError(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.',
      400
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export class GeminiApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = 'GeminiApiError';
    this.status = status;
  }
}

function normalizeGeminiError(err: unknown): GeminiApiError {
  if (err instanceof GeminiApiError) return err;
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return new GeminiApiError(
      'Gemini API key is invalid or unauthorized. Please verify GEMINI_API_KEY in Settings > Secrets.',
      403
    );
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return new GeminiApiError(
      'Gemini API quota temporarily reached. Please wait a moment and try again.',
      429
    );
  }
  return new GeminiApiError(msg || 'Failed to generate response from Gemini API.', 500);
}

function parseJsonSafe<T>(raw: string | undefined, contextName: string): T {
  if (!raw || !raw.trim()) {
    throw new GeminiApiError(`Empty AI response received for ${contextName}.`, 502);
  }
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new GeminiApiError(`AI returned malformed structured data for ${contextName}. Please retry.`, 502);
  }
}

export async function runCareerDiscovery(
  student: StudentWorkspace,
  assessmentAnswers: {
    problemPreference: string;
    workStyle: string;
    strengths: string;
    additionalNotes?: string;
  }
): Promise<DiscoveryResult> {
  try {
    const ai = getGeminiClient();
    const prompt = `
Analyze this student's profile and assessment responses to recommend personalised career paths and educational pathways.

Student Profile:
- Name: ${student.name}
- Current Education Stage: ${student.educationStage}
- School/College: ${student.schoolOrCollege}
- Location: ${student.location}
- Favorite Subjects: ${student.favoriteSubjects.join(', ')}
- Interests: ${student.interests.join(', ')}
- Current Skills: ${student.skills.map((s) => `${s.name} (${s.proficiency}%)`).join(', ')}
- Stated Goal: ${student.careerGoal}

Assessment Responses:
- Problem-Solving Preference: ${assessmentAnswers.problemPreference}
- Preferred Work Style: ${assessmentAnswers.workStyle}
- Self-Reported Strengths: ${assessmentAnswers.strengths}
- Additional Notes: ${assessmentAnswers.additionalNotes || 'None'}

Provide 3 recommended careers ranked by fitScore (0-100), clear explanation of why each fits, concrete educational pathway from their exact stage (${student.educationStage}) to their first job, and 2 alternative career options. Keep prose clear, encouraging, and grounded in reality.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are CareerPilot AI, an expert academic and career counselor guiding students from Class 10 through their first job. Return strictly valid JSON matching the schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pathwaySummary: { type: Type.STRING },
            recommendedCareers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  fitScore: { type: Type.INTEGER },
                  summary: { type: Type.STRING },
                  whyRecommended: { type: Type.STRING },
                  educationalPathway: { type: Type.STRING },
                  coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  starterRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
                  growthOutlook: { type: Type.STRING },
                },
                required: [
                  'title',
                  'fitScore',
                  'summary',
                  'whyRecommended',
                  'educationalPathway',
                  'coreSkills',
                  'starterRoles',
                  'growthOutlook',
                ],
              },
            },
            alternativeCareers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  keySkill: { type: Type.STRING },
                },
                required: ['title', 'reason', 'keySkill'],
              },
            },
          },
          required: ['pathwaySummary', 'recommendedCareers', 'alternativeCareers'],
        },
      },
    });

    const parsed = parseJsonSafe<Omit<DiscoveryResult, 'generatedAt'>>(response.text, 'Career Discovery');
    if (!Array.isArray(parsed.recommendedCareers) || parsed.recommendedCareers.length === 0) {
      throw new GeminiApiError('AI did not return recommended careers.', 502);
    }
    return {
      ...parsed,
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    throw normalizeGeminiError(err);
  }
}

export async function generateCareerRoadmap(
  student: StudentWorkspace,
  targetGoal: string
): Promise<RoadmapPhase[]> {
  try {
    const ai = getGeminiClient();
    const prompt = `
Generate a realistic, step-by-step career roadmap for this student:
- Name: ${student.name}
- Education Stage: ${student.educationStage}
- Target Career Goal: ${targetGoal}
- Weekly Study Hours Available: ${student.weeklyHoursAvailable} hours/week
- Current Skills: ${student.skills.map((s) => `${s.name} (${s.proficiency}%)`).join(', ')}
- Favorite Subjects: ${student.favoriteSubjects.join(', ')}

Create 3 to 4 progressive phases covering Short-Term, Medium-Term, and Long-Term goals.
Each phase must include concrete milestones across Skills, Courses, Certifications, Projects, and Internships appropriate for someone currently at "${student.educationStage}".
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are CareerPilot AI, a structured curriculum and career architect. Produce actionable, stage-appropriate milestones without fluff.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            phases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phaseNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  timeframe: { type: Type.STRING },
                  goalType: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  milestones: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        type: { type: Type.STRING },
                        description: { type: Type.STRING },
                        estimatedWeeks: { type: Type.INTEGER },
                        provider: { type: Type.STRING },
                      },
                      required: ['title', 'type', 'description', 'estimatedWeeks'],
                    },
                  },
                },
                required: ['phaseNumber', 'title', 'timeframe', 'goalType', 'summary', 'milestones'],
              },
            },
          },
          required: ['phases'],
        },
      },
    });

    const parsed = parseJsonSafe<{
      phases: Array<{
        phaseNumber: number;
        title: string;
        timeframe: string;
        goalType: string;
        summary: string;
        milestones: Array<{
          title: string;
          type: string;
          description: string;
          estimatedWeeks: number;
          provider?: string;
        }>;
      }>;
    }>(response.text, 'Roadmap');

    const validTypes = new Set(['Skill', 'Course', 'Certification', 'Project', 'Internship']);
    const validGoalTypes = new Set(['Short-Term', 'Medium-Term', 'Long-Term']);

    return (parsed.phases || []).map((p, idx) => ({
      id: `phase-${Date.now()}-${idx + 1}`,
      phaseNumber: p.phaseNumber || idx + 1,
      title: p.title,
      timeframe: p.timeframe,
      goalType: (validGoalTypes.has(p.goalType) ? p.goalType : idx === 0 ? 'Short-Term' : idx === 1 ? 'Medium-Term' : 'Long-Term') as RoadmapPhase['goalType'],
      summary: p.summary,
      milestones: (p.milestones || []).map((m, mIdx) => ({
        id: `ms-${Date.now()}-${idx}-${mIdx}`,
        title: m.title,
        type: (validTypes.has(m.type) ? m.type : 'Skill') as RoadmapPhase['milestones'][number]['type'],
        description: m.description,
        estimatedWeeks: Math.max(1, Number(m.estimatedWeeks) || 2),
        completed: false,
        provider: m.provider,
      })),
    }));
  } catch (err) {
    throw normalizeGeminiError(err);
  }
}

export async function generateLearningPlan(
  student: StudentWorkspace,
  focusArea?: string
): Promise<LearningPlanData> {
  try {
    const ai = getGeminiClient();
    const prompt = `
Create a personalised AI Learning Plan for this student:
- Name: ${student.name}
- Education Stage: ${student.educationStage}
- Career Goal: ${student.careerGoal}
- Weekly Study Capacity: ${student.weeklyHoursAvailable} hours/week
- Current Skills: ${student.skills.map((s) => `${s.name}: ${s.proficiency}% (target ${s.targetLevel}%)`).join(', ')}
- Focus Area Requested: ${focusArea || 'Identify top missing skills and build a balanced weekly schedule'}

Include:
1. Top 3 missing or lagging skills with priority (High/Medium/Low).
2. A realistic daily routine (3 short focused slots).
3. A 7-day weekly learning schedule with concrete deliverables.
4. 4 genuinely free, well-known learning resources (real URLs such as cs50.harvard.edu, freecodecamp.org, developer.mozilla.org, khanacademy.org, missing.csail.mit.edu, youtube.com/@freecodecamp, etc.).
5. 3 hands-on practice assignments / questions with clear expected outcomes.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are CareerPilot AI Learning Coach. Recommend only real, reputable free educational resources and practical exercises.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            missingSkills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skill: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
                required: ['skill', 'priority', 'reason'],
              },
            },
            dailyRoutine: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  slot: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  durationMinutes: { type: Type.INTEGER },
                },
                required: ['slot', 'focus', 'durationMinutes'],
              },
            },
            weeklySchedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  topic: { type: Type.STRING },
                  deliverable: { type: Type.STRING },
                },
                required: ['day', 'topic', 'deliverable'],
              },
            },
            resources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  provider: { type: Type.STRING },
                  format: { type: Type.STRING },
                  url: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  skillTag: { type: Type.STRING },
                },
                required: ['title', 'provider', 'format', 'url', 'duration', 'skillTag'],
              },
            },
            assignments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  topic: { type: Type.STRING },
                  difficulty: { type: Type.STRING },
                  prompt: { type: Type.STRING },
                  expectedOutcome: { type: Type.STRING },
                },
                required: ['title', 'topic', 'difficulty', 'prompt', 'expectedOutcome'],
              },
            },
          },
          required: ['missingSkills', 'dailyRoutine', 'weeklySchedule', 'resources', 'assignments'],
        },
      },
    });

    const parsed = parseJsonSafe<any>(response.text, 'Learning Plan');
    const validFormats = new Set(['YouTube Tutorial', 'Free Course', 'Documentation', 'Interactive Lab']);
    const validDiff = new Set(['Beginner', 'Intermediate', 'Advanced']);
    const validPrio = new Set(['High', 'Medium', 'Low']);

    return {
      missingSkills: (parsed.missingSkills || []).map((m: any) => ({
        skill: m.skill,
        priority: validPrio.has(m.priority) ? m.priority : 'Medium',
        reason: m.reason,
      })),
      dailyRoutine: parsed.dailyRoutine || [],
      weeklySchedule: parsed.weeklySchedule || [],
      resources: (parsed.resources || []).map((r: any, i: number) => ({
        id: `res-${Date.now()}-${i}`,
        title: r.title,
        provider: r.provider,
        format: validFormats.has(r.format) ? r.format : 'Free Course',
        url: r.url?.startsWith('http') ? r.url : 'https://www.freecodecamp.org/',
        duration: r.duration,
        skillTag: r.skillTag,
        completed: false,
      })),
      assignments: (parsed.assignments || []).map((a: any, i: number) => ({
        id: `asg-${Date.now()}-${i}`,
        title: a.title,
        topic: a.topic,
        difficulty: validDiff.has(a.difficulty) ? a.difficulty : 'Beginner',
        prompt: a.prompt,
        expectedOutcome: a.expectedOutcome,
        completed: false,
      })),
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    throw normalizeGeminiError(err);
  }
}

export async function generateProjectBlueprints(
  student: StudentWorkspace,
  levelFilter: string
): Promise<ProjectBlueprint[]> {
  try {
    const ai = getGeminiClient();
    const prompt = `
Recommend 3 portfolio-worthy build projects tailored to this student:
- Name: ${student.name}
- Education Stage: ${student.educationStage}
- Career Goal: ${student.careerGoal}
- Current Skills: ${student.skills.map((s) => `${s.name} (${s.proficiency}%)`).join(', ')}
- Requested Complexity Mix: ${levelFilter === 'All' ? 'One Beginner, one Intermediate, and one Advanced project' : `Focus on ${levelFilter} level projects (3 distinct options)`}

For each project include:
- Clear objective & real problem solved
- Practical technology stack
- 4 step-by-step development milestones
- GitHub portfolio guidance (repo name suggestion, key README sections, commit advice)
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a Staff Software Engineer mentoring students on building real GitHub portfolio projects.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  level: { type: Type.STRING },
                  objective: { type: Type.STRING },
                  problemSolved: { type: Type.STRING },
                  techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                  estimatedDays: { type: Type.INTEGER },
                  steps: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        stepNumber: { type: Type.INTEGER },
                        title: { type: Type.STRING },
                        detail: { type: Type.STRING },
                      },
                      required: ['stepNumber', 'title', 'detail'],
                    },
                  },
                  githubGuidance: {
                    type: Type.OBJECT,
                    properties: {
                      repoNameSuggestion: { type: Type.STRING },
                      readmeSections: { type: Type.ARRAY, items: { type: Type.STRING } },
                      commitTips: { type: Type.STRING },
                    },
                    required: ['repoNameSuggestion', 'readmeSections', 'commitTips'],
                  },
                },
                required: [
                  'title',
                  'level',
                  'objective',
                  'problemSolved',
                  'techStack',
                  'estimatedDays',
                  'steps',
                  'githubGuidance',
                ],
              },
            },
          },
          required: ['projects'],
        },
      },
    });

    const parsed = parseJsonSafe<{ projects: any[] }>(response.text, 'Project Blueprints');
    const validLevels = new Set(['Beginner', 'Intermediate', 'Advanced']);

    return (parsed.projects || []).map((p, idx) => ({
      id: `proj-${Date.now()}-${idx}`,
      title: p.title,
      level: (validLevels.has(p.level) ? p.level : 'Beginner') as ProjectBlueprint['level'],
      objective: p.objective,
      problemSolved: p.problemSolved,
      techStack: p.techStack || [],
      estimatedDays: Math.max(2, Number(p.estimatedDays) || 7),
      steps: (p.steps || []).map((s: any, sIdx: number) => ({
        stepNumber: s.stepNumber || sIdx + 1,
        title: s.title,
        detail: s.detail,
        done: false,
      })),
      githubGuidance: p.githubGuidance || {
        repoNameSuggestion: 'careerpilot-project',
        readmeSections: ['Overview', 'Tech Stack', 'Setup'],
        commitTips: 'Keep commits small and descriptive.',
      },
      status: 'Recommended',
    }));
  } catch (err) {
    throw normalizeGeminiError(err);
  }
}

export async function searchLiveOpportunities(
  student: StudentWorkspace,
  category: string,
  searchQuery: string
): Promise<{
  opportunities: OpportunityItem[];
  sources: { title: string; uri: string }[];
}> {
  try {
    const ai = getGeminiClient();
    const queryFocus = searchQuery.trim()
      ? searchQuery.trim()
      : `${category === 'All' ? 'hackathons, coding competitions, internships, scholarships, workshops' : category} for ${student.educationStage} interested in ${student.careerGoal} in ${student.location}`;

    const prompt = `
Find real, verifiable, currently active or recurring official opportunities matching:
"${queryFocus}"
Student context: ${student.educationStage}, Career Goal: ${student.careerGoal}, Location: ${student.location}.

STRICT RULES:
1. Only include real opportunities found via Google Search with real official domains/URLs. Never invent fake deadlines or fake links.
2. Return up to 6 opportunities formatted as JSON inside a \`\`\`json code block with shape:
{
  "opportunities": [
    {
      "title": "...",
      "category": "Hackathon" | "Coding Competition" | "Ideathon" | "Internship" | "Scholarship" | "Workshop" | "Live Project",
      "organizer": "...",
      "eligibility": "...",
      "deadline": "...",
      "requiredSkills": ["..."],
      "officialUrl": "https://...",
      "summary": "..."
    }
  ]
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: { title: string; uri: string }[] = [];
    for (const chunk of chunks) {
      if (chunk.web?.uri) {
        sources.push({
          title: chunk.web.title || chunk.web.uri,
          uri: chunk.web.uri,
        });
      }
    }

    const text = response.text || '';
    const jsonMatch = text.match(/```json\s*([\s\S]*?)```/i) || text.match(/(\{[\s\S]*\})/);
    if (!jsonMatch) {
      throw new GeminiApiError('Could not extract structured opportunities from search results. Try refining your query.', 502);
    }

    const parsed = parseJsonSafe<{ opportunities: any[] }>(jsonMatch[1], 'Live Opportunities');
    const validCategories = new Set([
      'Hackathon',
      'Coding Competition',
      'Ideathon',
      'Internship',
      'Scholarship',
      'Workshop',
      'Live Project',
    ]);

    const opportunities: OpportunityItem[] = (parsed.opportunities || [])
      .filter((o) => o && o.title && o.officialUrl && String(o.officialUrl).startsWith('http'))
      .map((o, idx) => {
        let hostname = '';
        try {
          hostname = new URL(o.officialUrl).hostname.replace(/^www\./, '');
        } catch {
          hostname = 'Verified Web';
        }
        return {
          id: `opp-live-${Date.now()}-${idx}`,
          title: o.title,
          category: (validCategories.has(o.category) ? o.category : 'Hackathon') as OpportunityItem['category'],
          organizer: o.organizer || hostname,
          eligibility: o.eligibility || student.educationStage,
          deadline: o.deadline || 'Check official portal',
          requiredSkills: Array.isArray(o.requiredSkills) ? o.requiredSkills.slice(0, 5) : [],
          officialUrl: o.officialUrl,
          summary: o.summary || '',
          sourceLabel: hostname,
          bookmarked: false,
        };
      });

    return { opportunities, sources };
  } catch (err) {
    throw normalizeGeminiError(err);
  }
}

export async function runCareerAgentTurn(
  student: StudentWorkspace,
  userMessage: string,
  mode: 'chat' | 'weekly_plan' | 'skill_gap_audit'
): Promise<{
  reply: string;
  nextBestAction: string;
  skillGapAlert: string;
  suggestedTasks: {
    title: string;
    category: 'Learn' | 'Build' | 'Apply' | 'Practice';
    priority: 'High' | 'Medium';
  }[];
}> {
  try {
    const ai = getGeminiClient();

    const totalMilestones = student.roadmap.reduce((acc, p) => acc + p.milestones.length, 0);
    const doneMilestones = student.roadmap.reduce(
      (acc, p) => acc + p.milestones.filter((m) => m.completed).length,
      0
    );
    const roadmapPct = totalMilestones > 0 ? Math.round((doneMilestones / totalMilestones) * 100) : 0;

    const recentMessages = student.agentHistory
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Agent'}: ${m.content}`)
      .join('\n');

    const prompt = `
Student Context (Memory):
- Name: ${student.name}
- Education Stage: ${student.educationStage} (${student.schoolOrCollege})
- Career Goal: ${student.careerGoal}
- Weekly Hours Available: ${student.weeklyHoursAvailable}
- Roadmap Progress: ${doneMilestones}/${totalMilestones} milestones (${roadmapPct}%)
- Skills Snapshot: ${student.skills.map((s) => `${s.name}: ${s.proficiency}%/${s.targetLevel}% (${s.status})`).join('; ')}
- Active/Completed Projects: ${student.projects.map((p) => `${p.title} [${p.status}]`).join('; ') || 'None yet'}
- Current Weekly Tasks: ${student.weeklyTasks.map((t) => `${t.title} (${t.completed ? 'Done' : 'Pending'})`).join('; ') || 'None'}

Recent Conversation:
${recentMessages}

Requested Mode: ${mode}
Student Request: ${userMessage}

Respond as the student's personal AI Career Agent. Be concrete, encouraging, and directly tailored to their current stage (${student.educationStage}) and goal (${student.careerGoal}).
Provide:
- reply: clear actionable guidance (2-4 concise paragraphs or structured points)
- nextBestAction: single highest-impact action they should do today
- skillGapAlert: the most urgent skill gap holding them back right now
- suggestedTasks: 2 to 4 concrete weekly action tasks they can add directly to their dashboard tracker.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are CareerPilot AI Career Agent. You remember student progress, diagnose skill gaps, adapt when career goals change, and output actionable JSON guidance.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            nextBestAction: { type: Type.STRING },
            skillGapAlert: { type: Type.STRING },
            suggestedTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  priority: { type: Type.STRING },
                },
                required: ['title', 'category', 'priority'],
              },
            },
          },
          required: ['reply', 'nextBestAction', 'skillGapAlert', 'suggestedTasks'],
        },
      },
    });

    const parsed = parseJsonSafe<any>(response.text, 'Career Agent');
    const validCat = new Set(['Learn', 'Build', 'Apply', 'Practice']);
    const validPrio = new Set(['High', 'Medium']);

    return {
      reply: parsed.reply,
      nextBestAction: parsed.nextBestAction,
      skillGapAlert: parsed.skillGapAlert,
      suggestedTasks: (parsed.suggestedTasks || []).map((t: any) => ({
        title: t.title,
        category: validCat.has(t.category) ? t.category : 'Learn',
        priority: validPrio.has(t.priority) ? t.priority : 'High',
      })),
    };
  } catch (err) {
    throw normalizeGeminiError(err);
  }
}
