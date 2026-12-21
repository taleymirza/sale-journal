# 📓 Customer Transaction Journal

A mini React sample app for store owners, service providers and freelancers to record **purchases** made on account and **payments** received from customers, and see who owes what.

It is also a **hands-on demo of Spec-Driven Development (SDD) with a Test-Driven Development (TDD) loop**, driven by an AI coding agent. The workflow rules live in [`AGENTS.md`](./AGENTS.md), and every feature has a written spec next to its code.

This repo has been shown in a few talk demos and is now public so you can try the workflow yourself.

## What this demo is about

The rule the agent has to follow in this repo is: **Spec First → Test Second → Code Third.**

1. **Spec first.** Add or update a numbered Acceptance Criterion (`AC-X.Y`) in the feature's `*.spec.md`.
2. **Test second.** Write a matching guardrail test (`G-X.Y`) and confirm it **fails** (red).
3. **Code third.** Write the minimal code to make it pass (green), then refactor.

Every Acceptance Criterion maps 1-to-1 to a named test, so the specs are the source of truth and the tests are the executable contract. See [`AGENTS.md`](./AGENTS.md) for the full rules.

## What the app does

- **Main Journal:** summary cards (total balance, payments received, total purchases, active customers), search, type and category filters, and a feed of all transactions.
- **Customer Journal:** one customer's purchases, payments and running balance.
- **Plain-English terms:** *Purchase* (increases balance due), *Payment* (decreases it), *Balance* = Total Purchases − Total Payments (`due`, `settled` or `overpaid`).
- Data is stored in your browser's `localStorage`, so there is no backend. Use **Reset Demo Data** in the header to restore the seed data.

Specs live in the feature folders:

```text
src/features/
├── core/overview.spec.md                    # domain model, terminology, invariants
├── main-journal/main-journal.spec.md        # Main Journal ACs
└── customer-journal/customer-journal.spec.md
```

## Run the project

Requires Node.js 20.19+ (or 22.12+).

```bash
git clone https://github.com/taleymirza/sale-journal.git
cd sale-journal
npm install      # or: yarn
npm run dev      # or: yarn dev
```

Then open the local URL that Vite prints (usually `http://localhost:5173`).

## Try it out: add a feature with SDD + TDD

> **Any coding agent works.** I use the Antigravity CLI in the steps below, but you can use Claude Code, Codex, Cursor, GitHub Copilot or any other agent that can read your repo and run commands. The prompt points the agent at [`AGENTS.md`](./AGENTS.md), so it doesn't depend on a specific tool. If your agent doesn't pick up `AGENTS.md` automatically, the prompt in step 3 tells it to read the file explicitly.

### 1. Install the Antigravity CLI (or use your own agent)

macOS / Linux:

```bash
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

Windows install commands are in the [official install docs](https://antigravity.google/docs/cli/install). The CLI is started with `agy` and asks you to sign in with a Google account on first run.

### 2. Start the agent in the project folder

If you're using a different agent, open the `sale-journal` folder with it instead and skip to step 3.

```bash
cd sale-journal
agy
```

### 3. Paste this prompt

```text
Follow this repo's Spec-Driven Development workflow exactly as defined in AGENTS.md: Spec First → Test Second → Code Third.
Update the relevant *.spec.md with a new numbered Acceptance Criterion before writing any tests, then add the corresponding guardrail test(s) and confirm they fail, then implement the minimal code to make them pass.

Feature: Add a date range filter to the Main Journal. Store owners should be able to pick a "From" and/or "To" date alongside the existing search/type/category filters so the transaction feed only shows entries within that inclusive date range.
```

### 4. What to look for

- The agent edits `src/features/main-journal/main-journal.spec.md` **first**, adding a new numbered Acceptance Criterion.
- It then adds a matching guardrail test in `MainJournal.test.tsx` and shows it **failing**.
- Only then does it change `MainJournal.tsx` (and any helpers) until the tests pass.
- Finish with `npm test`, `npm run lint` and `npm run build`, all of which should pass.

You can swap in any feature idea of your own (for example sorting, an edit-transaction action or CSV export) and watch whether the agent keeps to the order.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · Lucide icons · Vitest + Testing Library · Oxlint

| Script | What it does |
| :--- | :--- |
| `npm run dev` | Start the dev server |
| `npm test` | Run the full test suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Lint with Oxlint |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |

## Share your results and say hi

If you try this demo, I'd love to see how it went. Share a screenshot or a short clip and tag me on social media so I can see it.

**Find me:** [LinkedIn](https://www.linkedin.com/in/taleyamirza) · [YouTube](https://www.youtube.com/@taleyaMirza) · [Instagram](https://www.instagram.com/taleyamirza) · [TikTok](https://www.tiktok.com/@taleyamirza) · [Bluesky](https://bsky.app/profile/mirzaani.com) · [Mastodon](https://mastodon.social/@taleyamirza) · [GitHub](https://github.com/taleymirza)

**Enjoying this?** Fuel the next demo:

<a href="https://www.buymeacoffee.com/taleyamirza" target="_blank"><img src="https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20coffee&emoji=&slug=taleyamirza&button_colour=FFDD00&font_colour=000000&font_family=Cookie&outline_colour=000000&coffee_colour=ffffff" alt="Buy me a coffee" height="50"></a>

Found a bug or have an idea? Please open an [issue](https://github.com/taleymirza/journal/issues).
