// Asks our server (server.py) for writing. The server talks to the real AI.
// Never put an AI key in this file: our code is public.

// The online demo on GitHub Pages has no server, so it always uses practice patterns.
const isDemo = location.hostname.endsWith(".github.io");

async function askServer(path, details, practice) {
  if (isDemo) return { practice: true, ...practice() };
  let response, data;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(details),
    });
    data = await response.json();
  } catch {
    throw new Error("I can't reach the app's server. Run python3 server.py, then open http://localhost:1614");
  }
  if (data.practice) return { practice: true, ...practice() };
  if (!response.ok) throw new Error(data.error);
  return { practice: false, ...data };
}

const askForLesson = (details) =>
  askServer("/lesson", details, () => ({ lesson: practiceLesson(details) }));

const askForMessage = ({ student, kind, notes, teacher }) =>
  askServer("/message", { student: student.name, kind, notes, teacher },
    () => ({ text: makeMessage(student, kind, notes, teacher) }));

// A ready-made pattern, used only when the real AI is turned off.
function practiceLesson({ topic, love }) {
  const theme = love || "adventure";
  const add = (a, b) => ({ question: `What is ${a} + ${b}?`, choices: [`${a + b}`, `${a + b + 1}`, `${a + b + 2}`],
    answer: 0, why: `${a} + ${b} = ${a + b}.` });
  return {
    title: `The Great ${theme} Challenge`,
    story: `You are on a ${theme} quest about ${topic}!`,
    learn: "Practice questions are simple adding. Turn on the real AI for questions about your topic.",
    questions: [add(2, 3), add(4, 4), add(6, 1)],
  };
}

// A ready-made message, used only when the real AI is turned off.
function makeMessage(student, kind, notes, teacher) {
  if (kind === "text") {
    return `Hi! This is ${teacher} with a quick note about ${student.name}: ${notes} Thank you!`;
  }
  if (kind === "update") {
    return `Weekly update for ${student.name}'s family

This week:
${notes}

How you can help:
Ask ${student.name} to tell you one thing from school this week.

Thank you,
${teacher}`;
  }
  return `Subject: A note about ${student.name}

Dear family of ${student.name},

I hope you are doing well. I wanted to share this with you:

${notes}

Please reply if you have any questions. Thank you for working with me to help ${student.name} learn.

Warmly,
${teacher}`;
}
