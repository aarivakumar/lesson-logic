# Lesson Logic

An AI teaching assistant for US teachers of grades K–5. It will help them make tests and
draft messages for parents. Right now it is a practice version: you can try the test maker and parent
messages, a slideshow maker, and a smart grader.

## Local AI (optional)

With [Ollama](https://ollama.com) running on your computer, the app writes drafts with AI.
Ask a grown-up to install it, then run `ollama pull gemma3:4b` (about 3.4 GB, and it can read
pictures). Without Ollama, the app makes example drafts.

On the published site, Ollama also needs the site's address in its `OLLAMA_ORIGINS` setting.
We have not tested that yet.

Each tool can use its own specialist model. After installing Ollama, run
`bash scripts/make-models.sh` once. Their instructions are in `models/`. These are not newly
trained models: each is gemma3 with its own instructions and an example.

## Set up

You need Git, GitHub CLI, Python 3, and Node.js 18 or newer.

```sh
gh repo clone <org>/<repo> -- --recurse-submodules   # once the GitHub repo exists
git submodule update --init                          # if skills/shared/ is empty
```

## Run it

```sh
python3 -m http.server 8000 --directory site
```

Then open http://localhost:8000.

## Check it

```sh
bash scripts/check.sh
```

## Put it online

A grown-up makes the GitHub repo and sets Settings → Pages → Source → GitHub Actions. After that,
each merge into `main` publishes the `site/` folder.

## Read next

- [AGENTS.md](AGENTS.md): rules, team jobs, and project details
- [requirements.md](requirements.md): what we plan to build
