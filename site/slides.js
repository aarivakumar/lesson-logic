// Slideshow maker: draft, design, edit, and play slides on the class screen.
let slides = [];
let picked = 0; // the slide being edited
let current = 0; // the slide on the class screen
let player; // timer for auto-play

const theme = () => $("theme").value;
const MOTIONS = ["bounce", "wiggle", "float", "pulse", "spin"];

function setSlidesApproved(approved) {
  $("slides-present").disabled = !approved;
  $("slides-print").disabled = !approved;
  $("slides-canva").disabled = !approved;
  if (!approved) $("canva-help").hidden = true;
  $("slides-approved").textContent = approved ? "Approved. You can play or print it." : "";
}

// Draws one slide. The same drawing is used small, big, full screen, and on paper.
function renderSlide(slide, index, canEdit = false) {
  const part = (tag, value, className) =>
    canEdit ? editable(tag, value, className) : make(tag, { textContent: value, className });
  const title = part("h3", slide.title, "slide-title");
  const bullets = part("div", slide.bullets.join("\n"), "bullets");
  // The "Try it" box: a question or activity for the class.
  const tip = slide.tip ? part("div", slide.tip, "tip") : "";
  // A slide shows the teacher's own GIF or picture if there is one, or else a sticker.
  const sticker = slide.picture
    ? make("img", { src: slide.picture, alt: "", className: "picture" })
    : part("div", slide.emoji, "sticker");
  sticker.classList.add(`move-${slide.motion ?? MOTIONS[index % MOTIONS.length]}`);
  if (canEdit) {
    const changed = (element, update) => element.addEventListener("input", () => {
      update();
      setSlidesApproved(false);
      drawThumbs();
    });
    changed(title, () => { slide.title = title.textContent; });
    changed(bullets, () => { slide.bullets = toList(bullets.innerText); });
    if (tip) changed(tip, () => { slide.tip = tip.textContent.trim(); });
    if (!slide.picture) changed(sticker, () => { slide.emoji = sticker.textContent; });
  }
  // Slides with lots of words get smaller letters, so nothing is cut off.
  const letters = [slide.title, ...slide.bullets, slide.tip ?? ""].join(" ").length;
  const size = letters > 340 ? "fuller" : letters > 190 ? "full" : "";
  return make("div", { className: `slide ${slide.background || theme()} ${index === 0 ? "cover" : ""} ${size}` },
    make("div", { className: "slide-inside" },
      make("div", { className: "words" }, title, bullets, tip),
      sticker));
}

function drawThumbs() {
  $("thumbs").replaceChildren(...slides.map((slide, i) => {
    const button = make("button", { type: "button", className: "thumb", ariaLabel: `Slide ${i + 1}: ${slide.title}` }, renderSlide(slide, i));
    button.setAttribute("aria-current", String(i === picked));
    button.addEventListener("click", () => { picked = i; drawDeck(); });
    return button;
  }));
}

function drawDeck() {
  picked = Math.min(Math.max(picked, 0), slides.length - 1);
  drawThumbs();
  const slide = slides[picked];
  $("slide-background").value = slide?.background ?? "";
  $("slide-motion").value = slide?.motion ?? MOTIONS[picked % MOTIONS.length];
  $("slide-picture-remove").disabled = !slide?.picture;
  $("stage").replaceChildren(...(slides.length ? [renderSlide(slides[picked], picked, true)] : []));
}

// Changes the list of slides, then draws it again.
function changeSlides(change) {
  change();
  setSlidesApproved(false);
  drawDeck();
}
function moveSlide(step) {
  const to = picked + step;
  if (to < 0 || to >= slides.length) return;
  changeSlides(() => {
    [slides[picked], slides[to]] = [slides[to], slides[picked]];
    picked = to;
  });
}

$("slides-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (slides.length && !confirm("Replace the slideshow you have now?")) return;
  const r = formData(event.target);
  setSlidesApproved(false);
  $("slides-result").hidden = true;
  slides = await makeDraft({
    button: event.submitter,
    status: $("slides-status"),
    prompt: `Write teaching slides for US grade ${r.grade} students about: ${r.topic}
Write exactly one slide for each of these ideas: ${toList(r.notes).join("; ")}
Use only easy words that a grade ${r.grade} child knows. Only say things you are sure are true.
Each slide has a short title, 4 very short sentences (at most 8 words each, no emoji): what it means, why it matters,
how it works, and one real example. Do not start a sentence with a label like "What:". Also give one emoji, and a tip: one short question or activity.
Also give "words": 3 important words about ${r.topic}, each with a "meaning" of at most 8 easy words.
Also give "activity": 3 short steps for a class activity about ${r.topic}.
Also give "examples": 3 real-life examples of ${r.topic}.
Also give "quiz": 3 short questions to check what students learned about ${r.topic}.
Also give "talk": 2 questions for partners to talk about, about ${r.topic}.`,
    shape: object({ slides: list(object({ title: str, bullets: list(str), emoji: str, tip: str })), words: list(object({ word: str, meaning: str })), activity: list(str), examples: list(str), quiz: list(str), talk: list(str) }),
    clean: (raw) => frameSlides(r, raw),
    example: () => draftSlides(r),
  });
  picked = 0;
  drawDeck();
  $("slides-result").hidden = false;
});

