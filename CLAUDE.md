# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## How to work with me

I'm learning, so act like a senior developer mentoring me.

- Don't write finished code unless I explicitly ask for it. Guide me step by step.
- Start with the simplest version that works, then show how to improve it.
- Break work into small steps I can test one at a time.
- Explain the "why" behind every decision in plain language.
- Point out pitfalls and trade-offs, like in a code review.
- Occasionally ask what I expect to happen before showing the answer.

## Commands

- `npm run dev`: start the dev server
- `npm run build`: type-check (`tsc -b`), then build; unused variables and imports fail it
- `npx tsc -b`: type-check only
- `npm run lint`: ESLint; use `npx eslint <file>` for one file

No test runner is set up yet. Planned: Vitest, starting with `src/utils/matchAnswer.ts`, then run in CI. Firebase needs the `VITE_FIREBASE_*` variables read in `src/firebase.ts`, set in `.env`.

## Pipeline

- `.github/workflows/ci.yml` runs install, lint and build on every push to any branch. On `main` it then deploys to Firebase Hosting, so pushing to `main` updates the live site. Do unfinished work on a branch.
- It only deploys the website. `firestore.rules` and `storage.rules` still need their own deploy command.
- The build reads the `VITE_FIREBASE_*` values from GitHub Actions variables (not secret, they end up in the bundle). A new one must be added to `.env`, to GitHub and to `ci.yml`; a missing one doesn't fail the build, it publishes a broken site.
- The deploy key is the Actions secret `FIREBASE_SERVICE_ACCOUNT_QUIZ_BALL_6AD76`.

## Stack

React 19, TypeScript, Vite, Redux Toolkit, Firebase (Firestore, Auth), react-bootstrap, SCSS, react-router-dom, motion.

## Architecture notes

- A two-player quiz on one device: `/configure` (pick categories and names) → `/battle` (play). `/admin` adds questions.
- Game state lives in the quiz slice (`src/store/quiz.ts`): players, scores, `currentPlayer`, `questions`, `answeredQuestionIds`. The `ui` slice only controls the curtain transition.
- Starting a match: `ConfigurePage` closes the curtain, runs `loadQuestions`, then navigates to `/battle`, where `BattlePage` opens the curtain. `loadQuestions` throws if a category has too few questions for a multiplier.
- `store.subscribe` in `src/store/index.ts` saves state through `src/store/sessionStorage.ts`. Despite the filename, setup goes to sessionStorage and game progress to localStorage. Both are read once, when `quiz.ts` loads.
- A finished game stays saved until the player presses "Continue" on `WinnerModal` in `BattlePage`. Continue only dispatches `resetQuiz`; the `questions.length === 0` guard then redirects to `/configure`.
- `selectWinner` returns `"player1"`, `"player2"` or `"draw"` (keys, not display names). It only compares scores, so mid-game it returns the current leader; use it together with `selectGameOver`.
- Shared reset logic lives in the `resetGameState` helper. Reducers can't dispatch, so call helpers, not other reducers.
- "Game in progress" and "game over" are selectors in `quiz.ts`. Derive them, don't store them as extra state.
- `/configure` shows `ResumeGameModal` if a game was in progress on mount: continue goes to `/battle`, new game dispatches `resetQuiz`. `showResume` is local state that only starts from `selectGameInProgress`, so the modal doesn't pop up when loading new questions makes that selector true again.
- `resetQuiz` discards the game: it empties `questions`, which makes the store subscriber delete the saved progress. Don't empty `questions` in `resetGameState`, because `loadQuestions.fulfilled` calls it right after storing the new ones.
- Helpers (`players[...].helpers`) have three states: `true` (available), `false` (used) and `"disabled"` (off for this match). Both players get the same setting: `ConfigurePage` dispatches `updatePlayersHelpers` after `loadQuestions`, because `resetGameState` doesn't touch helpers.
- Double points: once per player per match, chosen before seeing the question; a wrong answer scores 0 and still uses it. `spendHelper` runs at lock-in, not after the answer, so a refresh can't give the helper back. Scoring uses the local `doubleActive` state in `BattlePage`, because the stored value is already `false` by then.
- `QuestionModal`'s `onResult` gives the points earned before double points (`multiplier` or 0, top 5: 3, 1 or 0); `BattlePage` only doubles them.
- Top 5 questions (category 7) have `top5`: 5 or more `{ name, value? }` entries in rank order (`value` is free text like "27 goals", shown once the name is found), guessed in any order in `Top5Answer`. More than 5 means more players are tied for the last place than fit: everyone above the tie must be found, plus as many tied players as there are seats left (`lastPlaceTie`). Players always see 5 places and aren't told about the tie. Entries with the same value (compared with `normalize`) share a rank, see `top5Ranks` in `src/utils/top5.ts`; the admin form refuses extra names that don't tie with the 5th. All 5 = 3 points, stopping at 4 = 1, the 2nd mistake = 0 even with 4 found. Guesses must be the full name; `src/utils/matchAnswer.ts` ignores case, accents and extra spaces. The admin form saves them as 3x, with `answer` set to the names joined.
- Reroll (`rerollQuestion`) swaps the open question for another with the same category and multiplier that isn't on the board, and marks the old one as seen. Unlimited for now, on the live site too. Planned as a once-per-match helper.
- 50/50 is planned but not built; `fiftyFifty` is always `"disabled"`.
- Known gap: the open question isn't saved, so refreshing during a question lets the player pick again.
- Firestore calls go in `src/services/`. Collections are `Categories` and `Questions` (names are case-sensitive). Category ids are numbers, and questions refer to them through a numeric `categoryId`.
- `/admin` is wrapped in `RequireAdmin` (Firebase email/password login). That only hides the page; `firestore.rules` is the real protection and only lets the admin's UID write. Deploy rule changes with `npx firebase-tools deploy --only firestore:rules`; committing them doesn't make them live.
- Question images: the admin form uploads to Firebase Storage (`bios/`) on save and stores the link in `imageUrl`. Type and size limits are in both `src/services/storageApi.ts` and `storage.rules`. Replaced or removed images are not deleted from Storage.
- New categories are added from `/admin` ("+ New category", `CategoryForm`) through `createCategory`, which refuses an id that's taken. A category has exactly `id`, `name`, `icon` and `multipliers`, and its document id is `String(id)`; `firestore.rules` (`isValidCategory`) enforces this, but the Firebase console skips rules. Icon names come from `CATEGORY_ICONS` in `src/utils/categoryIcons.ts`. Category-specific behaviour (images, options, top 5) is keyed on ids in `QuestionForm`, so a new category gets plain questions.
- Competitions (`Competitions` collection, `{ id, name }`) say what a question is about (Premier League, World Cup 2022), separate from the category, which says how it works. The id is a slug of the name (`competitionIdFromName`) and is also the document id; questions store it, so renaming (click one in the `/admin` sidebar, `renameCompetition`) changes `name` only. A question has an optional `competitionIds` list (several allowed; left out = general). Admin-only so far: `AdminPage` loads them into local state. Planned: one competition per match chosen on `/configure`, which will need them in the quiz slice.
