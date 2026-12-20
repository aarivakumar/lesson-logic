// Drafting and grading rules. Nothing here touches the page, so tests can use it.
// The "example" drafts are used when there is no AI model on this computer.

// Turns "one idea per line" into a list, without empty lines or dashes.
function toList(notes) {
  return String(notes || "")
    .split("\n")
    .map((line) => line.replace(/^\s*[-*•]\s*/, "").trim())
    .filter(Boolean);
}

const text = (value) => String(value ?? "").trim();

// Works out "3 + 4 =" style problems, so math answers are never guessed.
// Adds, subtracts, multiplies, or divides two fractions, like "What is 3/4 + 1/8?"
function solveFraction(question) {
  const m = text(question).match(/^(?:what is\s+)?(\d+)\/(\d+)\s*([+\-−×x*÷])\s*(\d+)\/(\d+)\s*[=?]?\s*_*$/i);
  if (!m) return null;
  const [a, b, c, d] = [m[1], m[2], m[4], m[5]].map(Number);
  let [top, bottom] = "+".includes(m[3]) ? [a * d + c * b, b * d]
    : "-−".includes(m[3]) ? [a * d - c * b, b * d]
    : "×x*".includes(m[3]) ? [a * c, b * d] : [a * d, b * c];
  if (!b || !d || !bottom) return null;
  let [x, y] = [Math.abs(top), bottom];
  while (y) [x, y] = [y, x % y];
  top /= x || 1;
  bottom /= x || 1;
  return bottom === 1 || top === 0 ? String(top) : `${top}/${bottom}`;
}

function solve(question) {
  const fraction = solveFraction(question);
  if (fraction !== null) return fraction;
  const m = text(question).match(/^(\d+)\s*([+\-−×x*÷/])\s*(\d+)\s*=?\s*_*$/);
  if (!m) return null;
  const a = Number(m[1]);
  const b = Number(m[3]);
  if ("+".includes(m[2])) return String(a + b);
  if ("-−".includes(m[2])) return String(a - b);
  if ("×x*".includes(m[2])) return String(a * b);
  return b !== 0 && a % b === 0 ? String(a / b) : null;
}

// Makes practice problems when the goal is about adding, taking away, and so on.
function mathProblems(goal, version = 0) {
  const words = text(goal).toLowerCase();
  const op = /subtract|minus|take away/.test(words) ? "−"
    : /multipl|times/.test(words) ? "×"
    : /divi/.test(words) ? "÷"
    : /\badd|plus|sum/.test(words) ? "+"
    : null;
  // Only plain number facts. "Multiply fractions" or "add with money" need the AI.
  const plain = /^(practice )?(add|adding|addition|subtract|subtracting|subtraction|take away|multiply|multiplying|multiplication|times|divide|dividing|division)( numbers| facts)?( (up to|within|to) \d+)?\.?$/;
  if (!op || !plain.test(words)) return [];
  const max = Math.min(Math.max(Number(words.match(/\d+/)?.[0] || 10), 4), 1000);
  return Array.from({ length: 10 }, (_, i) => {
    const step = i + version * 10 + 1;
    let a = (step * 7) % max || 1;
    let b;
    if (op === "+") b = (step * 3) % (max - a + 1);
    else if (op === "−") b = (step * 3) % (a + 1);
    else if (op === "×") { a = (step % 10) + 1; b = ((step * 3) % 10) + 1; }
    else { b = (step % 9) + 2; a = b * (((step * 3) % 9) + 1); }
    const q = `${a} ${op} ${b} =`;
    return { q, answer: solve(q) };
  });
}

// --- Picture questions. Code picks the numbers, so every answer is right. ---
// Code can draw these exactly, so the goal is enough to know which picture to use.
function pictureKind({ goal }) {
  const g = text(goal).toLowerCase();
  if (/tell(ing)? (the )?time|read(ing)? (a |the )?clock|clock/.test(g)) return "clock";
  if (/(water|butterfly|frog|plant)( life)? cycle|food chain|life cycle of a (butterfly|frog|plant)/.test(g)) return "diagram";
  if (/place value|base.?ten/.test(g)) return "blocks";
  if (/bar graph/.test(g)) return "graph";
  if (/number line/.test(g) && !/add|subtract/.test(g)) return "line";
  if (/fraction/.test(g) && !/add|subtract|multipl|divid|compar|equivalent/.test(g)) return "fraction";
  if (/shapes?\b/.test(g) && !/area|perimeter|3d/.test(g)) return "shape";
  if (/\bcount(ing)?\b/.test(g) && !/\bby\b|back|money|coin/.test(g)) return "count";
  return "";
}

