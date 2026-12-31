# MST Quest

**Show less. Teach more. Make it great.**

MST Quest is an interactive learning platform where university students practice Minimum Spanning Trees through progressively challenging, fair graph problems.

## Product direction

- Clean white-and-purple interface with the graph as the main focus.
- Student accounts, profiles, saved progress, and achievements.
- Interactive weighted, undirected graph challenges.
- Reliable MST validation and meaningful feedback.
- Endless level progression with difficulty calibrated by level, not by player.
- Step-by-step Kruskal and Prim learning modules.
- Fair global leaderboard backed by server-validated results.

## Technology

- Next.js App Router
- React + TypeScript
- Tailwind CSS
- SVG graph rendering
- Supabase (planned for authentication and persistent data)

## Development status

The repository is at the initial project-foundation stage. Features will be added in small, testable stages.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Project credit

Made by Bob.

- Live website: https://mst-quest-yitbarek3.vercel.app
- GitHub: https://github.com/yitbu-cpp
- Project repository: https://github.com/yitbu-cpp/MST-quest
- Telegram: https://t.me/yitbu_stack

## Core engineering principles

1. Validate every generated graph before it reaches a student.
2. Keep level difficulty consistent across all students.
3. Validate submissions on the server before recording scores.
4. Persist progress and prevent duplicate or manipulated score submissions.
5. Test graph generation, MST correctness, and difficulty calibration.
