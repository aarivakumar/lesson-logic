// Smart grader: the teacher types what was written, and code gives the score.
// No AI is needed, so it is instant. The teacher has the final say.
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
  if (!file.type.startsWith("image/")) {
    $("drop-name").textContent = "Please use a photo (PNG or JPG).";
    return;
  }
  $("grade-photo").files = event.dataTransfer.files;
  $("grade-photo").dispatchEvent(new Event("change"));
});

// The photo is shown so the teacher can read it while typing. It stays in this browser.
$("grade-photo").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";
  URL.revokeObjectURL($("grade-preview").src);
  $("grade-preview").src = URL.createObjectURL(file);
  $("grade-preview").hidden = false;
  $("drop-name").textContent = `Got "${file.name}". Now type the answers below.`;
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
  drawGrade();
  $("grade-result").hidden = false;
  $("grade-result").scrollIntoView({ behavior: "smooth", block: "nearest" });
  $("grade-status").textContent = "Graded. If a row says \"Check this\", type the correct answer or tick the point.";
  logiDone("Done! Please check the score.");
});

$("grade-print").addEventListener("click", () => window.print());
