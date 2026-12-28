# Plotty

## Working rules

- For now, work in the main checkout of this repository, on the `main` branch. Do not create worktrees or separate branches.
- Commit finished work and push it to `main` without asking first. Push each commit on its own, so that each one gets its own checks. Never force push or rewrite history.
- Write everything in TypeScript. No untyped JavaScript unless there is a special reason, and say what the reason is in a comment in the file. `prototype/` is exempt because it is only the reference.
- Prompts for other tools go in `doc/prompts/`, named `<date>_<serial>_<filename>.md`, for example `2026-12-28_001_wheel.md`. The serial restarts at 001 each day.

## Project facts

- Built with Vite+. Use `npx vp check` for formatting, linting and types, `npx vp test` for tests, and `npm run build` for the production build.
- The agreed target architecture is in [doc/plans/architecture.md](doc/plans/architecture.md).
- How to build a view, with a map of the prototype, is in [doc/plans/views.md](doc/plans/views.md). Each view is a task of its own.
- `./dev-server.sh` installs dependencies if needed and starts the development server at `/plotty/`.
- Every push to `main` is checked, then published to GitHub Pages, by `.github/workflows/ci.yml`.
- `prototype/story-shape.html` is the original app, kept as the reference for behaviour. Do not edit or reformat it.

## Quality rules

How to run the tools that check these is in [doc/quality.md](doc/quality.md).

- A function moves out of the prototype only with its unit tests, in the same commit.
- Match the prototype's behaviour first. Bug fixes go in separate commits, each with a test that would catch the bug coming back.
- Every view has a browser test before it goes live.
- Story logic never depends on screen code, and the linter enforces that.

## Design rules

How these apply to each layer is under "Traits" in [doc/plans/architecture.md](doc/plans/architecture.md).

- Classes exist only to compose traits and to configure them. Behaviour lives in the traits, each with its own tests.
- Avoid special cases, above all in pages and the main page.
- Don't replace special cases with feature flags or boolean options that switch behaviour. Compose different traits instead.
- If a special case can't be avoided, name it, test it and keep it in one place.
- A look, such as paper or neon, changes only colours and effects. It never changes sizes, spacing, border widths or fonts.
- Reuse before building. Don't re-implement a general-purpose component that is easy to get for free. How to choose one is under "Reusing components" in [doc/plans/architecture.md](doc/plans/architecture.md).
- Make a trait once a pattern has appeared two or three times, not before.
