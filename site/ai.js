// Talks to Ollama, a free program that runs AI models on the teacher's own computer.
// Nothing is sent to the internet, and there is no key or password.
const OLLAMA = "http://localhost:11434";
let localModels = [];

const $ = (id) => document.getElementById(id);

async function findModels() {
  try {
    const reply = await fetch(`${OLLAMA}/api/tags`, { signal: AbortSignal.timeout(3000) });
    // Skip "cloud" models: they would send information off this computer.
    localModels = (await reply.json()).models.filter((m) => !m.remote_host && !m.name.includes("cloud"));
  } catch {
    localModels = [];
  }
  const picker = $("model");
  picker.replaceChildren(
    ...localModels.filter((m) => !m.name.startsWith("lessonlogic-")).map((m) => new Option(m.name.startsWith("gemma3") && localModels.some((o) => o.name.startsWith("lessonlogic-"))
      ? "Logi LLM + Logi VLM" : `${m.name} (on this computer)`, m.name)),
    new Option("Example drafts (no AI)", "")
  );
  // gemma3 can also read pictures, so pick it first.
  const best = localModels.find((m) => m.name.startsWith("gemma3")) || localModels.find((m) => !m.name.startsWith("lessonlogic-"));
  picker.value = best ? best.name : "";
  $("model-help").hidden = localModels.length > 0;
  warmUp();
}

// Loads the model before it is needed, so the first draft starts sooner.
function warmUp() {
  if (!$("model").value) return;
  fetch(`${OLLAMA}/api/generate`, {
    method: "POST",
    body: JSON.stringify({ model: $("model").value, keep_alive: "30m" }),
  }).catch(() => {});
}

const canReadPictures = () =>
  Boolean(localModels.find((m) => m.name === $("model").value)?.capabilities?.includes("vision"));

// Each tool has its own specialist model (made by scripts/make-models.sh).
const SPECIALISTS = { plans: "test", parents: "parent", slides: "slides", grader: "grader" };
function modelFor(tool) {
  const picked = $("model").value;
  const special = `lessonlogic-${SPECIALISTS[tool]}:latest`;
  // The specialists are built from gemma3. If the teacher picks another model, use that one.
  return picked.startsWith("gemma3") && localModels.some((m) => m.name === special) ? special : picked;
}

// The name the teacher sees. Logi VLM reads pictures, Logi LLM writes words.
function logiName(tool) {
  const used = modelFor(tool);
  if (!used.startsWith("lessonlogic-")) return used;
  return tool === "grader" ? "Logi VLM" : "Logi LLM";
}

// Asks the model, and makes it answer in the shape we want.
async function askModel(prompt, shape, images, temperature = 0.4, tool = activeTab) {
  const reply = await fetch(`${OLLAMA}/api/chat`, {
    method: "POST",
    body: JSON.stringify({
      model: modelFor(tool),
      messages: [{ role: "user", content: prompt, images }],
      format: shape,
      stream: false,
      keep_alive: "30m",
      options: { temperature },
    }),
    signal: AbortSignal.timeout(600000),
  });
  if (!reply.ok) throw new Error(`The model answered with error ${reply.status}.`);
  return JSON.parse((await reply.json()).message.content);
}

const str = { type: "string" };
const list = (items) => ({ type: "array", items });
const object = (properties) => ({ type: "object", properties, required: Object.keys(properties) });

// Uses the model if one is picked. If it fails, uses the example draft and says so.
async function makeDraft({ button, status, prompt, shape, clean, example }) {
  if (!$("model").value) {
    status.textContent = "Example draft (no AI).";
    logiWork("Writing it now…");
    setTimeout(logiDone, 4500);
    return example();
  }
  button.disabled = true;
  logiWork("I'm making it now…");
  // Count the seconds, so the teacher can see it is still working.
  let seconds = 0;
  const tick = () => {
    status.textContent = `⏳ The AI is writing… ${seconds++} seconds. This can take 1 to 2 minutes.`;
  };
  tick();
  const timer = setInterval(tick, 1000);
  try {
    const used = logiName(activeTab); // remember it before waiting
    const result = clean(await askModel(prompt, shape));
    status.textContent = `AI draft by ${used}. Check every fact and answer before you use it.`;
    logiDone("Done! Please check it.");
    return result;
  } catch (error) {
    console.warn(error);
    status.textContent = "The AI did not work this time, so this is an example draft.";
    logiDone("Done, but only an example. The AI did not work.");
    return example();
  } finally {
    clearInterval(timer);
    button.disabled = false;
  }
}
