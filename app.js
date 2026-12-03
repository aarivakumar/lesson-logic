// Pretend students. Never put real student information here.
const students = [
  { name: "Sam Sample", grade: "Kindergarten" },
  { name: "Pat Pretend", grade: "Grade 2" },
  { name: "Alex Example", grade: "Grade 4" },
  { name: "Jamie Demo", grade: "Grade 5" },
];

const $ = (id) => document.getElementById(id);

// Fill both student lists.
for (const id of ["plan-student", "message-student"]) {
  students.forEach((s, i) => $(id).add(new Option(`${s.name} (${s.grade})`, i)));
}

// Switch between the two screens.
function showScreen(name) {
  for (const screen of ["classes", "plans", "games", "messages"]) {
    $(screen).hidden = screen !== name;
    $(`tab-${screen}`).setAttribute("aria-pressed", screen === name);
  }
  $("play-area").hidden = true; // leaving a screen closes the game
  $("lesson-player").hidden = true;
}
$("tab-plans").addEventListener("click", () => showScreen("plans"));
$("tab-classes").addEventListener("click", () => showScreen("classes"));
$("tab-games").addEventListener("click", () => showScreen("games"));
$("tab-messages").addEventListener("click", () => showScreen("messages"));

// Opening index.html as a file can't reach the server, so say how to fix it.
$("file-warning").hidden = location.protocol !== "file:";

$("demo-note").hidden = !isDemo;

// --- Fun lessons ---
let draftFor = null; // the student the current draft was made for

$("plan-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const need = $("need").value.trim();
  if (!need) {
    $("plan-hint").textContent = "Please type what the lesson should teach.";
    return;
  }
  $("plan-hint").textContent = "";
  $("assign-hint").textContent = "";
  const student = students[$("plan-student").value];
  const subject = $("subject").value;
  const love = $("love").value.trim();
  $("make").disabled = true; // one lesson at a time
  $("plan-result").hidden = true;
  $("plan-hint").textContent = "Making your lesson. This can take a few minutes...";
  try {
    // The student's name is NOT sent to the AI. Only the grade and your words.
    const lesson = await askForLesson({ grade: student.grade, subject, topic: need, love });
    draftFor = { student, subject };
    $("plan-title").textContent = `Draft lesson for ${student.name}`;
    $("source").textContent = lesson.practice
      ? "Practice lesson: the real AI is not turned on yet."
      : "Made by AI. It can make mistakes, even in math. Please check it before you assign it.";
    renderEditor(lesson.lesson);
    $("assign").disabled = false;
    $("plan-result").hidden = false;
    $("plan-hint").textContent = "";
  } catch (error) {
    $("plan-hint").textContent = error.message;
  } finally {
    $("make").disabled = false;
  }
});

// Assigned plans are saved in this browser only.
let assigned = [];
try {
  assigned = JSON.parse(localStorage.getItem("assignedPlans")) || [];
} catch {
  assigned = [];
}

function saveAndShow() {
  localStorage.setItem("assignedPlans", JSON.stringify(assigned));
  $("assigned").replaceChildren();
  $("no-plans").hidden = assigned.length > 0;
  assigned.forEach((plan, i) => {
    const item = document.createElement("li");
    const details = document.createElement("details");
    const title = document.createElement("summary");
    const text = document.createElement("pre");
    const remove = document.createElement("button");
    const total = plan.lesson?.questions.length;
    const progress = !plan.lesson ? "" : plan.best === null ? " (not done yet)" : ` (first try: ${plan.best} of ${total})`;
    title.textContent = `${plan.name}: ${plan.subject}${progress}`;
    text.textContent = plan.text;
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      assigned.splice(i, 1);
      saveAndShow();
    });
    details.append(title, text, remove);
    item.append(details);
    $("assigned").append(item);
  });
  document.dispatchEvent(new Event("games-saved")); // refreshes the student screen
}

$("assign").addEventListener("click", () => {
  const lesson = readEditor();
  if (!lesson) {
    $("assign-hint").textContent = "Fill in the title, every question and 3 different answers, and pick the right one.";
    return;
  }
  assigned.push(lessonEntry(draftFor.student.name, draftFor.subject, lesson));
  saveAndShow();
  $("assign").disabled = true; // stops the same plan being added twice
  $("assign-hint").textContent = `Done! The lesson is assigned to ${draftFor.student.name}.`;
});

saveAndShow();

// --- Parent messages ---
$("message-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const notes = $("notes").value.trim();
  if (!notes) {
    $("message-hint").textContent = "Please add a few notes for the family.";
    return;
  }
  $("message-hint").textContent = "";
  $("copy-hint").textContent = "";
  const student = students[$("message-student").value];
  const teacher = $("teacher").value.trim() || "Your teacher";
  const kind = $("kind").value;
  $("write").disabled = true; // one message at a time
  $("message-result").hidden = true;
  $("message-hint").textContent = "Writing your draft. This can take a few minutes...";
  try {
    const message = await askForMessage({ student, kind, notes, teacher });
    $("message-source").textContent = message.practice
      ? "Practice message: the real AI is not turned on."
      : message.exact
        ? "The AI tried to add things, so we used your exact words. Please check it."
        : "AI reworded your notes. Please compare it with your notes before you send it.";
    $("message-text").value = message.text;
    $("message-result").hidden = false;
    $("message-hint").textContent = "";
  } catch (error) {
    $("message-hint").textContent = error.message;
  } finally {
    $("write").disabled = false;
  }
});

$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("message-text").value);
    $("copy-hint").textContent = "Copied! Now you can paste it.";
  } catch {
    $("message-text").select();
    $("copy-hint").textContent = "Press Ctrl+C (or Command+C on a Mac) to copy.";
  }
});
