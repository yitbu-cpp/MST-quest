# MST Quest evaluation plan

MST Quest uses evaluation-driven development: important player-facing promises have explicit acceptance checks, and a feature is not considered verified until its automated checks pass.

## Run the quality gate

```bash
npm ci
npm test
npm run lint
npm run build
```

GitHub Actions runs the same test, lint, and production-build checks on pushes and pull requests to `main`.

## Current automated coverage

### MST correctness
- Kruskal minimum-weight calculation.
- Correct MSTs and equal-weight alternative MSTs.
- Too few selected edges, cycles, disconnected selections, and valid but non-minimum spanning trees.
- Disconnected source graphs.
- Duplicate selected edge IDs.
- Input immutability and clear errors for unknown edge IDs.

### Challenge generation and fairness
- Original Level 1 challenge and its known correct answer remain unchanged.
- A given level generates the same graph and answer key on repeated runs.
- Levels 1–200 generate unique node/edge IDs, valid endpoints, positive integer weights, and connected solvable graphs.
- Graph size and edge count do not decrease as progression advances after the special Level 1 challenge.
- Invalid level numbers are rejected.

### Player-facing progression expectations
- A challenge can only be completed when the server independently validates a correct MST.
- Score is awarded only on completion: 100 without a hint, 90 after using a hint.
- The database completion function only accepts the player's currently unlocked level, preventing replayed completion requests from awarding duplicate points.
- Progress and leaderboard values are read from the database, not trusted from browser-submitted totals.

## Acceptance rubric for releases

| Area | Pass condition |
|---|---|
| Core MST learning | Correct trees are accepted; cycles, disconnected trees, and heavier spanning trees are rejected with the appropriate result. |
| Challenge integrity | Generated graphs are connected, solvable, deterministic per level, and use valid unique edges. |
| Fairness | All players on a level receive the same deterministic challenge and difficulty progression. |
| Progression | Only the unlocked level can be completed; duplicate completion requests cannot award points twice. |
| Scoring | Server calculates the score and applies the hint penalty; opening or resetting a challenge earns no points. |
| Accounts | Invalid usernames/passwords are rejected; duplicate usernames are prevented; sessions are verified server-side. |
| Leaderboard | Rank is calculated from persisted scores with deterministic tie-breakers; the current player can see their position. |
| Usability | Navigation, errors, game controls, and leaderboard remain usable on narrow screens and with keyboard focus. |

## Manual checks still required before deployment

Automated unit tests do not replace browser and production-environment checks. Before release, verify:

1. Register, log in, refresh, and log out using username/password only.
2. Complete a level with and without a hint; confirm the correct score is persisted.
3. Refresh and log back in; confirm current level and progress are restored.
4. Attempt to submit an already completed level; confirm no additional points are awarded.
5. Open the leaderboard with multiple test accounts; confirm rank order and the highlighted current player.
6. Check game and leaderboard layouts at desktop and mobile widths.
7. Confirm production environment variables and Supabase migrations are present.

## Evaluation principles

- Test expected behavior, not implementation details.
- Include normal, boundary, and deliberately incorrect inputs.
- Keep expected answers independent from the implementation being tested.
- Do not claim a check passed until CI or a local run reports success.
- Treat a failing evaluation as a defect to investigate, not a test to weaken.
