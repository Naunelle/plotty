# Quality

The rules are in [CLAUDE.md](../CLAUDE.md). This page says which tools check them and how to run each one.

| What                                   | Command                 |
| -------------------------------------- | ----------------------- |
| Formatting, linting and types together | `npm run check`         |
| Tests                                  | `npm test`              |
| Coverage                               | `npm run test:coverage` |
| Unused files, exports and packages     | `npm run unused`        |
| Production build                       | `npm run build`         |
| Browser tests, on a fresh build        | `npm run test:browser`  |

All of these run on GitHub for every push to `main` and every pull request, in [.github/workflows/ci.yml](../.github/workflows/ci.yml). The site is published only from `main`, and only after they pass. Every commit that passes is published in turn, unless a newer one already is.

## Tests

- **Unit tests** sit beside the file they test, as `name.test.ts`. Each one states the expected result in full.
- **Prototype comparison** ([src/testing/prototype.test.ts](../src/testing/prototype.test.ts)) runs the prototype's own script next to the new code, with the same input, and expects the same answer. It is an addition to unit tests, not a replacement for them.
- **Browser tests** ([e2e](../e2e)) use the built site in Chromium. `prototype.spec.ts` does the same steps in the prototype and here, and compares the files they export. The first time, run `npx playwright install --only-shell chromium`.

## Coverage

At least 90% of statements, branches, functions and lines in `src/model`, and the same in `src/storage` and `src/state`. The hooks in `src/state` are covered by the browser tests instead. The prototype comparison is left out of this measurement, so it can't hide a function without its own tests. Reach the limit with more tests, not by leaving files out.

## Unused code

[Knip](https://knip.dev) reports files, exports and packages that nothing uses. Tests count as use, so logic that is moved and tested before its screen exists is not reported.

## Updates and security

- **Dependabot** ([.github/dependabot.yml](../.github/dependabot.yml)) proposes updates once a week as pull requests. They get the same checks as any other change and are merged by hand. Vite+ and everything that must match its bundled Vitest are updated together.
- **CodeQL** ([.github/workflows/codeql.yml](../.github/workflows/codeql.yml)) looks for security problems in the code and the workflows, on every push to `main` and once a week. It skips `prototype/`.

## Linting

The rules are in [vite.config.ts](../vite.config.ts). Warnings fail the check.

- **Types:** no `any`, no unsafe use of untyped values, no ignored promises.
- **Layers:** `src/model` imports nothing from storage, state, screens or React. `src/storage` imports only the model. `src/state` imports no screens. Import cycles are errors.
- **React:** the rules of hooks, including complete dependency lists.
- **Accessibility:** labels, keyboard access and correct roles.

A rule is switched off only for a single line, with the reason in a comment.
