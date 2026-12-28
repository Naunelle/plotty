# Plotty

## Working rules

- For now, work in the main checkout of this repository, on the `main` branch. Do not create worktrees or separate branches.
- Commit finished work and push it to `main` without asking first. Never force push or rewrite history.

## Project facts

- Built with Vite+. Use `npx vp check` for formatting, linting and types, `npx vp test` for tests, and `npm run build` for the production build.
- `./dev-server.sh` installs dependencies if needed and starts the development server at `/plotty/`.
- Every push to `main` is checked and published to GitHub Pages by `.github/workflows/deploy.yml`.
- `prototype/story-shape.html` is the original app, kept as the reference for behaviour. Do not edit or reformat it.
