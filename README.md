# CareerPilot AI — Personal Career Companion

CareerPilot AI is a full-stack personal Career OS built to guide students from **Class 10** through **Intermediate, Diploma, Undergraduate, Final-Year Placements, and First Job** readiness.

## Features

- **AI Career Discovery**: Analyses academic stage, favourite subjects, interests, and problem-solving preferences via Gemini (`gemini-4-hydrogen`) to recommend ranked career paths, educational pathways, and alternative tracks.
- **Personalised Career Roadmap**: Generates and tracks phased Short-Term, Medium-Term, and Long-Term milestones across skills, courses, certifications, projects, and internships.
- **AI Learning Assistant**: Diagnoses skill gaps, tracks proficiency, generates daily/weekly learning plans, recommends free courses/tutorials, and provides practice assignments.
- **AI Project Builder**: Recommends Beginner, Intermediate, and Advanced projects with step-by-step development checklists and GitHub portfolio guidance.
- **Verified Opportunities Hub**: Surfaces real hackathons, coding competitions, internships, scholarships, workshops, and open-source programs using Gemini with **Google Search Grounding** and official source links.
- **AI Career Agent**: Context-aware coaching engine that remembers student progress, flags skill gaps, recommends the next best action, and generates actionable weekly tasks.
- **Pre-Seeded Demo Journey**: Includes **Rahul Sharma** (Class 10 Completed, interests in Mathematics, Computers & Problem-Solving, goal: Software Engineer), plus support for creating new student workspaces.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion
- **Backend**: Node.js, Express, `tsx`, JSON file-backed workspace persistence (`.data/careerpilot_db.json`)
- **AI**: Google Gemini API (`@google/genai` SDK) on the server side (`server/gemini.ts`)

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and set your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   ```env
   GEMINI_API_KEY="your_gemini_api_key"
   ```

3. **Run in development**
   ```bash
   npm run dev
   ```
   The Express server + Vite frontend run on `http://localhost:3000`.

4. **Build and run for production**
   ```bash
   npm run build
   npm start
   ```
