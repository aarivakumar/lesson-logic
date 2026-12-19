// The AI runs inside the web page (WebLLM). Nothing to install, and no key or password.
// What the teacher types stays on their computer. It only downloads if the teacher asks.
const BIG_MODEL = "Qwen2.5-3B-Instruct-q4f16_1-MLC"; // made fewer mistakes in our test
const SMALL_MODEL = "Qwen2.5-1.5B-Instruct-q4f32_1-MLC"; // for Chromebooks and older computers
// The big one needs a newer graphics chip (shader-f16) and more memory than most Chromebooks have.
const pickModel = (adapter) =>
  adapter.features.has("shader-f16") && !/CrOS/.test(navigator.userAgent) ? BIG_MODEL : SMALL_MODEL;
let browserAI = null; // ready after the download

const $ = (id) => document.getElementById(id);

// Phones and tablets don't have enough room for this AI, so we don't offer the download there.
const onPhone = /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); // newer iPads say "Mac"

// Fills the "Drafts written by" list.
function findModels() {
  $("model").replaceChildren(
    ...(browserAI ? [new Option("AI in this browser", "browser")] : []),
    new Option("Example drafts (no AI)", "")
  );
  $("model").value = browserAI ? "browser" : "";
}

// Grading needs an AI that can read pictures. The browser AI can't yet.
const canReadPictures = () => false;
const logiName = () => "the AI in this browser";

// Asks the AI, and makes it answer in the shape we want.
async function askModel(prompt, shape, images, temperature = 0.4) {
  const answer = await browserAI.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object", schema: JSON.stringify(shape) },
    temperature,
    max_tokens: 4000, // enough room for a 16-question test
  });
  return JSON.parse(answer.choices[0].message.content);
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
    status.textContent = `⏳ The AI is writing… ${seconds++} seconds. This can take a few minutes.`;
  };
  tick();
  const timer = setInterval(tick, 1000);
  try {
    const used = logiName();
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

// "Get the AI" button: downloads the small model once. The browser keeps a copy.
async function getBrowserAI() {
  const button = $("browser-ai");
  const status = $("browser-ai-status");
  button.disabled = true;
  status.textContent = "Checking this computer…";
  try {
    const adapter = await navigator.gpu?.requestAdapter();
    if (!adapter) {
      status.textContent = "Sorry, this browser cannot run the AI (it has no WebGPU). Example drafts still work.";
      return;
    }
    const { CreateMLCEngine } = await import("./vendor/web-llm.js");
    const model = pickModel(adapter);
    browserAI = await CreateMLCEngine(model, {
      initProgressCallback: ({ progress }) => {
        status.textContent = `Getting the AI ready… ${Math.round(progress * 100)}%`;
      },
    });
    await findModels();
    $("model").value = "browser";
    button.hidden = true;
    localStorage.setItem("aiSaved", model); // remember for next time
    navigator.storage?.persist?.(); // ask the browser not to delete the saved AI
    status.textContent = "Ready! Check everything it writes.";
  } catch (error) {
    console.warn(error);
    status.textContent = `The AI did not load. The reason: ${String(error?.message || error).slice(0, 200)}`;
  } finally {
    button.disabled = false;
  }
}
$("browser-ai").addEventListener("click", getBrowserAI);

// If the AI was downloaded before, get it ready without asking the teacher to click again.
async function loadSavedAI() {
  if (onPhone || !localStorage.getItem("aiSaved")) return;
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter || localStorage.getItem("aiSaved") !== pickModel(adapter)) return;
  const { hasModelInCache } = await import("./vendor/web-llm.js");
  // If the browser deleted it, wait for a click. We never download without asking.
  if (await hasModelInCache(pickModel(adapter))) await getBrowserAI();
}
loadSavedAI().catch((error) => console.warn(error));

if (onPhone) {
  $("browser-ai").hidden = true;
  $("browser-ai-status").textContent = "AI needs a computer. Example drafts still work here.";
}
