# Lesson Logic 🎓

A web app for US teachers of grades K–5. It helps make fun lessons and write messages to
parents, so teachers have more time for students.

**The AI runs on your own computer.** It's free, needs no key, and your words stay on your
computer.

## What it can do

- Interactive AI lessons that kids do in the app, with drag and drop
- Math games in three worlds: space, dinosaur jungle and castle
- Classes with a class code, and teacher or student sign-in (pretend, no passwords)
- Emails, text messages and weekly updates for parents

## Online demo

The [online demo](https://aarivakumar.github.io/lesson-logic) (GitHub Pages) shows the app with a **pretend AI**. For the real AI, run it on
your own computer.

## Set up (first time)

Ask a grown-up to help with installing.

1. Install **Git**, **Python 3** and **Ollama** (a free program that runs AI, from
   https://ollama.com).
2. Download the free AI model. It's big (about 3.4 GB), so it takes a while:

       ollama pull gemma3:4b

3. Get the project:

       git clone --recurse-submodules https://github.com/aarivakumar/teaching-assistant.git
       cd teaching-assistant

## Run it

    python3 server.py

Then open http://localhost:1614. Keep the terminal window open while you use the app.

The terminal should say `Real AI: ON (gemma3:4b)`.

## If something goes wrong

| What you see | What to do |
|---|---|
| `Real AI: OFF` | Open Ollama (or run `ollama serve`), check `ollama list` shows `gemma3:4b`, then start the app again. The app still works with practice patterns. |
| "I can't reach the app's server" | Run `python3 server.py` and open http://localhost:1614. Don't open `index.html` by itself. |
| "Address already in use" | The app is already running. Just open the page. |
| Waiting a long time | The AI can take a few minutes on some computers. If it gives an error, try again. |

## Please remember

- Use **pretend students only**. The sign-in is not secure.
- Classes and scores are saved in one browser on one computer.
- The AI **makes mistakes**. A teacher must check every lesson and message.
