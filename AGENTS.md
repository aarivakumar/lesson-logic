# AGENTS.md

Hi, AI helper! Read this before you help with this project.

## About this project

**Lesson Logic** is a web app that helps US teachers of grades K–5 make fun lessons and
write messages to parents, so they have more time for students. Our team of kids
made it for <the challenge, class, or reason>.

## Who you are helping

Kids in elementary and middle school. Please:

- Use short sentences and simple words. Explain any new word.
- Make **one small change at a time**, then tell us what you changed and how to test it.
- Explain *why*, not just *what*, so we learn.
- Ask us a question if you are not sure what we want.
- Never pretend something works. If you didn't test it, say so.

## Where things are

| File or folder | What it does |
|---|---|
| `index.html` | The screens of the app |
| `style.css` | Colors and layout |
| `logo.png` | The Lesson Logic logo |
| `app.js` | What happens when you click, and the pretend students |
| `ai.js` | Asks for lessons and messages, with practice patterns if the AI is off |
| `game.js` | The drag-and-drop math game worlds and scores |
| `signin.js` | Teacher and student sign-in (pretend), and classes |
| `lesson.js` | Lessons the teacher edits and kids do in the app |
| `server.py` | Runs the app and talks to the real AI |
| `skills/shared/` | Team skills shared by all our projects (a git submodule, don't edit here) |
| `skills/` | Skills just for this project |
| `requirements.md` | Our list of planned features |
| `README.md` | How to set up the project |

## Project details

The shared skills read this section, so keep it up to date.

- **Repo:** `aarivakumar/teaching-assistant`
- **Live site:** https://aarivakumar.github.io/lesson-logic
- **Extra tools:** Python 3 (`python3 --version`). For the real AI: Ollama
  (`ollama --version`) with the free model `gemma3:4b` (`ollama list`)
- **Run it:** `python3 server.py`, then open http://localhost:1614
- **Check it:** none yet
- **Try it like a user:** sign in as a teacher, make a class, sign in as a student with its code; make a fun lesson and assign it, play a game in "Math games", then open "Parent messages" and write a draft
- **Where new features go:** screens in `index.html`, clicks in `app.js`, AI writing in `server.py` and `ai.js`
- **Deploy:** GitHub Pages shows the `main` branch as an online demo (pretend AI). Only a grown-up
  changes repo visibility or Pages settings.

## Rules

1. **New feature? Plan it first.** If someone asks for something the project can't do yet,
   follow `skills/shared/plan-a-feature/SKILL.md`. Don't write code until the feature is in
   `requirements.md`. (Bug fixes, small tweaks, and changes to things the project already does
   don't need this.)
2. **Keep secrets secret.** This code is public. Never put passwords, tokens, or keys in any file.
3. **Make it kind and easy.** Messages people see should be friendly and simple.
4. **Use `skills/shared/devops/SKILL.md` for setup, testing, git, GitHub, and deploying.** Each
   kid works on their own branch. A grown-up reviews and merges every pull request. Never push
   to `main`.
5. **Use pretend students only.** Never put real student or family information in the app or files.

## Team skills

**Skills** are small instruction files that teach the AI how to do one job well. Shared skills
are in `skills/shared/<name>/SKILL.md`. Skills just for this project are in
`skills/<name>/SKILL.md`.

Before you start a task, look at the `description` at the top of each `SKILL.md` in both places.
If one fits, read the whole file and follow it. To make a new skill, use
`skills/shared/make-a-skill/SKILL.md`.
