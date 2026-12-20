# Requirements

**Project name:** Lesson Logic (the team voted: 3 votes for Lesson Logic, 0 for The Homework Hackers).

## Project overview

- **Who:** Teachers in the US who teach grades K–5 in public or private schools.
- **What they need:** Less extra work, so they have more time for their students.
- **Why:** In our interviews, teachers said writing to parents takes up to 2 hours, and making
  lessons takes up to 4 hours a day. That takes time away from students who need more help. Today there is
  not enough smart automation for these jobs.
- **Our idea:** A web app with an AI teaching assistant that makes student plans
  and drafts emails, messages, and updates for parents.
- **Where it lives:** a web app hosted on GitHub Pages (see "Platform" below).

## Platform

- **Lesson Logic is a web app.** Teachers open it in a web browser. They do not install anything.
- **It is hosted on GitHub Pages.** Only the `site/` folder goes online. After a grown-up merges
  into `main`, GitHub Actions publishes it.
- **No login** and **no server of our own** for the first version. GitHub Pages only shows
  files, so the app is all pages, styles, and code that run in the browser.
- **No secrets in the code.** GitHub Pages can't hide anything, so an AI key must never go in
  `site/`.
- **Teacher's data stays on their own computer** in the browser where possible, with made-up
  names while we build and test.
- **Computer first, phone too.** Teachers mostly use a computer, so we design for that screen
  first. It must also work on a phone, with the same features and nothing cut off.

## Project work

| ID | Work | Owner | Status | Done when (draft) |
|---|---|---|---|---|
| P1 | AI coding partner (`AGENTS.md`) | Team | Done | The file describes the project, team, and rules |
| P2 | Requirements list (`requirements.md`) | Team | Building | Every feature has a filled-in entry |
| P3 | Development environment and GitHub Pages | Team | Building | The app runs on our computers and has a live link |
| P4 | Deeper user research | Swara | Planned | Notes on teacher interviews are in `docs/research/` |
| P5 | Detailed user flow designs | Sniksha | Planned | Each feature below has a full flow in `docs/userflows/` |
| P6 | First working prototype | Aariv | Building | A teacher can try both features with made-up data |
| P7 | Alpha testing with first users | Landon | Planned | Tester feedback is in `docs/alpha-testing/` |

Suggested order: P4 and P5, then P6, then P7.

## Schedule

| Date | What | Who |
|---|---|---|
| Dec 3 | Name, logo, and project finalized | Team |
| Dec 4 | Prototype finished | Aariv |
| Dec 7 | Alpha tested for bugs | Landon and others |
| Dec 8 | User flow finished; start editing the prototype | Sniksha, Aariv |
| Dec 9 | Improve the base design | Team |
| Dec 10 | Add more details | Team |
| Dec 11 | Make sure the base has no bugs | Team |
| Dec 15 | **Deadline for the app:** final app finished and fully tested | Team |
| Dec 14–22 | Create and edit the submission package | Team |
| Dec 23 | Submit the submission package | Team |

Note: the dates for Dec 4 to Dec 11 came from the team plan. Check them against what really
happened, and update this table.

## Order of features

The team agreed on this order:

1. Personalized student worksheets (see "Student plans")
2. Parent communications, to everyone or to one parent (see "Parent messages")
3. Smart grading (see "Smart grader")
4. Slideshow maker (see "Slideshow maker")

Two rules from the team:

- **Teachers only.** Lesson Logic is only for teachers. There is no student side.
- **No login.** See "Teacher interviews" for why.

## Teacher interviews

We talked with 10 teachers. We use code names, not real names, because this repo is public.
Teacher A–I finished the interview. Teacher J was only partly done. Teacher K is marked
"done", but the answers are blank. Ask them again.

| Code name | Grade | Time to make lessons | Time to write to parents | What they'd do with saved time |
|---|---|---|---|---|
| Teacher A | K | 4 hours a day | 30+ min a day | Students, family |
| Teacher B | K | 2 hours a day | 30+ min | Students, family |
| Teacher C | 1 | 1–2 hours (all students) | 1–2 hours (one parent at a time) | Students, home chores |
| Teacher D | 1 | 45 min | 1–2 hours | Small groups with students |
| Teacher E | 2 | 20–30 min per lesson | 2+ hours | Family, getting organized, fun units |
| Teacher F | 3 | 2–3 hours | 1 hour | Students, family, reading |
| Teacher G | 4 | 20–30 min | 5–10 min | More time with students |
| Teacher H | 5 | 3–4 hours a week | 30 min | Students, family |
| Teacher I | Library | 1–2 hours | 30 min (parents and teachers) | Organizing, reading |
| Teacher J | 3 | not asked yet | not asked yet | not asked yet |
| Teacher K | not written down | not written down | not written down | not written down |

