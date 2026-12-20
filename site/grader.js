// Smart grader: add a photo of a finished worksheet and it gets graded. The teacher has the final say.
// Reading a photo uses a free AI on this computer (Ollama), so the photo never leaves it.
// Without that AI (on most computers), the teacher types the answers instead.
let graded = []; // { q, written, answer, point, state }
let gradedName = "";

function mark(item) {
  item.state = markItem(item);
  item.point = item.state === "right";
}

function drawGrade() {
  const score = graded.filter((item) => item.point).length;
  const rows = graded.map((item, i) => {
    const box = make("input", { type: "checkbox", checked: item.point });
    box.toggleAttribute("checked", item.point); // so ticks show on paper
    box.addEventListener("change", () => {
      item.point = box.checked;
      item.state = box.checked ? "right" : "wrong";
      drawGrade();
    });
    // Fixing a typed answer, or the right answer, marks the question again.
    const fixable = (field, label) => {
      const cell = editable("td", item[field]);
      cell.ariaLabel = `${label}, question ${i + 1}`;
      cell.addEventListener("blur", () => {
        const value = cell.textContent.trim();
        if (value === item[field]) return;
        item[field] = value;
        mark(item);
        // Wait a moment, so a click that caused the blur still lands.
        setTimeout(drawGrade, 150);
      });
      return cell;
    };
    const word = item.point ? "✓ 1 point" : item.state === "check" ? "? Check this" : "✗ 0 points";
    return make("tr", { className: item.point ? "right" : item.state },
      make("td", {}, String(i + 1)),
      make("td", {}, item.q),
      fixable("written", "Written answer"),
      fixable("answer", "Correct answer"),
      make("td", {}, make("label", { className: "point" }, box, word)));
  });
  $("graded").replaceChildren(
    make("h3", { className: "score" }, `${gradedName || "Score"}: ${score} out of ${graded.length} (${Math.round((score / graded.length) * 100)}%)`),
    make("table", {},
      make("tr", {}, ...["#", "Question", "Written", "Correct answer", "Points"].map((h) => make("th", {}, h))),
      ...rows)
  );
}

const OLLAMA = "http://localhost:11434/api/";
const GRADER_MODEL = "lessonlogic-grader";
// The pages that may use the AI on this computer: our own copy, and our online site.
const mayUseAI = ["localhost", "127.0.0.1", "aarivakumar.github.io"].includes(location.hostname);

async function canReadPhotos() {
  if (!mayUseAI) return false;
  try {
    const { models } = await (await fetch(`${OLLAMA}tags`)).json();
    return models.some((model) => model.name.split(":")[0] === GRADER_MODEL);
  } catch {
    return false; // Ollama is not running
  }
}