const EMOJI = /[\p{Extended_Pictographic}\uFE0F]/gu;
const plainWords = (value) => text(value).replace(EMOJI, "").replace(/\s+/g, " ").trim();
// A question like this is no good unless there really is a picture with it.
const NEEDS_PICTURE = /\b(pictures?|diagram|graph|chart|image|shown|shaded|shows?n? below|number line)\b/i;

// Checked facts for common topics. These are used instead of the AI's facts.
const KNOWN_FACTS = [
  { goal: /seed.*grow|grow.*seed|how (a )?plants? grows?/i, steps: ["Seed", "Sprout", "Young plant", "Flowering plant"] },
  { goal: /habitat/i, pairs: [["Fish", "Ocean"], ["Camel", "Desert"], ["Monkey", "Rainforest"]].map(([thing, match]) => ({ thing, match })) },
];
// Block diagram questions, made by code from facts we checked.
// Facts from the AI made confusing questions, so we don't use them.
function diagramQuestions({ goal, style }) {
  const known = KNOWN_FACTS.find((fact) => fact.goal.test(text(goal)));
  const steps = known?.steps ?? [];
  const pairs = (known?.pairs ?? []).map((p) => [p.thing, p.match]);
  const q = "Which word goes in the box with the question mark?";
  let made = [];
  if (steps.length) {
    // Only the first box is filled in, so one question never gives away another answer.
    made = steps.slice(1).map((answer, i) => ({ q, answer, others: steps,
      picture: { kind: "diagram", steps: steps.map((s, j) => (j === 0 ? s : j === i + 1 ? "?" : "")) } }));
  } else if (new Set(pairs.map((p) => p[1])).size >= 2) {
    made = pairs.slice(0, 3).map(([thing, answer]) => ({ q, answer, others: pairs.map((p) => p[1]),
      picture: { kind: "diagram", steps: [thing, "?"] } }));
  }
  return made.map(({ others, ...item }, i) =>
    wantsChoices(style, i) ? { ...item, choices: choicesFor(item.answer, others, i + 1) } : item);
}

const DIAGRAMS = {
  water: ["Evaporation", "Condensation", "Precipitation", "Collection"],
  butterfly: ["Egg", "Caterpillar", "Chrysalis", "Butterfly"],
  frog: ["Egg", "Tadpole", "Froglet", "Frog"],
  plant: ["Seed", "Sprout", "Young plant", "Flowering plant"],
  chain: ["Sun", "Grass", "Rabbit", "Fox"],
};
const SHAPES = ["circle", "triangle", "square", "rectangle", "pentagon", "hexagon"];

// Puts the right answer among 3 wrong ones. Its spot changes from question to question.
function choicesFor(answer, others, spot) {
  const wrong = [...new Set(others.map(String))].filter((o) => o !== String(answer)).slice(0, 3);
  wrong.splice(spot % (wrong.length + 1), 0, String(answer));
  return wrong;
}

