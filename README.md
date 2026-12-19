# Lesson Logic

An AI teaching assistant for US teachers of grades K–5. It will help them make tests and
draft messages for parents. Right now it is a practice version: you can try the test maker and parent
messages, a slideshow maker, and a smart grader.

## The AI (optional)

On a computer, click **Get the AI for this browser**. It downloads a small AI (about 1 GB) that
runs inside the web page. There is nothing to install and no key. The browser needs WebGPU
(a way for web pages to use the graphics chip). Phones and tablets get example drafts.
Photo grading is not ready yet.

## Set up

You need Git, GitHub CLI, Python 3, and Node.js 18 or newer.

```sh
gh repo clone <org>/<repo> -- --recurse-submodules   # once the GitHub repo exists
git submodule update --init                          # if skills/shared/ is empty
```

## Run it

```sh
python3 -m http.server 8001 --directory site
```

Then open http://localhost:8001.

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
