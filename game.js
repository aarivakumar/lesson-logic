// Math games. The computer makes the questions, so the answers are always right.
// Uses $ and students from app.js.

// A random whole number from low to high.
const pick = (low, high) => low + Math.floor(Math.random() * (high - low + 1));

// Each skill makes one question and its answer.
const skills = {
  count: { label: "Counting (K)", make() {
    const a = pick(1, 10);
    return { text: `How many stars? ${"⭐".repeat(a)}`, answer: a };
  } },
  add10: { label: "Adding up to 10 (K–1)", make() {
    const a = pick(0, 10), b = pick(0, 10 - a);
    return { text: `${a} + ${b} = ?`, answer: a + b };
  } },
  sub20: { label: "Subtracting up to 20 (1–2)", make() {
    const a = pick(1, 20), b = pick(0, a);
    return { text: `${a} − ${b} = ?`, answer: a - b };
  } },
  add100: { label: "Adding up to 100 (2–3)", make() {
    const a = pick(10, 89), b = pick(1, 100 - a);
    return { text: `${a} + ${b} = ?`, answer: a + b };
  } },
  times: { label: "Times tables (3–4)", make() {
    const a = pick(2, 10), b = pick(2, 10);
    return { text: `${a} × ${b} = ?`, answer: a * b };
  } },
  divide: { label: "Dividing (4–5)", make() {
    const a = pick(2, 10), b = pick(2, 10);
    return { text: `${a * b} ÷ ${a} = ?`, answer: b };
  } },
};

students.forEach((s, i) => $("game-student").add(new Option(`${s.name} (${s.grade})`, i)));
for (const [key, skill] of Object.entries(skills)) $("skill").add(new Option(skill.label, key));

// Games are saved in this browser only.
let games = [];
try {
  games = JSON.parse(localStorage.getItem("mathGames")) || [];
} catch {
  games = [];
}

let playing = null; // the game being played now
let question = null;

function saveGames() {
  localStorage.setItem("mathGames", JSON.stringify(games));
  $("game-list").replaceChildren();
  $("no-games").hidden = games.length > 0;
  games.forEach((game) => {
    const item = document.createElement("li");
    const title = document.createElement("p");
    title.textContent = `${game.name}: ${skills[game.skill].label}. Best score: ${game.best}`;
    const play = document.createElement("button");
    play.type = "button";
    play.textContent = "Play";
    play.addEventListener("click", () => startGame(game));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      games.splice(games.indexOf(game), 1);
      if (playing === game) $("play-area").hidden = true;
      saveGames();
    });
    item.append(title, play, " ", remove);
    $("game-list").append(item);
  });
  document.dispatchEvent(new Event("games-saved"));
}

// A shower of stars for winning.
function celebrate() {
  for (let i = 0; i < 40; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.setAttribute("aria-hidden", "true");
    piece.textContent = ["⭐", "🎉", "🎈", "🌟"][i % 4];
    piece.style.left = `${Math.random() * 95}vw`;
    piece.style.animationDelay = `${Math.random()}s`;
    document.body.append(piece);
    setTimeout(() => piece.remove(), 4000);
  }
}

const worlds = {
  space: { label: "🚀 Space", hero: "🚀", goal: "🪐", piece: "⛽", drop: "Drop fuel here",
    cheer: "Zoom! The rocket flies closer!", win: "You reached the planet!" },
  jungle: { label: "🦖 Dinosaur jungle", hero: "🦖", goal: "🏠", piece: "🍖", drop: "Feed the dino here",
    cheer: "Chomp! The dino stomps ahead!", win: "The dino made it home!" },
  castle: { label: "🏰 Castle quest", hero: "🐴", goal: "🏰", piece: "🪨", drop: "Build the bridge here",
    cheer: "Clip clop! The bridge grows!", win: "You reached the castle!" },
};
for (const [key, world] of Object.entries(worlds)) $("world").add(new Option(world.label, key));
let picked = null; // an answer that was tapped

function showWorld() {
  const world = worlds[$("world").value];
  $("scene").className = `scene ${$("world").value}`;
  $("hero").textContent = world.hero;
  $("goal").textContent = world.goal;
  $("drop").textContent = `⬇ ${world.drop}`;
}

function showScore() {
  $("score").textContent = `Score: ${playing.score} out of 100`;
  $("score-bar").value = playing.score;
  $("hero").style.left = `${playing.score * 0.78}%`;
  $("scene").style.setProperty("--progress", `${playing.score * 0.9}%`); // the bridge
}