// One picture question. "n" is a different number for each question.
function pictureQuestion(kind, n, request) {
  const young = ["K", "1"].includes(text(request.grade));
  if (kind === "clock") {
    const hour = ((n * 5) % 12) + 1;
    const steps = young ? [0, 30] : [0, 30, 15, 45, 5, 40, 20, 55];
    const minute = steps[n % steps.length];
    const time = (h) => `${((h - 1 + 12) % 12) + 1}:${String(minute).padStart(2, "0")}`;
    return { q: "What time is on the clock?", picture: { kind, hour, minute }, answer: time(hour),
      others: [time(hour + 1), time(hour - 1), time(hour + 6)] };
  }
  if (kind === "count" || kind === "blocks") {
    const value = kind === "count" ? ((n * 7) % (young ? 10 : 20)) + 1 : ((n * 37) % 89) + 11;
    const q = kind === "count" ? "How many dots are there?" : "What number do the blocks show?";
    const others = kind === "count" ? [value + 1, value > 1 ? value - 1 : value + 3, value + 2]
      : [Number([...String(value)].reverse().join("")), value + 10, value - 1, value + 1];
    return { q, picture: { kind, value }, answer: String(value), others };
  }
  if (kind === "fraction") {
    const parts = [2, 3, 4, 6, 8][n % 5];
    const shaded = ((n * 3) % (parts - 1)) + 1;
    return { q: "What fraction is shaded?", picture: { kind, parts, shaded }, answer: `${shaded}/${parts}`,
      others: [`${parts - shaded}/${parts}`, `${shaded}/${parts + 1}`, `${parts}/${shaded}`, `${shaded + 1}/${parts + 2}`] };
  }
  if (kind === "graph") {
    const names = ["Apples", "Pears", "Plums"];
    const values = [(n % 4) + 2, (n % 4) + 7, ((n * 3) % 2) + 5];
    const turn = n % 3;
    const shown = names.map((_, i) => values[(i + turn) % 3]);
    const most = n % 2 === 0;
    const answer = names[shown.indexOf((most ? Math.max : Math.min)(...shown))];
    return { q: `Which fruit has the ${most ? "most" : "fewest"} votes?`, picture: { kind, names, values: shown }, answer,
      others: [...names, "They are all the same"] };
  }
  if (kind === "line") {
    const start = (n * 3) % 11;
    const mark = (n % 5) + 2;
    const answer = start + mark;
    return { q: "What number is at the dot?", picture: { kind, start, mark }, answer: String(answer),
      others: [answer + 1, answer - 1, answer + 2] };
  }
  if (kind === "shape") {
    const shape = SHAPES[n % SHAPES.length];
    return { q: "What is this shape called?", picture: { kind, shape }, answer: shape,
      others: [1, 2, 4].map((step) => SHAPES[(n + step) % SHAPES.length]) };
  }
  const g = text(request.goal).toLowerCase();
  const name = ["butterfly", "frog", "plant", "chain", "water"].find((key) => g.includes(key === "chain" ? "food chain" : key)) || "water";
  const steps = DIAGRAMS[name];
  // Only the first box is filled in, so one question never gives away another answer.
  const missing = (n % (steps.length - 1)) + 1;
  return { q: "Which word goes in the box with the question mark?",
    picture: { kind: "diagram", steps: steps.map((s, i) => (i === 0 ? s : i === missing ? "?" : "")) },
    answer: steps[missing], others: steps.filter((s) => s !== steps[missing]) };
}

const wantsChoices = (style, i) => style === "choice" || (style !== "write" && i % 2 === 0);

function pictureTest(request, kind, version = 0) {
  const count = kind === "diagram" ? 3 : kind === "shape" ? 6 : 8;
  const questions = Array.from({ length: count }, (_, i) => {
    const { others, ...item } = pictureQuestion(kind, i + version * count, request);
    return wantsChoices(request.style, i) ? { ...item, choices: choicesFor(item.answer, others, i + version) } : item;
  });
  // The frame comes from toWorksheet; the picture questions are already finished.
  return { ...toWorksheet({ title: `${text(request.subject)} Test`, questions: [{ q: "x" }] }, request), questions,
    directions: "Look at each picture. Circle the letter or write your answer." };
}

// Gives number problems their multiple choice answers.
function addChoices(sheet, style, version = 0) {
  sheet.questions = sheet.questions.map((item, i) => {
    const right = Number(item.answer);
    if (!wantsChoices(style, i) || item.answer === "" || Number.isNaN(right)) return item;
    return { ...item, choices: choicesFor(item.answer, [right + 1, right > 0 ? right - 1 : right + 3, right + 2, right + 10], i + version) };
  });
  return sheet;
}

// Makes the test match the style the teacher picked. "Some of each" means half have choices.
function matchStyle(questions, style) {
  if (style === "choice") return questions;
  const half = style === "write" ? 0 : Math.ceil(questions.length / 2);
  // Take every other question first (1, 3, 5...), then the rest if we still need more.
  const keep = new Set([0, 1]
    .flatMap((start) => questions.map((_, i) => i).filter((i) => i % 2 === start))
    .filter((i) => questions[i].choices)
    .slice(0, half));
  return questions.map((item, i) => {
    if (keep.has(i)) return item;
    const { choices, ...written } = item;
    return written;
  });
}

