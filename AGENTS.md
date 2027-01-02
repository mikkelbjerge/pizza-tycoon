# AI development instructions

## Source of truth

Read GAME.md (approved scope), ARCHITECTURE.md (technical constraints) and BACKLOG.md (task sequence). Follow these documents; ask the Product Owner if they conflict or a material decision is missing. Do not silently expand scope. The intended player is a seven-year-old; the Product Owner approves changes.

## Working method

1. Milestones 1–7 and the approved shop, neighbourhood, lighting, character, vehicle and interface visual polish milestones are approved for autonomous implementation. Work through the backlog in order and refine acceptance criteria as needed. Ask only for significant scope changes or genuine blockers. Obtain approval for new milestones beyond this scope.
2. Inspect relevant existing files first. Prefer small edits over rewrites. Introduce modules only when needed.
3. Use simple, readable JavaScript ES modules, Babylon.js built-ins and the approved stack. Keep gameplay rules testable independently of rendering. Use configuration for content and tuning.
4. Maintain iPad Safari, landscape and touch compatibility. Support desktop testing. Reuse models and mechanics; use original low-poly art and avoid unnecessary assets.
5. Add or update relevant automated tests. Run tests and the build; explicitly report any unverified manual/iPad checks.
6. Review changed files for regressions and scope drift. Update only affected documentation and backlog status. Commit and push approved milestone changes after review. Keep deployment settings and repository visibility unchanged unless authorised.
7. Report concise changes, test results, assumptions, issues and next task. Version 1.0 is the stable baseline on release/1.0.0. Version 1.1 living-neighbourhood scope is approved. Stop at the 1.1 iPad playtest checkpoint; obtain approval before further features or release. Preserve existing saved progress.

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