// The right answer and two wrong ones, mixed up.
function choicesFor(answer) {
  const choices = new Set([answer]);
  while (choices.size < 3) {
    const other = answer + pick(-5, 5);
    if (other >= 0) choices.add(other);
  }
  return [...choices].sort(() => Math.random() - 0.5);
}

function nextQuestion() {
  question = skills[playing.skill].make();
  $("question").textContent = question.text;
  picked = null;
  $("pieces").replaceChildren(...choicesFor(question.answer).map(makePiece));
}

function makePiece(value) {
  const piece = document.createElement("button");
  piece.type = "button";
  piece.className = "piece";
  piece.textContent = `${worlds[$("world").value].piece} ${value}`;
  piece.dataset.value = value;
  makeDraggable(piece, () => $("drop"), () => choose(piece), () => {
    for (const other of $("pieces").children) other.classList.toggle("picked", other === piece);
    picked = piece;
    $("feedback").textContent = "Now tap the box!";
  });
  return piece;
}

// Lets a piece be dragged onto a box, or tapped. Used by games and lessons.
function makeDraggable(piece, box, onDrop, onTap) {
  piece.classList.add("piece");
  let start = null;
  let dragged = false;
  // Pointer events work for a mouse, a finger, or a pen.
  piece.addEventListener("pointerdown", (event) => {
    start = { x: event.clientX, y: event.clientY };
    dragged = false;
    piece.setPointerCapture(event.pointerId);
  });
  piece.addEventListener("pointermove", (event) => {
    if (!start) return;
    const x = event.clientX - start.x, y = event.clientY - start.y;
    if (Math.hypot(x, y) > 8) dragged = true;
    if (!dragged) return;
    piece.classList.add("dragging");
    piece.style.transform = `translate(${x}px, ${y}px)`;
    box().classList.toggle("over", isOver(event, box()));
  });
  const letGo = (event) => {
    if (!start) return;
    start = null;
    piece.classList.remove("dragging");
    piece.style.transform = "";
    box().classList.remove("over");
    if (dragged && event.type === "pointerup" && isOver(event, box())) onDrop();
  };
  piece.addEventListener("pointerup", letGo);
  piece.addEventListener("pointercancel", letGo);
  piece.addEventListener("click", () => {
    if (dragged) { dragged = false; return; }
    onTap();
  });
}

function isOver(event, element) {
  const area = element.getBoundingClientRect();
  return event.clientX >= area.left && event.clientX <= area.right &&
    event.clientY >= area.top && event.clientY <= area.bottom;
}

function choose(piece) {
  const world = worlds[$("world").value];
  picked = null;
  if (Number(piece.dataset.value) === question.answer) {
    playing.score = Math.min(100, playing.score + 10);
    $("feedback").textContent = `🎉 ${world.cheer}`;
    if (playing.score < 100) nextQuestion();
  } else {
    playing.score = Math.max(0, playing.score - 5);
    $("feedback").textContent = "Bounce! Try a different answer.";
    piece.classList.remove("picked");
    piece.classList.add("wrong");
    piece.disabled = true;
  }
  playing.best = Math.max(playing.best, playing.score);
  showScore();
  saveGames();
  if (playing.score >= 100) {
    $("feedback").textContent = `🏆 ${world.win} You got 100 points! Click Play to go again.`;
    $("challenge").hidden = true;
    celebrate();
  }
}

$("drop").addEventListener("click", () => {
  if (picked) choose(picked);
  else $("feedback").textContent = "Pick an answer first.";
});

$("world").addEventListener("change", () => {
  showWorld();
  if (playing) { showScore(); nextQuestion(); }
});

function startGame(game) {
  playing = game;
  if (playing.score >= 100) playing.score = 0; // play again
  $("player").textContent = `${game.name}'s game`;
  $("feedback").textContent = "";
  $("play-area").hidden = false;
  $("challenge").hidden = false;
  showWorld();
  showScore();
  nextQuestion();
  saveGames();
  $("play-area").scrollIntoView();
}

$("assign-game").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = students[$("game-student").value].name;
  const skill = $("skill").value;
  if (games.some((g) => g.name === name && g.skill === skill)) {
    $("game-hint").textContent = `${name} already has that game.`;
    return;
  }
  games.push({ name, skill, score: 0, best: 0 });
  saveGames();
  $("game-hint").textContent = `Done! The game is assigned to ${name}.`;
});

saveGames();
