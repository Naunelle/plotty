# Story Shape

A browser app for planning and shaping stories. It is being rebuilt from a single-file prototype using React, TypeScript and [Vite+](https://viteplus.dev). What has moved so far is listed in [doc/plans/progress.md](doc/plans/progress.md).

## Commands

Needs Node 22.18+, 24.11+ or 26+. To install what is needed and start the app, run `./dev-server.sh`, then open the `/plotty/` address it prints.

The separate commands (run `npm install` first):

| Command                | What it does                                   |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Start the development server (open `/plotty/`) |
| `npm run check`        | Check formatting, lint rules and types         |
| `npm test`             | Run the unit tests once                        |
| `npm run test:browser` | Build the site and test it in a browser        |
| `npm run build`        | Type-check and build the site into `dist/`     |
| `npm run preview`      | Serve the built site locally                   |

A pre-commit hook runs `vp check --fix` on staged files.

## Publishing

Every push to `main` runs the checks, tests, build and browser tests, then publishes to GitHub Pages (`.github/workflows/ci.yml`). In the repository settings, Pages must have "GitHub Actions" as its source.

The bottom right corner of the page shows the version, such as `0.1.57`. The last number is the number of the workflow run, so it goes up by itself. A run that fails, or that a newer commit overtakes, uses up its number, so published versions can skip some. To raise the first two numbers, change `version` in `package.json`. Local builds show `0.1.0-dev`.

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
| `e2e`          | Browser tests                                  |
| `prototype`    | The original single-file app, never edited     |