**What we learned:**

- **Every teacher** said both problems are real: making student plans and writing to parents
  both take too much time.
- Most teachers want the saved time for **their students** and **their families**.
- Times are very different, from 20 minutes to 4 hours a day. Some teachers gave times per day,
  some per week, and some per lesson. Next time, ask "per day or per week?"
- Teachers want to write to **all parents at once** and to **one parent at a time**.
- **No login.** Teachers and judges worry about data privacy (keeping people's information safe)
  when an app asks them to log in. In an earlier contest, a judge would not try an app because
  it had a login. So our app will work without one.
- **Teachers only.** Lesson Logic is only for teachers.

**Ideas teachers gave us for later** (not planned yet, use `plan-a-feature` first):

- **Smart grading:** AI helps grade student work. Every teacher interview listed it as a
  solution. It is now planned below as "Smart grader".
- **Slideshow maker:** AI makes slides with directions to show on the class screen
  (Teacher G). It is now planned below as "Slideshow maker".
- **Bigger ideas from the research notes** (not planned yet):
  - *Grading and feedback:* rubric scoring, mixing up questions and answers, and step-by-step hints.
  - *Student practice:* diagrams, audio or video, and flashcards or review guides made from finished work.
  - *Different levels:* tag questions by skill or difficulty, then make easier or harder work.
  - *School tools:* connect to Google Classroom, Canvas, or Microsoft Teams; save templates;
    share links; one dashboard to see progress.
  - *Privacy:* clear rules to protect student data (COPPA and FERPA) and clear controls about
    where AI is used.

## Apps to learn from

We found apps with good UI (how the screens look and work). We can use them to take
inspiration (get ideas) for our UI and features.

| App | What it does | Ideas we could borrow |
|---|---|---|
| [OneTap](https://www.onetapcheckin.com) | Takes attendance with a quick check-in | Big, simple buttons; finishing a job in very few clicks |
| [Kahoot](https://kahoot.com) | Quiz games for the class | Bright, fun screens; easy steps to make something new |
| [ClassDojo](https://www.classdojo.com) | Teachers and parents send messages | Writing to all parents or one parent; friendly look |
| [Quizlet](https://quizlet.com) | Flashcards and study games | Clean cards; setting up classes and seeing progress |
| [MagicSchool](https://www.magicschool.ai) | AI tools for teachers, like lesson plans and emails | Picking a tool from a list, then filling in a short form |
| [Eduaide.ai](https://eduaide.ai) | AI helper that makes lessons and worksheets | Changing and improving an AI draft |
| [Brisk Teaching](https://www.briskteaching.com) | AI helper that works inside the Chrome web browser | Making text easier or harder to read; giving feedback |

- **Get ideas, don't copy.** We make our own design, words, pictures, and name. We don't copy
  their logos, art, or text.
- **These are ideas, not planned features.** To add a new one, use `plan-a-feature` first.
- **Still no login.** Some of these apps ask people to sign up. Ours will not.

## Interview questions

We asked each teacher these questions. Use the same ones next time so answers match:

1. How much time does it take to create a lesson plan? (Ask: per day, per week, or per lesson?)
2. How much time does it take to draft emails and updates to parents?
3. Are there other jobs you have to prepare that take time? (Teacher G said: slideshows.)
4. What other things could you do if this app gave you time back?
5. How could this app mainly help you?

## Examples from teachers

Teachers shared examples of what they make today. We use them to see what our app should
produce. Use code names and made-up student info only. This repo is public.

| Example | From | Subject |
|---|---|---|
| Lesson template | Teacher A (K) | Math |
| Lesson template | Teacher B (K) | Math |
| Lesson template | Teacher J (3) | ELA (reading and language) |
| Lesson template | Teacher F (3) | Writing |
| Parent email template | Teacher G (4) | Parent email |

**The pictures are missing.** In the Google Doc, these examples were gray boxes. They did not
copy into the PDF. To add them: save each picture in `docs/research/examples/`, then link it
here. Before you save a picture, remove any real student or parent names.

**Earlier prototype:** https://aarivakumar.github.io/lesson-logic (the first version of Lesson
Logic, built before this repo). Look at it for ideas on screens and words, but do not copy code
from it without checking it follows `AGENTS.md`.

## Questions to answer

- What is a "student plan": a lesson plan, a learning plan for one student, or both? (P4)
- ~~How does a student get an assigned plan?~~ Answered: the app is only for teachers. The
  teacher prints the worksheet and hands it out.
- ~~How long do parent emails and plans really take?~~ Answered: from 5 minutes to over 2 hours.
  See "Teacher interviews".
- Where will the AI run? The app is a web app on GitHub Pages, which can't keep an AI key
  secret. Choices: (a) the first prototype uses made-up example drafts, (b) a small AI that runs
  inside the teacher's browser, or (c) later, a small server. Which first? (P6, ask a grown-up)
- The team likes AI that runs on the teacher's own computer ("local" models), because it keeps
  student info private. A big model is hard to run in a web page, and scanning worksheets needs
  a model that can read pictures. Can a browser model do it, or do we start with example
  drafts? (P6, ask a grown-up)
- How does a teacher get a lesson plan to "follow the school district curriculum"? Do they paste
  the standards in, or do we use a fixed list? (P4, ask Swara)
- Should smart grading use the scanner on a teacher's computer, or phone photos? (P4, P5)
- What school privacy rules (like FERPA and COPPA) apply before using real data? (ask a grown-up)

## Local AI models
The app can use AI that runs on the teacher's own computer, through a free program called
Ollama. No key and no login. Without it, the app makes example drafts. Still to ask a grown-up:
is this the way we want the published site to work?

Each tool has its own specialist model (`lessonlogic-test`, `-parent`, `-slides`, `-grader`):
gemma3 with instructions and an example for that job. They are not newly trained.

## Student plans
- **Status:** Building (prototype with example drafts, no real AI yet)
- **Asked by:** the team, 2026-12-03
- **Who it's for:** US teachers of grades K–5.
- **Problem or need:** Making student plans takes a lot of time.
- **Why they have it:** There is not enough smart automation for this job today. All 9 teachers
  we fully interviewed said this takes too much time. Some said up to 4 hours a day.
- **Our idea:** The teacher types bullet points about what the lesson should cover. AI drafts a
  clean, worksheet-style plan that follows the school district curriculum. The teacher checks
  and changes it, and prints it to hand out.
  The app is only a teacher's tool: students do not use it. The team calls this "Lesson Plan Creator."
- **Other ideas we talked about:** none yet
- **Team notes:** The app is a web app on GitHub Pages. The team wants the AI to keep student
  info private, ideally running on the teacher's computer. See "Platform" and "Questions to answer".
- **User flow:** (draft, Sniksha to finish)
  1. The teacher picks a student or group (made-up names for now).
  2. The teacher says the grade, subject, and goal, as a short bullet list.
  3. The app drafts a clean test with name, date, and score spaces.
  4. The teacher edits it, or asks for a new draft.
  5. The teacher approves it, then prints it.
- **Done when:** (draft, team to agree)
  - [ ] When I enter a grade, subject, and goal, a draft plan shows up.
  - [ ] I can change the draft before printing it.
  - [ ] I can print the plan as a clean worksheet.

## Parent messages
- **Status:** Building (prototype with example drafts, no real AI yet)
- **Asked by:** the team, 2026-12-03
- **Who it's for:** US teachers of grades K–5.
- **Problem or need:** Writing emails, messages, and updates for parents takes a lot of time.
  Teachers need to write to all parents at once and to one parent at a time.
- **Why they have it:** There is not enough smart automation for this job today. All 9 teachers
  we fully interviewed said this takes too much time. Most said 30 minutes to 2 hours.
- **Our idea:** The teacher types bullet points about what to tell the parent. AI drafts a clean
  email with a subject line, and the teacher checks it before sending. The team calls this
  "Parent Email Maker." It should work for one parent or for all parents.
- **Other ideas we talked about:** none yet
- **Team notes:** The app is a web app on GitHub Pages. The team wants the AI to keep info
  private, ideally running on the teacher's computer. Teacher G's template email shows the style teachers use today.
- **User flow:** (draft, Sniksha to finish)
  1. The teacher picks email, message, or update.
  2. The teacher types a few short notes.
  3. The AI drafts it in a kind tone, with a subject line.
  4. The teacher edits it, or asks for a new draft.
  5. The teacher approves it and copies it to send.
- **Done when:** (draft, team to agree)
  - [ ] When I type notes and click Draft, a message shows up.
  - [ ] I can change the message before using it.
  - [ ] I can copy the finished message.
  - [ ] The draft has a subject line.

## Smart grader
- **Status:** Building (first version)
- **Asked by:** the team, 2026-12-03
- **Who it's for:** US teachers of grades K–5.
- **Problem or need:** Grading finished worksheets takes time away from students.
- **Why they have it:** Every teacher interview listed smart grading as a solution teachers want.
  Most teachers have not shared how long grading takes. Ask this next time.
- **Our idea:** The teacher adds a photo of a finished worksheet. The app reads it, figures out
  the correct answers, grades it, and shows the score and where it gave points. No answer key is
  needed. The teacher checks the grades, then prints.
- **Other ideas we talked about:** rubric scoring and hints (see "Ideas teachers gave us for later").
- **Team notes:** Reading scanned writing needs a model that can read pictures. Only made-up
  student work in the app and tests, never real work.
- **User flow:** (draft, Sniksha to finish)
  1. The teacher uploads a photo of one finished worksheet.
  2. The app reads the questions and answers on it.
  3. The app grades it and shows the score and which answers got points.
  4. The teacher checks the grades and fixes any mistakes.
  5. The teacher prints the graded worksheet.
- **Done when:** (draft, team to agree)
  - [ ] When I add a made-up worksheet, I see a score.
  - [ ] I can see which answers got points.
  - [ ] I can change a grade before printing.

## Slideshow maker
- **Status:** Building (first version)
- **Asked by:** the team, 2026-12-03 (idea from Teacher G)
- **Who it's for:** US teachers of grades K–5.
- **Problem or need:** Teachers make slideshows to show directions on the class screen. That
  takes time.
- **Why they have it:** Teacher G told us this in an interview. We have only one teacher saying
  it so far. Ask others.
- **Our idea:** The teacher types bullet points about what the slideshow is about. The app makes
  the slides inside Lesson Logic. The teacher edits, approves, shows, or prints them.
  (Changed from Canva, because Canva needs a login and our app has none.)
- **Other ideas we talked about:** none yet
- **Team notes:** Making slides in Canva may need a Canva account. That could conflict with "no
  login." Ask a grown-up.
- **User flow:** (draft, Sniksha to finish)
  1. The teacher types bullet points for the slideshow.
  2. The app makes the slides.
  3. The teacher opens the slideshow and edits it.
- **Done when:** (draft, team to agree)
  - [ ] When I type bullet points, I get a slideshow.
  - [ ] I can open it and change it.

## Home page
- **Status:** Done
- **Asked by:** the team, 2026-12-17
- **Who it's for:** US teachers of grades K–5.
- **Problem or need:** The app opened straight into one tool, so a new teacher did not see everything it can do.
- **Why they have it:** The team asked for a fun home page. No teacher has told us this yet. Ask in alpha testing.
- **Our idea:** A home page with Logi, our own 3D robot helper (graduation cap, logo colors), drawn with the
  free three.js library (kept in `site/vendor/`). Logi's head and eyes follow the mouse. Logi also blinks, breathes, and writes on paper that slides off the desk.
  While the app makes a test, message, slideshow, or grade, a small window shows Logi at a desk,
  (for slideshows, at a computer), then saying "Done!" (no confetti).
- **Other ideas we talked about:** Reachy Mini's 3D model: not picked, because we want our own
  character and its design files have a non-commercial license.
- **User flow:**
  1. The teacher opens the app and sees Logi and four tool cards.
  2. They point at a card, and Logi shows what that tool does.
  3. They click the card and the tool opens.
  4. They click "Home" to come back.
- **Done when:**
  - [x] When I open the app, I see the home page.
  - [x] When I point at a card, Logi reacts.
  - [x] When I click a card, that tool opens.

## Picture and multiple choice tests
- **Status:** Building
- **Asked by:** the team, 2026-12-17
- **Who it's for:** US teachers of grades K–5.
- **Problem or need:** Tests with only words can't check things like telling time or reading a graph.
- **Why they have it:** The test maker could not draw pictures, so a clock question gave away its answer.
- **Our idea:** Code draws the pictures (clocks, counting, place value blocks, fraction bars, bar graphs,
  shapes, number lines, block diagrams) and knows the right answers. Teachers can pick multiple choice.
  Pictures are chosen automatically. They are drawn by code (no emoji), including block
  diagrams made only from facts we checked (the AI's own facts made confusing questions).
- **Other ideas we talked about:** AI-made pictures: not picked, because they are slow and can be wrong.
- **User flow:**
  1. The teacher types a goal and picks a question type.
  2. The test shows up with pictures.
  3. The teacher checks it, approves it, and prints it.
- **Done when:**
  - [ ] "Telling time" makes a test with clocks and correct answers.
  - [ ] I can get multiple choice questions.
  - [ ] The printed test shows the pictures.

## AI in the browser
- **Status:** Building
- **Asked by:** Aariv, 2026-12-18 (a grown-up OK'd adding the WebLLM library)
- **Who it's for:** US teachers of grades K–5 who use the online app.
- **Problem or need:** The online app cannot use AI without extra setup on the computer.
- **Why they have it:** Ollama must be installed, and it blocks our online link until a setting is changed with an admin password.
- **Our idea:** A button downloads a small AI (Qwen2.5 1.5B, about 1 GB) that runs inside the web page, using the free WebLLM library in `site/vendor/`. No key. What the teacher types stays on their computer. Start with Test maker only.
- **Other ideas we talked about:** Change the Ollama setting (needs a password on every computer). An online AI service (needs a secret key and a server).
- **User flow:**
  1. The teacher opens the online app and clicks "Get the AI".
  2. They see the download progress.
  3. They make a test, check it, and approve it.
  4. If the computer cannot run it, they see a kind message and get example drafts.
- **Done when:**
  - [ ] On the online link, "Get the AI" finishes downloading.
  - [ ] Test maker makes a test about the goal I typed.
  - [ ] On a computer without WebGPU, the app says so and still makes example drafts.
- **Change (2026-12-18, Aariv):** Remove Ollama. All AI runs in the browser, like the Pyinsect
  Benchmark. It writes tests, parent messages, and slides. Phones and tablets do not get the
  download button. Photo grading is off until we find an AI that reads pictures. This replaces
  the Ollama and specialist model plans above.

## Open in Canva
- **Status:** Building
- **Asked by:** Aariv, Dec 19
- **Who it's for:** K–5 teachers who made slides in Lesson Logic.
- **Problem or need:** They want to polish their slides in Canva before class.
- **Why they have it:** Canva has many more pictures and design tools than our app.
- **Our idea:** An "Open in Canva" button saves the slides as a PDF and links to Canva. The teacher uploads the PDF there. No key and no login in our app.
- **Other ideas we talked about:** A direct link to Canva (needs a secret key and a server). Canva's editor inside our app (we know of no way to do this for our site).
- **User flow:**
  1. The teacher makes slides and clicks "Approve".
  2. They click "Open in Canva".
  3. The print box opens. They choose "Save as PDF".
  4. They click the Canva link, which opens in a new tab.
  5. They upload the PDF in Canva and edit it.
- **Done when:**
  - [ ] The button only works after "Approve".
  - [ ] The saved PDF has all the slides.
  - [ ] Canva opens, and the uploaded PDF shows all the slides.

**Local AI change (2026-12-19, Aariv):** Tried Qwen2.5 3B, but it took too long to load. Keep Qwen2.5 1.5B.

**No Approve button (2026-12-19, Aariv):** Print, copy, slideshow, and Open in Canva work right away. The teacher can still change the words first. This replaces the "approve" steps written above. A grown-up should check this, because AGENTS.md rule 6 says a teacher approves first.\n\n**Typed grading (2026-12-19, Aariv):** The picture-reading AI crashed on our computer. For now the teacher types the answers from the worksheet, and code gives the score.\n

**Photo grading on this computer (2026-12-19, Aariv):** When the app runs on localhost and Ollama has `lessonlogic-grader`, it reads the photo. The photo stays on the computer. The online site uses typed answers. A grown-up should check this, because Ollama was removed on 2026-12-18.

**Photo grading on the online site (2026-12-19, Aariv):** The online site can use Ollama on the same computer, after a grown-up allows `https://aarivakumar.github.io` in the Ollama settings (`OLLAMA_ORIGINS`). Other computers use typed answers.

**Filled-in PDF grading (2026-12-19, Aariv):** Smart grader reads PDF tests with typed answers and drawn circles, using Mozilla's free `pdf.js` in `site/vendor/`. A grown-up should OK the new library.
