// Tabs, student plans (worksheets), parent messages, and printing.
const SHEET_KEY = "lessonLogicWorksheet";
const TABS = ["home", "plans", "parents", "slides", "grader"];
const formData = (form) => Object.fromEntries(new FormData(form));

// Makes an element. Text is always added as plain text, never as code.
function make(tag, props = {}, ...children) {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
}
// A piece of text the teacher can click and change.
function editable(tag, value, className = "") {
  const element = make(tag, { textContent: value, className });
  element.setAttribute("contenteditable", "plaintext-only");
  return element;
}
function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// --- Tabs ---
let activeTab = "home";
for (const name of TABS) {
  $(`tab-${name}`).addEventListener("click", () => {
    activeTab = name;
    for (const other of TABS) {
      $(other).hidden = other !== name;
      $(`tab-${other}`).setAttribute("aria-pressed", String(other === name));
    }
  });
}

// --- Test maker ---
let planRequest;
let planVersion = 0;
let planEdited = false;
let worksheet; // the draft on screen

function drawWorksheet() {
  const w = worksheet;
  const blank = (label) => make("span", { className: "blank" }, label);
  const questions = make("ol", { className: "questions" },
    ...w.questions.map(({ q, picture, choices }) => make("li", { className: /=\s*$/.test(q) ? "math" : "" },
      editable("span", q, "q"),
      picture ? drawPicture(picture) : "",
      choices
        ? make("ol", { className: "choices", type: "A" }, ...choices.map((choice) => editable("li", choice)))
        : make("span", { className: "answer-line" }))));
  if (w.questions.every(({ q, picture }) => picture ? picture.kind !== "diagram" : /=\s*$/.test(q))) questions.classList.add("grid");

  $("sheet").replaceChildren(
    make("div", { className: "sheet-top" }, blank("Name:"), blank("Date:"),
      make("span", { className: "score-box" }, `Score:      / ${w.questions.length}`)),
    editable("h3", w.title, "sheet-title"),
    make("p", { className: "sheet-meta" }, `${w.subject} · Grade ${w.grade} · 1 point each`),
    make("p", { className: "sheet-meta" }, "Skill: ", editable("span", w.goal, "goal")),
    ...(w.standards ? [make("p", { className: "sheet-meta" }, `Standards: ${w.standards}`)] : []),
    make("p", { className: "sheet-directions" }, make("strong", {}, "Directions: "), editable("span", w.directions, "directions")),
    ...(w.wordBank.length
      ? [make("p", { className: "word-bank" }, make("strong", {}, "Word bank: "), editable("span", w.wordBank.join("   •   "), "words"))]
      : []),
    questions
  );
  $("key").replaceChildren(...w.questions.map(({ answer }) => editable("li", answer)));
}

// Copies the teacher's changes from the page back into the draft.
function readWorksheet() {
  const sheet = $("sheet");
  const read = (selector) => sheet.querySelector(selector)?.textContent.trim() ?? "";
  worksheet.title = read(".sheet-title");
  worksheet.goal = read(".goal");
  worksheet.directions = read(".directions");
  worksheet.wordBank = read(".words").split("•").map((s) => s.trim()).filter(Boolean);
  const answers = [...$("key").children].map((li) => li.textContent.trim());
  worksheet.questions = [...sheet.querySelectorAll(".q")].map((q, i) => {
    const choices = [...q.parentElement.querySelectorAll(".choices li")].map((li) => li.textContent.trim());
    return { ...worksheet.questions[i], q: q.textContent.trim(), answer: answers[i] ?? "", ...(choices.length ? { choices } : {}) };
  });
}

