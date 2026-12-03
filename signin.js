// Pretend sign-in and classes. No passwords, and NOT secure: use pretend students only.
// Everything is saved in this browser only. Uses things from app.js and game.js.

let classes = [];
try {
  classes = JSON.parse(localStorage.getItem("classes")) || [];
} catch {
  classes = [];
}
let user = null; // who is signed in
try {
  user = JSON.parse(sessionStorage.getItem("user"));
} catch {
  user = null;
}

function showClasses() {
  localStorage.setItem("classes", JSON.stringify(classes));
  $("class-list").replaceChildren();
  $("no-classes").hidden = classes.length > 0;
  for (const id of ["class-pick", "lesson-class"]) $(id).replaceChildren();
  classes.forEach((c, i) => {
    const item = document.createElement("li");
    item.textContent = `${c.name}. Class code: ${c.code}. Students: ${c.students.join(", ")}`;
    $("class-list").append(item);
    for (const id of ["class-pick", "lesson-class"]) $(id).add(new Option(c.name, i));
  });
}

// What a student sees. The teacher's answer key is cut off.
const forStudent = (text) => text.split(/^.*answer key.*$/im)[0].trim();

function showStudentHome() {
  if (!user || user.role !== "student") return;
  $("my-lessons").replaceChildren();
  $("my-games").replaceChildren();
  const lessons = assigned.filter((a) => a.name === user.name);
  const mine = games.filter((g) => g.name === user.name);
  $("no-my-lessons").hidden = lessons.length > 0;
  $("no-my-games").hidden = mine.length > 0;
  for (const lesson of lessons) {
    const item = document.createElement("li");
    if (lesson.lesson) { // an interactive lesson
      const title = document.createElement("p");
      const total = lesson.lesson.questions.length;
      title.textContent = `📖 ${lesson.lesson.title}` +
        (lesson.best === null ? "" : `. Best first try: ${lesson.best} of ${total}`);
      item.append(title, button("▶ Start lesson", () => startLesson(lesson)));
      $("my-lessons").append(item);
      continue;
    }
    const details = document.createElement("details");
    const title = document.createElement("summary");
    const text = document.createElement("pre");
    title.textContent = `📖 ${lesson.subject} lesson`;
    text.textContent = forStudent(lesson.text);
    details.append(title, text);
    item.append(details);
    $("my-lessons").append(item);
  }
  for (const game of mine) {
    const item = document.createElement("li");
    const title = document.createElement("p");
    title.textContent = `${skills[game.skill].label}. Best score: ${game.best}`;
    const play = document.createElement("button");
    play.type = "button";
    play.className = "main-button";
    play.textContent = "▶ Play";
    play.addEventListener("click", () => startGame(game));
    item.append(title, play);
    $("my-games").append(item);
  }
}

// Show the right screens for who is signed in.
function showUser() {
  const role = user ? user.role : null;
  sessionStorage.setItem("user", JSON.stringify(user));
  $("signin").hidden = role !== null;
  $("who").hidden = role === null;
  $("teacher-nav").hidden = role !== "teacher";
  $("student-home").hidden = role !== "student";
  showScreen(role === "teacher" ? "classes" : "none");
  if (role) $("who-name").textContent = `Hi, ${user.name}!`;
  if (role === "teacher") $("teacher").value = user.name;
  showStudentHome();
}

function chooseRole(role) {
  $("teacher-signin").hidden = role !== "teacher";
  $("student-signin").hidden = role !== "student";
}
$("am-teacher").addEventListener("click", () => chooseRole("teacher"));
$("am-student").addEventListener("click", () => chooseRole("student"));

$("teacher-signin").addEventListener("submit", (event) => {
  event.preventDefault();
  user = { role: "teacher", name: $("teacher-name").value.trim() || "Teacher" };
  showUser();
});

let found = null; // the class that matches the typed code
$("class-code").addEventListener("input", () => {
  found = null;
  $("name-step").hidden = true;
  $("signin-hint").textContent = "";
});
$("student-signin").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!found) {
    found = classes.find((c) => c.code === $("class-code").value.trim());
    if (!found) {
      $("signin-hint").textContent = "I can't find that class. Check the code with your teacher.";
      return;
    }
    $("my-name").replaceChildren(...found.students.map((n) => new Option(n)));
    $("name-step").hidden = false;
    $("signin-hint").textContent = `Found ${found.name}! Pick your name, then click Go.`;
    return;
  }
  user = { role: "student", name: $("my-name").value };
  showUser();
});

$("sign-out").addEventListener("click", () => {
  user = null;
  found = null;
  $("student-signin").reset();
  $("name-step").hidden = true;
  $("signin-hint").textContent = "";
  chooseRole(null);
  showUser();
});

students.forEach((s) => {
  const label = document.createElement("label");
  const box = document.createElement("input");
  box.type = "checkbox";
  box.value = s.name;
  label.append(box, ` ${s.name} (${s.grade})`);
  $("class-students").append(label);
});

$("class-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("class-name").value.trim();
  const chosen = [...$("class-students").querySelectorAll("input:checked")].map((b) => b.value);
  if (!name || chosen.length === 0) {
    $("class-hint").textContent = "Type a class name and check at least one student.";
    return;
  }
  let code;
  do code = String(1000 + Math.floor(Math.random() * 9000));
  while (classes.some((c) => c.code === code));
  classes.push({ name, code, students: chosen });
  showClasses();
  $("class-form").reset();
  $("class-hint").textContent = `Made ${name}! The class code is ${code}.`;
});

$("class-assign").addEventListener("submit", (event) => {
  event.preventDefault();
  const group = classes[$("class-pick").value];
  if (!group) {
    $("class-assign-hint").textContent = "Make a class first.";
    return;
  }
  const skill = $("class-skill").value;
  for (const name of group.students) {
    if (!games.some((g) => g.name === name && g.skill === skill)) {
      games.push({ name, skill, score: 0, best: 0 });
    }
  }
  saveGames();
  $("class-assign-hint").textContent = `Done! Everyone in ${group.name} has that game.`;
});

$("assign-class").addEventListener("click", () => {
  const group = classes[$("lesson-class").value];
  if (!group) {
    $("assign-hint").textContent = "Make a class first, in My classes.";
    return;
  }
  const lesson = readEditor();
  if (!lesson) {
    $("assign-hint").textContent = "Fill in the title, every question and 3 different answers, and pick the right one.";
    return;
  }
  for (const name of group.students) {
    assigned.push(lessonEntry(name, draftFor.subject, structuredClone(lesson)));
  }
  saveAndShow();
  $("assign-hint").textContent = `Done! The lesson is assigned to ${group.name}.`;
});

for (const [key, skill] of Object.entries(skills)) $("class-skill").add(new Option(skill.label, key));
document.addEventListener("games-saved", showStudentHome);
showClasses();
showUser();