async function askGrader(prompt, shape, images) {
  const reply = await fetch(`${OLLAMA}chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: GRADER_MODEL, stream: false, format: shape, keep_alive: "30m",
      options: { temperature: 0 }, messages: [{ role: "user", content: prompt, images }] }),
  });
  if (!reply.ok) throw new Error(`The grading AI said ${reply.status}.`);
  return JSON.parse((await reply.json()).message.content);
}

async function gradePhoto(file) {
  const url = await new Promise((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(reader.result);
    reader.onerror = fail;
    reader.readAsDataURL(file);
  });
  const raw = await askGrader(
    "This is a photo of a finished worksheet. For each question, copy the printed question, then copy exactly what was written as the answer. Do not correct mistakes. Use an empty string if there is no answer. Also copy the name, or use an empty string.",
    object({ name: str, items: list(object({ question: str, written: str })) }),
    [url.split(",")[1]]
  );
  const items = toGradeItems(raw, load(SHEET_KEY, null));

  // Ask for the other correct answers without showing what was written, so it can't copy it.
  const unknown = items.filter((item) => !item.answer);
  if (unknown.length) {
    try {
      const reply = await askGrader(
        `Give the correct short answer to each of these ${unknown.length} school questions, in order:\n${unknown.map((item, i) => `${i + 1}. ${item.q}`).join("\n")}`,
        object({ answers: list(str) })
      );
      unknown.forEach((item, i) => { item.answer = String(reply.answers[i] ?? "").trim(); });
    } catch (error) {
      console.warn(error); // The teacher can type the missing answers in the table.
    }
  }
  items.forEach(mark);
  gradedName = String(raw.name ?? "").trim();
  graded = items;
}

// Gets the words and the marks out of every page of a PDF. It all stays in this browser.
async function pdfPages(file) {
  const pdfjs = await import("./vendor/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "vendor/pdf.worker.min.mjs";
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    // Words on the same height make one line.
    const rows = new Map();
    for (const { str: word, transform: [, , , , x, y] } of (await page.getTextContent()).items) {
      const key = Math.round(y);
      rows.set(key, [...(rows.get(key) ?? []), { word, x }]);
    }
    const lines = [...rows].map(([y, words]) => {
      words.sort((a, b) => a.x - b.x);
      return { y, x: words[0].x, text: words.map((w) => w.word).join("").replace(/\s+/g, " ").trim() };
    }).filter((line) => line.text);
    const marks = (await page.getAnnotations())
      .filter((a) => a.subtype === "FreeText" || a.subtype === "Ink")
      .map((a) => ({ type: a.subtype, rect: a.rect, text: a.contentsObj?.str ?? "" }));
    pages.push({ height: page.view[3], lines, marks });
  }
  return pages;
}

async function gradePdf(file) {
  const sheet = readFilledTest(await pdfPages(file));
  if (!sheet.items.some((item) => item.written)) throw new Error("No typed answers or circles.");
  const items = toGradeItems(sheet, load(SHEET_KEY, null));
  // Answers we don't know yet come from the AI on this computer, if there is one.
  const unknown = items.map((item, i) => ({ item, choices: sheet.items[i].choices })).filter(({ item }) => !item.answer);
  if (unknown.length && (await canReadPhotos())) {
    $("grade-status").textContent = "⏳ Finding the correct answers… This can take a minute.";
    try {
      const reply = await askGrader(
        `Give the correct short answer to each of these ${unknown.length} school questions, in order. If a question has choices, copy the one correct choice exactly.\n${unknown.map(({ item, choices }, i) => `${i + 1}. ${item.q}${choices.length ? ` Choices: ${choices.join(" | ")}` : ""}`).join("\n")}`,
        object({ answers: list(str) })
      );
      unknown.forEach(({ item }, i) => { item.answer = String(reply.answers[i] ?? "").trim(); });
    } catch (error) {
      console.warn(error); // The teacher can type the missing answers in the table.
    }
  }
  items.forEach(mark);
  gradedName = sheet.name;
  graded = items;
}

function showGrade(status) {
  drawGrade();
  $("grade-result").hidden = false;
  $("grade-status").textContent = status;
  $("grade-result").scrollIntoView({ behavior: "smooth", block: "nearest" });
  logiDone("Done! Please check the score.");
}

// When the AI can read photos, there is nothing to type, so the typing boxes go away.
// We only look for the AI when the grader is opened, so other pages never ask the browser for permission.
$("tab-grader").addEventListener("click", () => canReadPhotos().then((yes) => { $("grade-form").hidden = yes; }));

// The box grows like a magnifying glass when a file is dragged over it.
for (const type of ["dragenter", "dragover"]) {
  $("drop").addEventListener(type, (event) => {
    event.preventDefault(); // without this, the browser opens the file instead
    $("drop").classList.add("over");
  });
}
$("drop").addEventListener("dragleave", (event) => {
  if (!$("drop").contains(event.relatedTarget)) $("drop").classList.remove("over");
});
$("drop").addEventListener("drop", (event) => {
  event.preventDefault();
  $("drop").classList.remove("over");
  const file = event.dataTransfer.files[0];
  if (!file) return;
  if (file.type !== "application/pdf" && !file.type.startsWith("image/")) {
    $("drop-name").textContent = "Please use a PDF or a photo.";
    return;
  }
  $("grade-photo").files = event.dataTransfer.files;
  $("grade-photo").dispatchEvent(new Event("change"));
});

// The photo is shown so the teacher can read it while typing. It stays in this browser.
$("grade-photo").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";
  if (file.type === "application/pdf") {
    $("grade-preview").hidden = true;
    $("grade-result").hidden = true;
    $("drop-name").textContent = `Got "${file.name}". Reading it…`;
    try {
      await gradePdf(file);
      $("drop-name").textContent = `Graded "${file.name}".`;
      showGrade("Check the correct answers. Click any answer to fix it.");
    } catch (error) {
      console.warn(error);
      $("drop-name").textContent = `I couldn't grade "${file.name}".`;
      $("grade-status").textContent = "I only read PDFs with typed answers or drawn circles. For a paper sheet, take a photo.";
    }
    return;
  }
  URL.revokeObjectURL($("grade-preview").src);
  $("grade-preview").src = URL.createObjectURL(file);
  $("grade-preview").hidden = false;
  $("grade-result").hidden = true;
  if (!(await canReadPhotos())) {
    $("drop-name").textContent = `Got "${file.name}". Now type the answers below.`;
    return;
  }
  $("drop-name").textContent = `Got "${file.name}". Reading it…`;
  event.target.disabled = true;
  logiWork("I'm grading it now…");
  let seconds = 0;
  const tick = () => { $("grade-status").textContent = `⏳ Grading… ${seconds++} seconds. This takes about 2 minutes.`; };
  tick();
  const timer = setInterval(tick, 1000);
  try {
    await gradePhoto(file);
    clearInterval(timer);
    $("drop-name").textContent = `Graded "${file.name}".`;
    showGrade("The AI can misread, so check it against the photo. Click any answer to fix it.");
  } catch (error) {
    console.warn(error);
    clearInterval(timer);
    $("drop-name").textContent = `I couldn't read "${file.name}". Please try again.`;
    $("grade-status").textContent = "Could not grade that photo. Try a brighter, straighter one.";
    logiDone("I couldn't grade that photo.");
  } finally {
    event.target.disabled = false;
  }
});

// Code does the grading: math is solved, and test answers come from the test made here.
$("grade-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const { student, answers } = formData(event.target);
  const items = typedAnswers(answers);
  if (!items.length) {
    $("grade-status").textContent = "Type one line for each question, like: 3 + 4 = 7";
    return;
  }
  graded = toGradeItems({ items }, load(SHEET_KEY, null));
  graded.forEach(mark);
  gradedName = student.trim();
  showGrade("Graded. If a row says \"Check this\", type the correct answer or tick the point.");
});

$("grade-print").addEventListener("click", () => window.print());