// Cleans up a worksheet, whether it came from the AI or from the examples.
function toWorksheet(raw, request) {
  const questions = (Array.isArray(raw?.questions) ? raw.questions : [])
    .map((item, index) => {
      let answer = solve(item?.q) ?? text(item?.answer);
      const q = plainWords(item?.q);
      // The AI gives the wrong answers apart from the right one, so the right one is never left out.
      const given = Array.isArray(item?.wrong) && item.wrong.length ? [answer, ...item.wrong] : item?.choices;
      const choices = (Array.isArray(given) ? given : []).map((c) => text(c).replace(/^[A-D][).]\s+/, ""))
        .filter((c, i, all) => c && all.findIndex((other) => other.toLowerCase() === c.toLowerCase()) === i);
      // "water" and "Water" are the same answer.
      answer = choices.find((c) => c.toLowerCase() === answer.toLowerCase()) ?? answer;
      // Only keep choices if the right answer is one of them.
      if (choices.length < 2 || !choices.includes(answer)) return { q, answer };
      // The AI likes to put the right answer first, so code moves it around.
      const spot = [1, 3, 0, 2][index % 4] % choices.length;
      const mixed = choices.filter((choice) => choice !== answer);
      mixed.splice(spot, 0, answer);
      return { q, answer, choices: mixed };
    })
    .filter((item) => item.q && !NEEDS_PICTURE.test(item.q))
    // The small AI sometimes asks the same question twice.
    .filter((item, i, all) => all.findIndex((other) => other.q.toLowerCase() === item.q.toLowerCase()) === i);
  // Diagram questions take the place of the last written ones, so the test stays the same length.
  const diagrams = diagramQuestions(request);
  if (diagrams.length) questions.splice(Math.max(questions.length - diagrams.length, 1), diagrams.length, ...diagrams);
  if (questions.length === 0) throw new Error("The draft had no questions.");
  return {
    title: text(raw.title) || `${text(request.subject)} Test`,
    subject: text(request.subject),
    grade: text(request.grade),
    goal: text(request.goal),
    standards: text(request.standards),
    directions: text(raw.directions) || "Answer every question. Write your answer on the line.",
    wordBank: (Array.isArray(raw.wordBank) ? raw.wordBank : []).map(text).filter(Boolean),
    questions: matchStyle(questions, request.style),
  };
}

function draftPlan(request, version = 0) {
  let questions = mathProblems(request.goal, version);
  if (questions.length === 0) {
    const ideas = toList(request.notes);
    if (ideas.length === 0) ideas.push(text(request.goal));
    const starts = ["Explain in your own words:", "Give one example of:", "Draw and label:", "Why is this important:"];
    questions = ideas.flatMap((idea) =>
      [0, 1].map((n) => ({ q: `${starts[(n + version) % starts.length]} ${idea}`, answer: "" }))
    );
  }
  return toWorksheet({ title: `${text(request.subject)} Test`, questions }, request);
}

function draftMessage({ kind, child, teacher, notes }, version = 0) {
  const ideas = toList(notes);
  const hello = child
    ? [`Hello ${child}'s family,`, `Dear family of ${child},`]
    : ["Hello families,", "Dear families,"];
  const opening = ["I hope you are doing well. Here is some news from class:", "I wanted to share a few things with you:"];
  const closing = ["Please reply if you have any questions. Thank you!", "Thank you for your support. I am happy to answer questions."];
  const label = { email: "A note", message: "Quick message", update: "Class update" }[kind] || "A note";

  const v = version % 2;
  return {
    subject: `${label}${child ? ` about ${child}` : ""}: ${ideas[0] || "news from class"}`,
    body: [hello[v], "", opening[v], "", ...ideas.map((idea) => `• ${idea}`), "", closing[v], "", text(teacher) || "Your teacher"].join("\n"),
  };
}

function toSlides(raw) {
  const slides = (Array.isArray(raw?.slides) ? raw.slides : [])
    .map((s) => ({ title: text(s?.title), // The AI sometimes writes ":leaf:" instead of a real emoji, so keep only real ones.
      emoji: /\p{Extended_Pictographic}/u.test(text(s?.emoji)) ? [...text(s.emoji)].slice(0, 4).join("") : "⭐", bullets: (Array.isArray(s?.bullets) ? s.bullets : []).map(text).filter(Boolean), tip: text(s?.tip) }))
    .filter((s) => s.title || s.bullets.length);
  if (slides.length === 0) throw new Error("The draft had no slides.");
  // Keep the words on the slide: 2 lines on the first one, 4 on the others.
  slides.forEach((slide, i) => { slide.bullets = slide.bullets.slice(0, i === 0 ? 2 : 4); });
  return slides;
}

