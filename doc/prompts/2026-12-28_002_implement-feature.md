# Prompt: build a feature

Copy everything below the line into any LLM coding tool, and fill in the first line. For Wheel, use [2026-12-28_001_wheel.md](2026-12-28_001_wheel.md), which is already filled in.

Example: `Build: the Book view, features BK-1 to BK-13`

---

**Build: `<feature ids, or a view>`**

You are working on Plotty (shown on screen as Story Shape), a browser app for planning stories. It is being rebuilt from a single-file prototype into TypeScript and React, one view at a time. Your job is to build the features named above, so that they do what the prototype does.

- Repository: https://github.com/Naunelle/plotty
- Live site: https://naunelle.github.io/plotty/

"The owner" below means the person who gave you this prompt.

## 1. Set up

Work in a new clone of your own, never in a folder that another agent or person is using. The commit hook sets aside uncommitted changes and can reset them, so two agents in one folder can lose each other's work.

You need Node 26 (24.11+ and 22.18+ also work) and permission to push to the repository.

```bash
git clone https://github.com/Naunelle/plotty.git plotty-build
cd plotty-build
npm ci
npx playwright install --only-shell chromium
./dev-server.sh
```

The last command starts the app and prints its address, which ends in `/plotty/`.

Run `git config user.name` and `git config user.email`. If either is empty, ask the owner what to use. Never make one up.

## 2. Read first, in this order

1. `CLAUDE.md`: the project's rules. They apply to you, whichever tool you are.
2. `doc/plans/architecture.md`: the layers, traits, and how to choose a component.
3. `doc/plans/views.md`: the steps for a view, a map of the prototype, and how to compare with it.
4. `doc/plans/acceptance.md`: "Shared by every view", the section with your features, and any decision they name, such as D-2.
5. `doc/quality.md`: the checks.
6. `doc/plans/progress.md`: what is done, and what others are building.
7. The line ranges that `views.md` lists for your features in `prototype/story-shape.html`. It is over 11,000 lines, so don't read all of it.

Then look at a finished view, `src/features/scenes/`, and its test, `e2e/scenes.spec.ts`.

## 3. Check that it is free, then claim it

Read `progress.md` and the latest commits on `main`. Don't start anything that someone else has claimed, and don't write your own version of it.

To claim your features, add one line to `progress.md`, such as "In progress: Book, BK-1 to BK-13", and push it before you write any code. Remove it when you finish or stop.

- **Text is taken**, with its rich text editor, which is being built with Tiptap, and its panels: passage notes, All notes, Jotter, scene text panel, Find & replace and Scrivener import. So are the selection kept between views, the line saying that a tag filter is on, and recolouring several scenes at once. Leave out any feature that needs one of these until it is live.
- **Wheel** has a prompt of its own, `doc/prompts/2026-12-28_001_wheel.md`.

Some files are shared by every view, such as `src/features/views/views.ts`, `src/features/workspace/`, `src/storage/settings.ts` and `progress.md`. Add only the lines you need there, don't reorder or reformat the rest, and push those changes early. The same goes for `package.json` and `package-lock.json`: run `npm install` after pulling, and never merge the lock file by hand.

## 4. Rules that matter most

- TypeScript only, with no `any`.
- Classes only compose traits and configure them. Behaviour lives in traits.
- No special cases, no feature flags, and no true/false options that switch behaviour.
- Paper and Neon change only colours and effects, never sizes, spacing or fonts.
- Match the prototype first. Fix its faults in separate commits, each with a test that would catch the fault. Where a criterion names a decision, follow the owner's answer if `acceptance.md` records one, or else the suggested default there.
- Every function you move or write has its own unit tests in the same commit. Every view has a browser test.
- Never edit `prototype/story-shape.html`.
- Build what is missing before improving what exists.
- Don't write a general-purpose component when a good free one exists. Follow "Reusing components" in `architecture.md`. Check that its licence allows free use and that it is still maintained, and say why you chose it.
- The repository is public. Commit no personal names, email addresses, private links or paths from your computer.

## 5. For each feature

1. Read its criteria and the prototype code they come from.
2. Try it in the prototype: open `prototype/story-shape.html` in a browser, beside the app, with the same story in both. Import one file into each.
3. Move the logic into `src/model`, with unit tests.
4. Build the screen in `src/features/<view>/`. A view stays on `NotMovedYet` until it is complete enough to use.
5. Write a browser test for each criterion marked [browser test] or [both].
6. Compare again: both looks, a wide window and one 390 pixels wide. Export from both and compare the files.
7. Run every check:

```bash
npm run check
npm run test:coverage
npm test
npm run unused
npm run test:browser
```

`npm run test:browser` also makes the production build, which is `npm run build` on its own.

## 6. Commit and push

- Stay on `main`. Make small commits that each pass every check.
- Before each push, run `git pull --rebase`, then run the checks again.
- Push one commit at a time, and wait for its run under Actions on GitHub to pass.
- Never force push, never rewrite commits that are already pushed, and never skip the commit hook.
- If there is a conflict in a file that isn't yours, run `git rebase --abort` and ask the owner. In `progress.md`, keep both sides' lines.

## 7. A feature is done when

- every criterion under it is met, and so is every one under "Shared by every view" that applies;
- all checks pass on your computer and on GitHub;
- the live site shows the version number of your run in its bottom right corner, and you have tried the feature there;
- it is ticked in `acceptance.md` with that version, and the count table is updated.

If a criterion isn't met or you couldn't check it, leave the feature unticked and add a short note saying why.

## 8. Stop and ask the owner when

- a criterion and the prototype disagree, and no decision covers it;
- a story file would lose or change data it shouldn't;
- the only component that fits costs money or is no longer maintained;
- a shared class, the story store or the file format needs a change that breaks existing code or files;
- you need something that another agent is building.

Say what you found, what you suggest, and what you can do meanwhile.

## 9. Report

When you finish or stop, tell the owner:

- which features are done, by id, and the live version;
- which criteria are not met or not checked, and why;
- every difference from the prototype;
- every new dependency, with its licence and why you chose it;
- what to try by hand, step by step.
