// Interactive lessons: the teacher checks and edits them, and kids do them in the app.
// Uses $ and assigned from app.js, and celebrate from game.js.

// ---------- The teacher's editor ----------
function field(label, value, className, big) {
  const wrap = document.createElement("label");
  const input = document.createElement(big ? "textarea" : "input");
  if (big) input.rows = 3;
  input.value = value;
  input.className = className;
  wrap.append(label, input);
  return wrap;
}

function renderEditor(lesson) {
  const editor = $("lesson-editor");
  editor.replaceChildren(
    field("Title", lesson.title, "e-title"),
    field("Story", lesson.story, "e-story", true),
    field("Teach it", lesson.learn, "e-learn", true),
  );
  lesson.questions.forEach((q, i) => {
    const box = document.createElement("fieldset");
    box.className = "e-question";
    const legend = document.createElement("legend");
    legend.textContent = `Question ${i + 1} (dot = right answer)`;
    box.append(legend, field("Question", q.question, "e-ask"));
    q.choices.forEach((choice, c) => {
      const row = document.createElement("div");
      row.className = "e-row";
      const dot = document.createElement("input");
      dot.type = "radio";
      dot.name = `right-${i}`;
      dot.checked = c === q.answer;
      dot.setAttribute("aria-label", `Answer ${c + 1} is right`);
      const text = document.createElement("input");
      text.value = choice;
      text.className = "e-choice";
      text.setAttribute("aria-label", `Answer ${c + 1}`);
      row.append(dot, text);
      box.append(row);
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove question";
    remove.addEventListener("click", () => box.remove());
    box.append(field("Why it's right", q.why, "e-why"), remove);
    editor.append(box);
  });
}

// Reads the editor back into a lesson. Returns null if something is missing.
function readEditor() {
  const editor = $("lesson-editor");
  const value = (root, name) => root.querySelector(`.${name}`).value.trim();
  const lesson = {
    title: value(editor, "e-title"),
    story: value(editor, "e-story"),
    learn: value(editor, "e-learn"),
    questions: [...editor.querySelectorAll(".e-question")].map((box) => ({
      question: value(box, "e-ask"),
      choices: [...box.querySelectorAll(".e-choice")].map((c) => c.value.trim()),
      answer: [...box.querySelectorAll('input[type="radio"]')].findIndex((d) => d.checked),
      why: value(box, "e-why"),
    })),
  };
  const good = (q) => q.question && q.answer >= 0 && q.choices.every(Boolean) &&
    new Set(q.choices).size === q.choices.length;
  return lesson.title && lesson.questions.length && lesson.questions.every(good) ? lesson : null;
}

function lessonEntry(name, subject, lesson) {
  return { name, subject, lesson, text: `${lesson.title}\n${lesson.questions.length} questions`, best: null };
}

// ---------- The kid's lesson player ----------
let run = null; // the lesson being done now

function button(text, onClick, className = "main-button") {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.className = className;
  b.addEventListener("click", onClick);
  return b;
}

function page(heading, words, ...extra) {
  const h = document.createElement("h3");
  h.textContent = heading;
  const p = document.createElement("p");
  p.className = "big-words";
  p.textContent = words;
  $("lesson-page").replaceChildren(h, p, ...extra);
}

function showProgress() {
  const total = run.entry.lesson.questions.length;
  const score = Math.round((run.done / total) * 100);
  $("lesson-score").textContent = `Score: ${score} ${"⭐".repeat(run.done)}`;
  $("lesson-bar").value = score;
  $("lesson-hero").style.left = `${score * 0.78}%`;
  $("lesson-scene").style.setProperty("--progress", `${score * 0.9}%`);
}

function startLesson(entry) {
  const lesson = entry.lesson;
  run = { entry, queue: [...lesson.questions], missed: new Set(), done: 0 };
  $("lesson-player").hidden = false;
  $("lesson-name").textContent = lesson.title;
  // Each time, the lesson happens in a surprise world.
  const keys = Object.keys(worlds);
  run.world = keys[Math.floor(Math.random() * keys.length)];
  $("lesson-scene").className = `scene ${run.world}`;
  $("lesson-hero").textContent = worlds[run.world].hero;
  $("lesson-goal").textContent = worlds[run.world].goal;
  showProgress();
  page("📖 The story", lesson.story,
    button("Next ➡", () => page("💡 Learn it", lesson.learn, button("Start questions 🚀", askNext))));
  $("lesson-player").scrollIntoView();
}

function askNext() {
  if (run.queue.length === 0) return finish();
  const q = run.queue[0];
  const answers = document.createElement("div");
  answers.className = "answers";
  const result = document.createElement("p");
  result.className = "hint";
  result.setAttribute("role", "status");
  const mixed = q.choices.map((text, i) => ({ text, right: i === q.answer }))
    .sort(() => Math.random() - 0.5);
  const world = worlds[run.world];
  let tapped = null; // an answer that was tapped
  const box = button(`⬇ ${world.drop}`, () => {
    if (tapped) tapped.answerIt();
    else result.textContent = "Drag an answer here, or tap an answer first.";
  }, "drop-box");
  for (const choice of mixed) {
    const pickIt = button(`${world.piece} ${choice.text}`, () => {}, "answer");
    pickIt.answerIt = () => {
      if (pickIt.disabled) return;
      for (const b of answers.children) b.disabled = true;
      box.disabled = true;
      pickIt.classList.remove("picked");
      run.queue.shift();
      if (choice.right) {
        run.done += 1;
        pickIt.classList.add("correct");
        result.textContent = `✅ ${world.cheer} ${q.why}`;
      } else {
        run.missed.add(q);
        run.queue.push(q); // it comes back later, so the kid can master it
        pickIt.classList.add("wrong");
        result.textContent = `Not yet. The answer is "${q.choices[q.answer]}". ${q.why} You'll get another try!`;
      }
      showProgress();
      $("lesson-page").append(button("Next ➡", askNext));
    };
    makeDraggable(pickIt, () => box, pickIt.answerIt, () => {
      for (const other of answers.children) other.classList.toggle("picked", other === pickIt);
      tapped = pickIt;
      result.textContent = "Now tap the box!";
    });
    pickIt.dataset.right = choice.right;
    answers.append(pickIt);
  }
  page("❓ Question", q.question, box, answers, result);
}

function finish() {
  const total = run.entry.lesson.questions.length;
  const firstTry = total - run.missed.size;
  run.entry.best = Math.max(run.entry.best ?? 0, firstTry);
  saveAndShow();
  page("🏆 You did it!", `You finished the lesson. Right on the first try: ${firstTry} of ${total}.`,
    button("Do it again 🔁", () => startLesson(run.entry)));
  celebrate();
}
