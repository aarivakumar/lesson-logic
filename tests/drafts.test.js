const test = require("node:test");
const assert = require("node:assert");
const d = require("../site/drafts.js");

const request = { grade: "2", subject: "Math", goal: "Add numbers up to 20", notes: "Use a number line" };

test("notes become a clean list", () => {
  assert.deepStrictEqual(d.toList("- one\n\n  • two "), ["one", "two"]);
});

test("math worksheets have right answers", () => {
  for (const goal of ["Add up to 20", "Subtract up to 20", "Multiply", "Divide"]) {
    const problems = d.mathProblems(goal);
    assert.strictEqual(problems.length, 10);
    for (const { q, answer } of problems) {
      assert.strictEqual(answer, d.solve(q), q);
      assert.ok(Number(answer) >= 0, q);
    }
  }
});

test("a worksheet fixes a wrong math answer from the AI", () => {
  const sheet = d.toWorksheet({ questions: [{ q: "3 + 4 =", answer: "9" }] }, request);
  assert.strictEqual(sheet.questions[0].answer, "7");
});

test("a worksheet with no questions is rejected", () => {
  assert.throws(() => d.toWorksheet({ questions: [] }, request));
});

test("a plan that is not math uses the teacher's notes", () => {
  const sheet = d.draftPlan({ grade: "3", subject: "Science", goal: "Plants", notes: "Roots drink water" });
  assert.ok(sheet.questions.every((q) => q.q.includes("Roots drink water")));
});

test("a message has a subject line and can be for one family or all", () => {
  const one = d.draftMessage({ kind: "email", child: "Avery", notes: "Trip Friday" });
  assert.match(one.subject, /Avery.*Trip Friday/);
  assert.match(d.draftMessage({ kind: "update", child: "", notes: "Trip Friday" }).body, /families/);
});

test("slides have a start, a plan, one per idea, a review, and an end", () => {
  const slides = d.draftSlides({ topic: "Lunch", notes: "Wash hands\nLine up" });
  assert.strictEqual(slides.length, 6);
  assert.ok(slides[2].bullets.length >= 3 && slides[2].tip);
});

test("grading matches answers kindly but not blanks", () => {
  assert.ok(d.sameAnswer("Seven.", "seven"));
  assert.ok(d.sameAnswer("07", "7"));
  assert.ok(!d.sameAnswer("", ""));
  assert.ok(!d.sameAnswer("8", "7"));
});

test("grading a read photo: code solves math and uses the approved test's answers", () => {
  const approved = { questions: [{ q: "What do roots drink?", answer: "water" }] };
  const items = d.toGradeItems({ items: [
    { question: "1. 3 + 4 = 9", written: "9" },
    { question: "2. What do roots drink?", written: "Water." },
    { question: "3. What color is grass?", written: "green" },
  ] }, approved);
  assert.deepStrictEqual(items.map((i) => i.answer), ["7", "water", ""]);
  assert.deepStrictEqual(items.map(d.markItem), ["wrong", "right", "check"]);
});

test("a photo with no questions is rejected", () => {
  assert.throws(() => d.toGradeItems({ items: [] }));
});

test("a written-out emoji name becomes a star", () => {
  const slides = d.frameSlides({ topic: "Plants", notes: "Roots" }, { slides: [{ title: "Roots", emoji: ":leaf:", bullets: ["a"] }] });
  assert.strictEqual(slides[2].emoji, "⭐");
});

test("the AI can add a word slide and an activity slide", () => {
  const slides = d.frameSlides({ topic: "Plants", notes: "Roots" },
    { slides: [{ title: "Roots", bullets: ["a", "b", "c", "d"] }], words: [{ word: "Root", meaning: "drinks water" }], activity: ["Draw a plant."], examples: ["A carrot."], quiz: ["What do roots do?"], talk: ["What plant do you like?"] });
  assert.deepStrictEqual(slides.map((s) => s.title), ["Plants", "Today we will", "Words to know", "Roots", "Picture this", "Try it", "Quick check", "Think and talk", "Let's review", "Great work!"]);
  assert.strictEqual(slides[3].bullets.length, 4);
  assert.deepStrictEqual(slides[2].bullets, ["Root: drinks water"]);
});