function draftSlides({ topic, notes }) {
  const ideas = toList(notes);
  return toSlides({
    slides: [
      { title: topic, emoji: "🎒", bullets: ["Today we will learn together.", "Listen, think, and try it out."] },
      { title: "Today we will", emoji: "🗺️", bullets: ideas.slice(0, 5), tip: "Which one do you know already?" },
      ...ideas.map((idea, i) => ({
        title: `Step ${i + 1}`,
        emoji: ["📌", "✏️", "💡", "👀"][i % 4],
        bullets: [idea, "Watch your teacher show it.", "Tell a partner what you saw.", "Now you try it."],
        tip: `Show a thumbs up when you are ready for: ${idea}`,
      })),
      { title: "Let's review", emoji: "🔁", bullets: ideas.slice(0, 5), tip: "Tell a partner one thing you will remember." },
      { title: "Great work!", emoji: "🎉", bullets: ["What did you learn?", "What was tricky?", "What questions do you have?"] },
    ],
  });
}

// Puts the AI's teaching slides between the ready-made start and end slides.
// The AI only writes the teaching part, so it finishes much sooner.
function frameSlides(request, raw) {
  const frame = draftSlides(request);
  const teaching = toSlides({ slides: [frame[0], ...(Array.isArray(raw?.slides) ? raw.slides : [])] }).slice(1);
  if (teaching.length === 0) throw new Error("The draft had no slides.");
  // Extra slides, only if the AI gave something to put on them.
  const extra = (title, emoji, lines) => {
    const bullets = (Array.isArray(lines) ? lines : []).map(text).filter(Boolean).slice(0, 4);
    return bullets.length ? [{ title, emoji, bullets, tip: "" }] : [];
  };
  return [...frame.slice(0, 2), ...extra("Words to know", "📖", (Array.isArray(raw.words) ? raw.words : [])
    .map((w) => (w?.word && w?.meaning ? `${text(w.word)}: ${text(w.meaning)}` : w?.word ?? w))), ...teaching,
    ...extra("Picture this", "🌍", raw.examples), ...extra("Try it", "🤝", raw.activity),
    ...extra("Quick check", "❓", raw.quiz), ...extra("Think and talk", "💬", raw.talk), ...frame.slice(-2)];
}

// "Seven." and "seven" match, and so do "7" and "07".
// Turns "one hundred and six" into 106, so words and digits can match. Other words give NaN.
function wordNumber(words) {
  const small = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const tens = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  let total = 0;
  let group = 0;
  const parts = words.replace(/\band\b|-/g, " ").trim().split(/\s+/);
  for (const part of parts) {
    if (small.includes(part)) group += small.indexOf(part);
    else if (tens.includes(part)) group += (tens.indexOf(part) + 2) * 10;
    else if (part === "hundred") group = (group || 1) * 100;
    else if (part === "thousand" || part === "million") {
      total += (group || 1) * (part === "thousand" ? 1e3 : 1e6);
      group = 0;
    } else return NaN;
  }
  return total + group;
}

function sameAnswer(a, b) {
  const clean = (v) => text(v).toLowerCase().replace(/[.!,]+$/, "").replace(/\s+/g, " ");
  const x = clean(a);
  const y = clean(b);
  if (!x || !y) return false;
  // "14/16" and "7/8" are the same amount, and so are "1,000" and "thousand".
  const value = (v) => {
    if (/^\d+\s*\/\s*\d+$/.test(v)) return v.split("/")[0] / v.split("/")[1];
    const digits = Number(v.replace(/(\d),(?=\d{3})/g, "$1"));
    return Number.isNaN(digits) ? wordNumber(v) : digits;
  };
  return x === y || (!Number.isNaN(value(x)) && value(x) === value(y));
}

// "3. What is 2?" becomes "What is 2?".
const stripNumber = (question) => text(question).replace(/^\d+\s*[.)]\s+/, "");
const sameQuestion = (a, b) => stripNumber(a).toLowerCase().replace(/\W*_*$/, "") === stripNumber(b).toLowerCase().replace(/\W*_*$/, "");