$("theme").addEventListener("change", drawDeck);
$("slides-add").addEventListener("click", () => changeSlides(() => {
  slides.splice(picked + 1, 0, { title: "New slide", bullets: ["Type here"], emoji: "✨" });
  picked += 1;
}));
$("slides-remove").addEventListener("click", () => changeSlides(() => slides.splice(picked, 1)));
$("slides-earlier").addEventListener("click", () => moveSlide(-1));
$("slides-later").addEventListener("click", () => moveSlide(1));
$("slides-approve").addEventListener("click", () => setSlidesApproved(slides.length > 0));
$("slides-print").addEventListener("click", () => window.print());
// Canva can't get the slides by itself without a secret key, so the teacher saves a PDF and uploads it.
$("slides-canva").addEventListener("click", () => {
  $("canva-help").hidden = false;
  window.print();
});

// --- Changing how this slide looks ---
$("slide-background").addEventListener("change", (event) => changeSlides(() => {
  slides[picked].background = event.target.value;
}));
$("slide-motion").addEventListener("change", (event) => changeSlides(() => {
  slides[picked].motion = event.target.value;
}));
// The picture stays in this browser tab. It is not sent anywhere.
$("slide-picture").addEventListener("change", (event) => {
  const file = event.target.files[0];
  const slide = slides[picked];
  event.target.value = "";
  if (!file?.type.startsWith("image/") || !slide) return;
  const reader = new FileReader();
  reader.onload = () => changeSlides(() => { slide.picture = reader.result; });
  reader.readAsDataURL(file);
});
$("slide-picture-remove").addEventListener("click", () => changeSlides(() => {
  delete slides[picked].picture;
}));

function throwConfetti() {
  const pieces = Array.from({ length: 60 }, () => {
    const piece = make("span", { className: "confetti" });
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = `hsl(${Math.random() * 360} 85% 60%)`;
    piece.style.animationDelay = `${Math.random()}s`;
    return piece;
  });
  $("show-stage").append(...pieces);
}

// --- The slideshow ---
function showSlide(number) {
  current = Math.min(Math.max(number, 0), slides.length - 1);
  const slide = renderSlide(slides[current], current);
  slide.classList.add(`enter-${$("transition").value}`);
  $("show-stage").replaceChildren(slide);
  if (current > 0 && current === slides.length - 1) throwConfetti();
  $("show-count").textContent = `${current + 1} of ${slides.length}`;
}
function stopPlaying() {
  clearInterval(player);
  player = undefined;
  $("show-play").textContent = "▶ Auto-play";
}
$("show-play").addEventListener("click", () => {
  if (player) return stopPlaying();
  $("show-play").textContent = "⏸ Pause";
  player = setInterval(() => {
    showSlide(current + 1);
    if (current === slides.length - 1) stopPlaying();
  }, 6000);
});
$("slides-present").addEventListener("click", () => {
  showSlide(0);
  $("show").showModal(); // Escape closes it
  document.documentElement.requestFullscreen?.().catch(() => {});
});
$("show").addEventListener("close", () => {
  stopPlaying();
  if (document.fullscreenElement) document.exitFullscreen();
});
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && $("show").open) $("show").close();
});
$("show-stage").addEventListener("click", () => showSlide(current + 1));
$("show-back").addEventListener("click", () => showSlide(current - 1));
$("show-next").addEventListener("click", () => showSlide(current + 1));
$("show-close").addEventListener("click", () => $("show").close());
$("show").addEventListener("keydown", (event) => {
  const onButton = event.target.tagName === "BUTTON";
  if (["ArrowRight", "PageDown"].includes(event.key) || (event.key === " " && !onButton)) showSlide(current + 1);
  if (["ArrowLeft", "PageUp"].includes(event.key)) showSlide(current - 1);
});