test("the AI's teaching slides go between the ready-made ones", () => {
  const request = { topic: "Plants", notes: "Roots drink water" };
  const slides = d.frameSlides(request, { slides: [{ title: "Roots", bullets: ["a", "b", "c"], tip: "Wiggle" }] });
  assert.deepStrictEqual(slides.map((s) => s.title), ["Plants", "Today we will", "Roots", "Let's review", "Great work!"]);
  assert.strictEqual(slides[2].bullets.length, 3);
  assert.throws(() => d.frameSlides(request, { slides: [] }));
});

test("instant math is only for plain number facts", () => {
  assert.strictEqual(d.mathProblems("Add numbers up to 20").length, 10);
  for (const goal of ["Multiply fractions", "Add money", "2 digit addition with regrouping"]) {
    assert.deepStrictEqual(d.mathProblems(goal), [], goal);
  }
});

test("clock questions have the right time and keep it in the choices", () => {
  const request = { subject: "Math", goal: "Telling time", grade: "2", style: "choice" };
  assert.strictEqual(d.pictureKind(request), "clock");
  for (const { picture, answer, choices } of d.pictureTest(request, "clock").questions) {
    assert.strictEqual(answer, `${picture.hour}:${String(picture.minute).padStart(2, "0")}`);
    assert.strictEqual(new Set(choices).size, 4);
    assert.ok(choices.includes(answer));
  }
});

test("every picture kind makes questions with answers", () => {
  for (const kind of ["clock", "count", "blocks", "fraction", "graph", "line", "shape", "diagram"]) {
    for (const version of [0, 1, 5]) {
      const sheet = d.pictureTest({ subject: "Math", goal: "water cycle", grade: "1", style: "mixed" }, kind, version);
      assert.ok(sheet.questions.length >= 3, kind);
      for (const q of sheet.questions) assert.ok(q.answer && (!q.choices || q.choices.includes(q.answer)), kind);
    }
  }
});

test("grading uses the question's place when many have the same words", () => {
  const approved = { questions: [{ q: "What time is it?", answer: "1:00" }, { q: "What time is it?", answer: "2:00", choices: ["3:00", "2:00"] }] };
  const read = { items: [{ question: "What time is it?", written: "1:00" }, { question: "What time is it?", written: "B" }] };
  assert.deepStrictEqual(d.toGradeItems(read, approved).map(d.markItem), ["right", "right"]);
});

test("a block diagram never shows an answer to another question", () => {
  const { questions } = d.pictureTest({ subject: "Science", goal: "frog life cycle", grade: "2" }, "diagram");
  const shown = questions.flatMap((q) => q.picture.steps);
  for (const { answer } of questions) assert.ok(!shown.includes(answer), answer);
});

test("the right choice from the AI is not always A", () => {
  const item = { q: "Where do fish live?", answer: "Water", choices: ["Water", "Land", "Sky"] };
  const sheet = d.toWorksheet({ questions: [1, 2, 3, 4].map((n) => ({ ...item, q: `${n}. ${item.q}` })) }, { ...request, style: "choice" });
  const spots = sheet.questions.map((q) => q.choices.indexOf("Water"));
  assert.ok(new Set(spots).size > 1, String(spots));
  assert.ok(sheet.questions.every((q) => q.choices.length === 3));
});

test("a question missing its picture is dropped, and emoji are removed", () => {
  const sheet = d.toWorksheet({
    questions: [{ q: "Look at the diagram. What is it?", answer: "x" }, { q: "What is a habitat? \u{1F41F}", answer: "home" }],
  }, request);
  assert.deepStrictEqual(sheet.questions.map((q) => q.q), ["What is a habitat?"]);
});

test("the AI's facts never become block diagrams", () => {
  const questions = [1, 2, 3, 4, 5].map((n) => ({ q: `Question ${n}`, answer: "a" }));
  const raw = { questions, steps: ["Base", "Middle", "Top"], pairs: [{ thing: "Fish", match: "Ocean" }, { thing: "Camel", match: "Desert" }] };
  const sheet = d.toWorksheet(raw, { ...request, goal: "How rain forms" });
  assert.strictEqual(sheet.questions.length, 5);
  assert.ok(!sheet.questions.some((q) => q.picture));
});