async function showPlan(button) {
  if (planEdited && !confirm("Replace your changes with a new draft?")) return;
  const r = planRequest;
  $("plan-result").hidden = true;
  // Pictures and plain number facts don't need the AI: code makes them instantly and knows every answer.
  const kind = pictureKind(r);
  const facts = !kind && /math/i.test(r.subject) && !r.notes.trim() && !r.standards.trim() && mathProblems(r.goal).length > 0;
  const instant = Boolean(kind) || facts;
  if (instant) {
    $("plan-status").textContent = "Ready. Code made these instantly and worked out the answers.";
    logiWork("Writing your test…");
    setTimeout(logiDone, 4500); // the test is already on screen; this is just Logi finishing up
  }
  worksheet = instant ? (kind ? pictureTest(r, kind, planVersion) : addChoices(draftPlan(r, planVersion), r.style, planVersion)) : await makeDraft({
    button,
    status: $("plan-status"),
    prompt: `Write a printable test for US grade ${r.grade} students.
Subject: ${r.subject}
Goal: ${r.goal}
Must cover: ${toList(r.notes).join("; ") || "the goal"}
${r.standards ? `District standards: ${r.standards}` : ""}
Every question must be about this goal: ${r.goal}. Do not write about any other topic.
Use short, simple words. Write 16 different test questions answered on paper.
Never mention a picture or diagram in a question, and never use emoji.
Each question must have exactly one clear, short answer. Each question must ask about a different fact.
${r.style === "write" ? 'Use an empty "wrong" list for every question.' : 'For every question, give the right "answer", and 2 "wrong" answers that are not true.'}
${/math/i.test(r.subject) ? 'For math facts write the question like "3 + 4 =".' : ""} Give the correct short answer for each question.
Add a word bank only if it helps. This is draft number ${planVersion + 1}.`,
    shape: object({ title: str, directions: str, wordBank: list(str), questions: { ...list(object({ q: str, answer: str, wrong: list(str) })), minItems: 16, maxItems: 16 } }),
    clean: (raw) => toWorksheet(raw, r),
    example: () => draftPlan(r, planVersion),
  });
  planEdited = false;
  drawWorksheet();
  save(SHEET_KEY, worksheet);
  $("plan-result").hidden = false;
}

$("plan-form").addEventListener("submit", (event) => {
  event.preventDefault();
  planRequest = formData(event.target);
  planVersion = 0;
  showPlan(event.submitter);
});
$("plan-again").addEventListener("click", (event) => {
  planVersion += 1;
  showPlan(event.target);
});
for (const id of ["sheet", "key"]) {
  $(id).addEventListener("input", () => {
    planEdited = true;
    readWorksheet(); // keep the teacher's changes
    save(SHEET_KEY, worksheet);
  });
}
$("plan-print").addEventListener("click", () => window.print());

// --- Parent messages ---
let parentRequest;
let parentVersion = 0;
let parentEdited = false;

async function showMessage(button) {
  if (parentEdited && !confirm("Replace your changes with a new draft?")) return;
  const r = parentRequest;
  $("parent-copied").textContent = "";
  $("parent-result").hidden = true;
  const draft = await makeDraft({
    button,
    status: $("parent-status"),
    prompt: `Write a short, kind ${r.kind} from a teacher to ${r.child ? `the family of ${r.child}` : "all families in the class"}.
Teacher's name: ${r.teacher || "Your teacher"}
Only use these facts, and do not invent dates, times, or details: ${toList(r.notes).join("; ")}
Give a subject line and the message. This is draft number ${parentVersion + 1}.`,
    shape: object({ subject: str, body: str }),
    clean: (raw) => {
      if (!raw.subject || !raw.body) throw new Error("Empty message.");
      return raw;
    },
    example: () => draftMessage(r, parentVersion),
  });
  $("parent-subject").value = draft.subject;
  $("parent-body").value = draft.body;
  parentEdited = false;
  $("parent-result").hidden = false;
}

$("parent-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = formData(event.target);
  parentRequest = { ...data, child: data.audience };
  parentVersion = 0;
  showMessage(event.submitter);
});
$("parent-again").addEventListener("click", (event) => {
  parentVersion += 1;
  showMessage(event.target);
});
for (const id of ["parent-subject", "parent-body"]) {
  $(id).addEventListener("input", () => {
    parentEdited = true;
    $("parent-copied").textContent = "";
  });
}
$("parent-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(`Subject: ${$("parent-subject").value}\n\n${$("parent-body").value}`);
    $("parent-copied").textContent = "Copied! Paste it into your email.";
  } catch {
    $("parent-copied").textContent = "Could not copy. Select the text and copy it yourself.";
  }
});

// --- Printing: only the thing on the open tab goes on paper ---
window.addEventListener("beforeprint", () => {
  const ready = {
    plans: () => !$("plan-result").hidden && [$("sheet")],
    slides: () => !$("slides-result").hidden && slides.map((slide, i) => renderSlide(slide, i)),
    grader: () => !$("grade-result").hidden && [$("graded")],
  }[activeTab]?.();
  const copies = (ready || []).map((element) => {
    const copy = element.cloneNode(true);
    copy.removeAttribute("id");
    for (const part of copy.querySelectorAll("[contenteditable]")) part.removeAttribute("contenteditable");
    for (const part of copy.querySelectorAll("button")) part.remove();
    return copy;
  });
  $("print-area").replaceChildren(...(copies.length ? copies : ["Make something first, then print."]));
});

findModels();
