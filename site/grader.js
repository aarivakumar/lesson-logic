// Smart grader: add a photo of a finished worksheet and it gets graded.
// The AI reads the photo. Number problems are checked by code. The teacher has the final say.
let graded = []; // { q, written, answer, point, state }
let gradedName = "";

function setGradeApproved(approved) {
  $("grade-print").disabled = !approved;
  $("grade-approved").textContent = approved ? "Approved. You can print it." : "";
}

function mark(item) {
  item.state = markItem(item);
  item.point = item.state === "right";
}

function drawGrade() {
  setGradeApproved(false);
  const score = graded.filter((item) => item.point).length;
  const rows = graded.map((item, i) => {
    const box = make("input", { type: "checkbox", checked: item.point });
    box.toggleAttribute("checked", item.point); // so ticks show on paper
    box.addEventListener("change", () => {
      item.point = box.checked;
      item.state = box.checked ? "right" : "wrong";
      drawGrade();
    });
    // Fixing a misread answer, or the right answer, marks the question again.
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
      cell.addEventListener("input", () => setGradeApproved(false));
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

async function gradePhoto(file) {
  const url = await new Promise((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(reader.result);
    reader.onerror = fail;
    reader.readAsDataURL(file);
  });
  $("grade-preview").src = url;
  $("grade-preview").hidden = false;

  const raw = await askModel(
    "This is a photo of a finished worksheet. For each question, copy the printed question, then copy exactly what was written as the answer. Do not correct mistakes. Use an empty string if there is no answer. Also copy the name, or use an empty string.",
    object({ name: str, items: list(object({ question: str, written: str })) }),
    [url.split(",")[1]],
    0,
    "grader"
  );
  const items = toGradeItems(raw, load(SHEET_KEY, null));

  // Ask for the other correct answers without showing what was written, so it can't copy it.
  const unknown = items.filter((item) => !item.answer);
  if (unknown.length) {
    $("grade-step").textContent = "Figuring out the correct answers…";
    try {
      const reply = await askModel(
        `Give the correct short answer to each of these ${unknown.length} school questions, in order:\n${unknown.map((item, i) => `${i + 1}. ${item.q}`).join("\n")}`,
        object({ answers: list(str) }),
        undefined,
        0,
        "grader"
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
    $("drop-name").textContent = "Please use a PDF or a picture.";
    return;
  }
  $("grade-photo").files = event.dataTransfer.files;
  $("grade-photo").dispatchEvent(new Event("change"));
});

$("grade-photo").addEventListener("change", async (event) => {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  input.value = "";
  $("grade-result").hidden = true;
  setGradeApproved(false);
  // Say it inside the box, where the teacher can see it without scrolling.
  $("drop-name").textContent = canReadPictures() ? file.name : `Got "${file.name}". I can't grade it yet.`;
  if (!canReadPictures()) {
    $("grade-status").textContent = "Sorry, photo grading is not ready yet.";
    return;
  }
  input.disabled = true;
  let seconds = 0;
  const step = make("span", { id: "grade-step" }, "Reading the worksheet…");
  const clock = make("span");
  $("grade-status").replaceChildren("⏳ ", step, clock);
  logiWork("I'm grading it now…");
  const timer = setInterval(() => { clock.textContent = ` ${++seconds} seconds. This can take 1 to 3 minutes.`; }, 1000);
  try {
    await gradePhoto(file);
    drawGrade();
    $("grade-result").hidden = false;
    $("grade-status").textContent = `Graded by ${logiName("grader")}. AI can misread, so check it against the photo. Click any answer to fix it.`;
    logiDone("Done! Please check the score.");
  } catch (error) {
    console.warn(error);
    $("grade-status").textContent = "Could not grade that photo. Try a brighter, straighter one.";
    logiDone("I couldn't grade that photo.");
  } finally {
    clearInterval(timer);
    input.disabled = false;
  }
});

$("grade-approve").addEventListener("click", () => setGradeApproved(true));
$("grade-print").addEventListener("click", () => window.print());