test("diagrams use checked facts for known topics, not nonsense steps", () => {
  const raw = { questions: [1, 2, 3, 4, 5].map((n) => ({ q: `Question ${n}`, answer: "a" })), steps: ["Find", "Live", "Eat"] };
  const answers = (goal) => d.toWorksheet(raw, { ...request, goal }).questions.filter((q) => q.picture).map((q) => q.answer);
  assert.deepStrictEqual(answers("Animal habitats"), ["Ocean", "Desert", "Rainforest"]);
  assert.deepStrictEqual(answers("How a seed grows into a plant"), ["Sprout", "Young plant", "Flowering plant"]);
  assert.deepStrictEqual(answers("Community helpers"), []);
});

test("some of each gives half the questions choices", () => {
  const questions = Array.from({ length: 8 }, (_, i) => ({ q: `Question ${i}?`, answer: "water", choices: ["Water", "Land", "Sky"] }));
  const count = (style) => d.toWorksheet({ questions }, { style }).questions.filter((q) => q.choices).length;
  assert.strictEqual(count("mixed"), 4);
  assert.strictEqual(count("choice"), 8);
  assert.strictEqual(count("write"), 0);
});

test("the right answer joins the wrong ones, and repeats are removed", () => {
  const q = { q: "What do roots drink?", answer: "Water", wrong: ["Sand", "water"] };
  const sheet = d.toWorksheet({ questions: [q, q] }, { subject: "Science", goal: "Plants", style: "choice" });
  assert.strictEqual(sheet.questions.length, 1);
  assert.deepStrictEqual([...sheet.questions[0].choices].sort(), ["Sand", "Water"]);
});

test("typed answers are split and graded", () => {
  const items = d.typedAnswers("1. 3 + 4 = 7\n\n2. 9 - 5 = 3\nWhat do roots drink? water\nno mark here");
  assert.deepStrictEqual(items.map((i) => i.written), ["7", "3", "water"]);
  const saved = { questions: [{ q: "What do roots drink?", answer: "Water" }] };
  assert.deepStrictEqual(d.toGradeItems({ items }, saved).map(d.markItem), ["right", "wrong", "right"]);
});

test("code solves fractions, so the AI can't get them wrong", () => {
  const items = d.toGradeItems({ items: [
    { question: "What is 3/4 + 1/8?", written: "7/8" },
    { question: "1/2 - 1/4 =", written: "2/8" },
    { question: "2/3 × 3/4 =", written: "5/7" },
  ] }, null);
  assert.deepStrictEqual(items.map((i) => i.answer), ["7/8", "1/4", "1/2"]);
  assert.deepStrictEqual(items.map(d.markItem), ["right", "right", "wrong"]);
});

test("a filled-in PDF test is read from its words and marks", () => {
  const line = (text, x, y) => ({ text, x, y });
  const typed = (text, y) => ({ type: "FreeText", text, rect: [80, y - 8, 140, y + 8] });
  const circle = (y) => ({ type: "Ink", text: "", rect: [40, y - 10, 100, y + 18] });
  const sheet = d.readFilledTest([
    { height: 800, lines: [line("Name: Date:", 40, 750), line("1. What is the first power of 10?", 40, 600), line("A. 2", 60, 570), line("B. 1", 60, 545), line("C. 3", 60, 520)],
      marks: [typed("Sam", 752), circle(545)] },
    { height: 800, lines: [line("2. How many zeros are", 40, 700), line("in a thousand?", 55, 684)], marks: [typed("3", 650)] },
  ]);
  assert.strictEqual(sheet.name, "Sam");
  assert.deepStrictEqual(sheet.items.map((i) => [i.question, i.written]), [["What is the first power of 10?", "1"], ["How many zeros are in a thousand?", "3"]]);
});

test("number words and digits count as the same answer", () => {
  const mark = (written, answer) => d.markItem({ q: "How many?", written, answer });
  for (const [written, answer] of [["3", "three"], ["106", "one hundred and six"], ["1000", "thousand"], ["10,000", "ten thousand"], ["forty-two", "42"]]) {
    assert.strictEqual(mark(written, answer), "right", `${written} ${answer}`);
  }
  assert.strictEqual(mark("-100", "zero"), "check");
  assert.strictEqual(mark("cat", "dog"), "check");
});
