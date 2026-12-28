# Story Shape

A browser app for planning and shaping stories. It is being rebuilt from a single-file prototype using React, TypeScript and [Vite+](https://viteplus.dev). So far this is only the project skeleton.

## Commands

Needs Node 22.18+, 24.11+ or 26+. To install what is needed and start the app, run `./dev-server.sh`, then open the `/plotty/` address it prints.

The separate commands (run `npm install` first):

| Command           | What it does                                   |
| ----------------- | ---------------------------------------------- |
| `npm run dev`     | Start the development server (open `/plotty/`) |
| `npm run check`   | Check formatting, lint rules and types         |
| `npm test`        | Run the unit tests once                        |
| `npm run build`   | Type-check and build the site into `dist/`     |
| `npm run preview` | Serve the built site locally                   |

A pre-commit hook runs `vp check --fix` on staged files.

## Publishing

Every push to `main` runs the checks, tests and build, then publishes to GitHub Pages (`.github/workflows/deploy.yml`). In the repository settings, Pages must have "GitHub Actions" as its source.

## Folders

The target design is described in [doc/plans/architecture.md](doc/plans/architecture.md).

| Folder         | What it is for                                 |
| -------------- | ---------------------------------------------- |
| `src/model`    | Types and story logic, with no React           |
| `src/storage`  | Markdown save format, autosave and preferences |
| `src/features` | One folder per view                            |
| `src/editor`   | Rich text editing                              |
| `src/ui`       | Shared components                              |
| `src/theme`    | Paper and neon looks                           |
| `e2e`          | Browser tests (not set up yet)                 |
| `prototype`    | The original single-file app, never edited     |