// Reads a test that was filled in on a computer. The PDF keeps typed answers and drawn circles
// as separate "marks", so code can read them exactly, with no AI.
// Each page is { height, lines: [{ text, x, y }], marks: [{ type, text, rect }] }. y counts from the bottom.
function readFilledTest(pages) {
  const items = [];
  const marks = [];
  let name = "";
  let top = 0; // how far down the whole test this page starts
  for (const { height, lines, marks: found } of pages) {
    let item = null;
    let last = 0;
    for (const line of [...lines].sort((a, b) => b.y - a.y)) {
      const down = top + height - line.y;
      const question = line.text.match(/^(\d+)\.\s*(.+)/);
      const choice = line.text.match(/^([A-D])\.\s*(.+)/);
      if (question) {
        item = { question: question[2], x: line.x, down, choices: [] };
        items.push(item);
      } else if (item && choice) {
        item.choices.push({ text: choice[2], down });
      } else if (item && !item.choices.length && down - last < 22 && line.x >= item.x) {
        item.question += ` ${line.text}`; // a long question goes onto a second line
      } else {
        continue;
      }
      last = down;
    }
    const nameLine = lines.find((line) => /^Name:/.test(line.text));
    for (const mark of found) {
      const down = top + height - (mark.rect[1] + mark.rect[3]) / 2;
      if (nameLine && mark.type === "FreeText" && Math.abs(down - (top + height - nameLine.y)) < 15) name = text(mark.text);
      else marks.push({ ...mark, down });
    }
    top += height;
  }
  for (const item of items) item.written = [];
  for (const mark of marks) {
    // A mark belongs to the last question that starts above it.
    const item = items.findLast((each) => each.down < mark.down);
    if (!item) continue;
    if (mark.type === "FreeText") {
      item.written.push(text(mark.text));
      continue;
    }
    const far = (choice) => Math.abs(choice.down - 4 - mark.down);
    const circled = [...item.choices].sort((a, b) => far(a) - far(b))[0];
    item.written.push(circled && far(circled) < 20 ? circled.text : "(drawn by hand)");
  }
  return { name, items: items.map(({ question, written, choices }) =>
    ({ question, written: [...new Set(written)].join(" and "), choices: choices.map((c) => c.text) })) };
}

// Turns what the AI read from a photo into questions to grade. The answer comes from
// code for number problems, or from the teacher's approved test if the question is on it.
function toGradeItems(raw, approved) {
  const items = (Array.isArray(raw?.items) ? raw.items : [])
    .map((item, index) => {
      // Sometimes the AI copies the written answer into the question too.
      const q = stripNumber(item?.question).replace(/=.*$/, "=");
      const all = approved?.questions ?? [];
      const same = all.filter((other) => sameQuestion(other.q, q));
      const match = all[index] && sameQuestion(all[index].q, q) ? all[index] : same.length === 1 ? same[0] : null;
      const spot = match?.choices?.indexOf(match.answer) ?? -1;
      return { q, written: text(item?.written), answer: solve(q) ?? text(match?.answer), letter: spot >= 0 ? "ABCD"[spot] : "" };
    })
    .filter((item) => item.q);
  if (items.length === 0) throw new Error("No questions found.");
  return items;
}

// "right" and "wrong" are sure. Words can be right in many ways, so a mismatch says "check".
// Splits typed lines like "3 + 4 = 7" or "What do roots drink? water".
// The question ends at the last =, ?, : or |. What comes after it is what was written.
function typedAnswers(typed) {
  return String(typed).split("\n")
    .map((line) => line.trim().match(/^(.*[=?:|])\s*(.*)$/))
    .filter(Boolean)
    .map(([, question, written]) => ({ question: question.replace(/\s*[:|]$/, ""), written }));
}

function markItem({ q, written, answer, letter }) {
  if (sameAnswer(written, answer) || (letter && sameAnswer(written, letter))) return "right";
  return !written || solve(q) !== null ? "wrong" : "check";
}

if (typeof module !== "undefined") {
  module.exports = { toList, solve, mathProblems, toWorksheet, draftPlan, draftMessage, toSlides, draftSlides, frameSlides, pictureKind, pictureTest, addChoices, sameAnswer, toGradeItems, typedAnswers, readFilledTest, markItem };
}
