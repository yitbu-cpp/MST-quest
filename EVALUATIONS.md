# MST Quest evaluation plan

The project uses evaluation-driven development: each important game rule has explicit checks, and changes must pass the automated quality gate.

## Automated checks currently included

Run locally with:

```bash
npm install
npm test
npm run lint
npm run build
```

The MST evaluation suite checks:
- Minimum spanning-tree weight calculation.
- A correct MST and equal-weight alternative MSTs.
- Too few selected edges.
- Cycle detection.
- Disconnected selections.
- Valid but non-minimum spanning trees.
- Disconnected source graphs.
- Input immutability and useful errors for unknown edge IDs.

## Quality gate

GitHub Actions runs the MST tests, ESLint, and a production build on pushes and pull requests to `main`. A change should not be considered ready until all checks pass.

## Next evaluation layers

As features are implemented, add tests before treating them as complete:

1. **Player identity:** invalid usernames, case-insensitive duplicates, session restoration, anonymous sign-in failures, and database/RLS rejection.
2. **Challenge interaction:** edge selection/deselection, reset, hints, submission, and completed-state locking.
3. **Difficulty fairness:** generated graphs at the same level must satisfy the same published difficulty constraints; compare graph metrics, not just vertex count.
4. **Progression and scoring:** no points for opening a challenge, correct score for completion, hint penalties, and no duplicate completion rewards.
5. **Accessibility and responsive UI:** keyboard-operable graph edges, visible focus, readable contrast, narrow-screen layout, and clear error messages.

## Evaluation principles

- Test expected behavior, not implementation details.
- Include normal cases, boundary cases, and deliberately incorrect inputs.
- Keep the expected answer independent from the function being tested.
- Do not claim a check passed until CI or a local run reports success.
