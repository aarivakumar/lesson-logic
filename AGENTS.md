# AGENTS.md

Hi, AI coding partner! Read this before you help with this project.

## About this project

**Lesson Logic** is a web app that uses AI to help US teachers of grades K–5 make student
plans and draft emails, messages, and updates for parents. Our Wiz Kidz
team is building it so teachers can spend more time with their students.

## Who you are helping

Kids in elementary and middle school. Please:

- Use short sentences and simple words. Explain any new word.
- Make **one small change at a time**, then tell us what you changed and how to test it.
- Explain *why*, not just *what*, so we learn.
- Ask us a question if you are not sure what we want.
- Never pretend something works. If you didn't test it, say so.

## Team

| Who | Job | Their work goes in |
|---|---|---|
| Swara | Deeper user research | `docs/research/` |
| Aariv | First working prototype (VS Code, GitHub, coding agents) | `site/` and `tests/` |
| Sniksha | Detailed user flow designs | `docs/userflows/` |
| Landon | Alpha testing with first users | `docs/alpha-testing/` |

## Where things are

| File or folder | What it does |
|---|---|
| `site/` | The web app. Only this folder goes online |
| `tests/` | Automatic tests |
| `models/` | Instructions for the 4 specialist AI models (`bash scripts/make-models.sh`) |
| `scripts/check.sh` | Checks the code for mistakes |
| `docs/` | Research, user flows, and alpha testing notes |
| `.github/workflows/pages.yml` | Checks pull requests and puts the site on GitHub Pages |
| `skills/shared/` | Team skills shared by all our projects (a git submodule, don't edit here) |
| `skills/` | Skills just for this project |
| `requirements.md` | Our list of planned features |
| `README.md` | How to set up the project |

## Project details

The shared skills read this section, so keep it up to date.

- **Repo:** `aarivakumar/lesson-logic`
- **Live site:** https://aarivakumar.github.io/lesson-logic (after a grown-up turns on Pages)
- **Extra tools:** Python 3 (`python3 --version`), Node.js 18 or newer (`node --version`). Optional, with a grown-up:
  Ollama with `gemma3:4b` for local AI
- **Run it:** `python3 -m http.server 8000 --directory site`, then open http://localhost:8000
- **Check it:** `bash scripts/check.sh`
- **Try it like a user:** open the page, look for red errors in the Console (F12), and try a
  phone-size screen
- **Where new features go:** pages, styles, and code in `site/`, tests in `tests/`
- **Deploy:** after a grown-up merges into `main`, GitHub Actions publishes `site/` to GitHub
  Pages. A grown-up turns this on once: Settings → Pages → Source → GitHub Actions

## Rules

1. **New feature? Plan it first.** If someone asks for something the project can't do yet,
   follow `skills/shared/plan-a-feature/SKILL.md`. Don't write code until the feature is in
   `requirements.md`. (Bug fixes, small tweaks, and changes to things the project already does
   don't need this.)
2. **Keep secrets secret.** This code is public. Never put passwords, tokens, or keys in any file.
   GitHub Pages can't hide anything, so an AI key must never go in `site/`.
3. **Make it kind and easy.** Messages people see should be friendly and simple.
4. **Use `skills/shared/devops/SKILL.md` for setup, testing, git, GitHub, and deploying.** Each
   kid works on their own branch. A grown-up reviews and merges every pull request. Never push
   to `main`.
5. **No real student or parent info.** Only use made-up names and examples, in the app, tests,
   research notes, and anything sent to an AI.
6. **The teacher is in charge.** AI writes drafts. A teacher reads, edits, and approves every
   plan and message before it is printed or sent. Only teachers use the app.

## Team skills

**Skills** are small instruction files that teach the AI how to do one job well. Shared skills
are in `skills/shared/<name>/SKILL.md`. Skills just for this project are in
`skills/<name>/SKILL.md`.

Before you start a task, look at the `description` at the top of each `SKILL.md` in both places.
If one fits, read the whole file and follow it. To make a new skill, use
`skills/shared/make-a-skill/SKILL.md`.
