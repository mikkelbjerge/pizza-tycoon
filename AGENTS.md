# AI development instructions

## Source of truth

Read GAME.md (approved scope), ARCHITECTURE.md (technical constraints) and BACKLOG.md (task sequence). Follow these documents; ask the Product Owner if they conflict or a material decision is missing. Do not silently expand scope. The intended player is a seven-year-old; the Product Owner approves changes.

## Working method

1. Work on one approved backlog task at a time. Define scope and acceptance criteria before implementation; obtain approval before starting a new task.
2. Inspect relevant existing files first. Prefer small edits over rewrites. Introduce modules only when needed.
3. Use simple, readable JavaScript ES modules, Babylon.js built-ins and the approved stack. Keep gameplay rules testable independently of rendering. Use configuration for content and tuning.
4. Maintain iPad Safari, landscape and touch compatibility. Support desktop testing. Reuse models and mechanics; use placeholders until gameplay is validated.
5. Add or update relevant automated tests. Run tests and the build; explicitly report any unverified manual/iPad checks.
6. Review changed files for regressions and scope drift. Update only affected documentation and backlog status. Commit after review/approval; do not push or deploy without authorisation.
7. Report concise changes, test results, assumptions, issues and next task. Stop at the agreed checkpoint.

## Token discipline

- Avoid repeated full-project reviews, verbose explanations, speculative features, unnecessary frameworks and abstractions.
- Read only the files needed for the task after the project specifications.
- Do not paste complete files into chat unless requested; edit repository files directly.
- Resolve small implementation details using the simplest consistent approach; ask before significant design, stack or scope changes.
- Preserve approved decisions in the project documents, not in lengthy conversation summaries.

## Task prompt template

- Objective: one backlog task.
- Requirements: expected behaviour.
- Acceptance criteria: observable results and tests.
- Scope: exclusions, if needed.
