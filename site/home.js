// Home page: Logi, our own 3D robot helper, shows what each tool does.
// Drawn with three.js (a free 3D library in site/vendor/). Nothing loads from the internet.
const LOGI = {
  plans: ["📝", "I'll write a test. Number facts are ready right away!"],
  parents: ["✉️", "Tell me the news. I'll draft a kind note for families."],
  slides: ["🖥️", "Give me your ideas. I'll turn them into slides."],
  grader: ["✅", "I can't grade worksheets yet. I'm still learning to read them."],
};
let holdUp = () => {}; // set once the 3D robot is ready

for (const card of document.querySelectorAll(".tool")) {
  const [prop, words] = LOGI[card.dataset.tool];
  const show = () => {
    $("says").textContent = words;
    holdUp(prop);
  };
  card.addEventListener("pointerenter", show);
  card.addEventListener("focus", show);
  card.addEventListener("click", () => $(`tab-${card.dataset.tool}`).click());
}

// --- Logi's window: next to the form, where Logi makes what you asked for ---
let working = false;
let jobKind = ""; // which tool Logi is working for
let jobs = 0;
let hideTimer;
let dropProp = () => {};

function logiWork(words) {
  jobs += 1;
  working = true;
  jobKind = activeTab;
  if (jobKind === "slides") words = "Making your slides on my computer…";
  clearTimeout(hideTimer);
  $("maker").classList.remove("resting");
  placeMaker();
  $("maker").scrollIntoView({ block: "nearest" });
  $("maker-says").textContent = words;
  dropProp();
}

// On a tool page Logi sits next to the form. On the home page he goes back to the top.
function placeMaker() {
  const spot = $(activeTab).querySelector(".output");
  const logi = $("logi");
  $("maker").hidden = !spot;
  if (spot) {
    spot.before($("maker"));
    if (logi) $("maker-stage").append(logi);
    if ($("maker").classList.contains("resting")) $("maker-says").textContent = LOGI[activeTab][1];
  } else if (logi) {
    document.querySelector(".hero").prepend(logi);
  }
}
// If the teacher switches tools while Logi is busy, Logi comes too.
for (const name of TABS) $(`tab-${name}`).addEventListener("click", placeMaker);

function logiDone(words = "Done!") {
  jobs = Math.max(jobs - 1, 0);
  if (jobs) return;
  working = false;
  $("maker-says").textContent = words;
  holdUp(words.startsWith("Done") ? "✅" : "🤔");
  hideTimer = setTimeout(closeMaker, 5000);
}

// The job is over, so Logi rests.
function closeMaker() {
  $("maker").classList.add("resting");
  if (activeTab !== "home") $("maker-says").textContent = LOGI[activeTab][1];
  dropProp();
}
$("maker-close").addEventListener("click", closeMaker);

async function buildLogi() {
  const THREE = await import("./vendor/three.module.min.js");
  const canvas = $("logi");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 2.8, 14.4);
  camera.lookAt(0, 2.35, 0);

  scene.add(new THREE.HemisphereLight("#ffffff", "#8a93b8", 1.6));

  const sun = new THREE.DirectionalLight("#ffffff", 1.6);
  sun.position.set(1, 10, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 6;
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.18 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Cartoon paint: only a few shades, like a drawing.
  const shades = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat);
  shades.needsUpdate = true;
  const paint = (color) => new THREE.MeshToonMaterial({ color, gradientMap: shades });
  // The outline is the same shape, a bit bigger, showing only its back side.
  const outline = new THREE.MeshBasicMaterial({ color: "#101b2d", side: THREE.BackSide });
  outline.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\ntransformed += normalize(normal) * 0.035;");
  };
  const white = paint("#ffffff");
  const blue = paint("#2f7bf0");
  const orange = paint("#ffbd59");
  const navy = paint("#26365c");
  const metal = paint("#b9c4da");
  const dark = new THREE.MeshBasicMaterial({ color: "#101b2d" });

  // Makes one part of the robot and puts it in place.
  function part(parent, geometry, material, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    if (material.isMeshToonMaterial) mesh.add(new THREE.Mesh(geometry, outline));
    parent.add(mesh);
    return mesh;
  }
  const ball = (r) => new THREE.SphereGeometry(r, 48, 32);
  const rod = (top, bottom, h) => new THREE.CylinderGeometry(top, bottom, h, 40);
  const pill = (r, length) => new THREE.CapsuleGeometry(r, length, 12, 32);
  const group = (parent, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  const robot = group(scene, 0, 0, 0);
  for (const side of [-1, 1]) {
    part(robot, pill(0.2, 0.45), metal, side * 0.38, 0.55, 0);
    part(robot, ball(0.34), navy, side * 0.4, 0.2, 0.1).scale.set(1, 0.6, 1.35);
  }
  const body = part(robot, pill(0.72, 0.45), blue, 0, 1.35, 0);
  body.scale.z = 0.85;
  // The "L" on the chest, like our logo.
  part(robot, new THREE.BoxGeometry(0.13, 0.55, 0.08), orange, -0.12, 1.4, 0.62);
  part(robot, new THREE.BoxGeometry(0.37, 0.13, 0.08), orange, 0, 1.19, 0.62);
  part(robot, rod(0.22, 0.28, 0.3), metal, 0, 2.15, 0);

  const head = group(robot, 0, 2.95, 0);
  part(head, ball(1), white).scale.set(1.12, 0.85, 0.95);
  head.scale.setScalar(1.13);
  part(head, ball(0.82), paint("#fff0d8"), 0, -0.04, 0.3).scale.set(1.12, 0.78, 0.86);
  const pupils = [];
  const shine = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const eyes = [-0.3, 0.3].map((x) => {
    const eye = group(head, x, 0.07, 1.02);
    part(eye, ball(0.23), dark).scale.set(0.92, 1.12, 0.3);
    part(eye, ball(0.195), shine, 0, 0, 0.035).scale.set(0.92, 1.12, 0.3);
    const pupil = group(eye, 0, 0, 0.09);
    part(pupil, ball(0.13), dark).scale.z = 0.3;
    part(pupil, ball(0.045), shine, 0.05, 0.05, 0.04);
    pupils.push(pupil);
    return eye;
  });
  const mouth = part(head, new THREE.TorusGeometry(0.15, 0.032, 12, 32, Math.PI), dark, 0, -0.25, 1.02);
  mouth.rotation.z = Math.PI;
  for (const side of [-1, 1]) {
    part(head, rod(0.27, 0.27, 0.18), orange, side * 1.1, 0, 0).rotation.z = Math.PI / 2;
    part(head, rod(0.14, 0.14, 0.24), metal, side * 1.14, 0, 0).rotation.z = Math.PI / 2;
  }

  // Happy ^ ^ eyes, rosy cheeks and a shine in each eye.
  const happyEyes = [-0.3, 0.3].map((x) => part(head, new THREE.TorusGeometry(0.17, 0.05, 12, 32, Math.PI), dark, x, 0.04, 1.08));
  const blush = new THREE.MeshBasicMaterial({ color: "#ff8fa8", transparent: true, opacity: 0.85 });
  for (const side of [-1, 1]) part(head, ball(0.09), blush, side * 0.6, -0.22, 0.88).scale.set(1.3, 0.7, 0.4);

  // Little eyebrows.
  const brows = [-1, 1].map((side) => {
    const brow = part(head, pill(0.028, 0.18), dark, side * 0.32, 0.41, 0.99);
    brow.rotation.z = Math.PI / 2 - side * 0.12;
    return brow;
  });

  // A bouncy antenna with a light on top.
  const antenna = group(head, -0.62, 0.66, 0);
  part(antenna, rod(0.025, 0.035, 0.5), metal, 0, 0.25, 0);
  const bulbPaint = new THREE.MeshBasicMaterial({ color: "#ffbd59", toneMapped: false });
  const bulb = part(antenna, ball(0.12), bulbPaint, 0, 0.55, 0);

  // Neck ring, belt and a heart light under the "L".
  part(robot, new THREE.TorusGeometry(0.3, 0.07, 16, 48), orange, 0, 2.08, 0).rotation.x = Math.PI / 2;
  const belt = part(robot, new THREE.TorusGeometry(0.71, 0.06, 16, 64), metal, 0, 1.02, 0);
  belt.rotation.x = Math.PI / 2;
  belt.scale.y = 0.85;
  const heart = part(robot, ball(0.07), new THREE.MeshBasicMaterial({ color: "#8fe3ff" }), 0, 0.84, 0.54);

  const cap = group(head, 0, 0.78, 0);
  part(cap, rod(0.55, 0.62, 0.3), navy);
  part(cap, new THREE.BoxGeometry(1.55, 0.09, 1.55), navy, 0, 0.2, 0).rotation.y = Math.PI / 4;
  part(cap, ball(0.09), orange, 0, 0.27, 0);
  const tassel = group(cap, 0.95, 0.2, 0);
  part(cap, new THREE.BoxGeometry(0.95, 0.025, 0.025), orange, 0.48, 0.26, 0);
  part(tassel, rod(0.018, 0.018, 0.55), orange, 0, -0.27, 0);
  part(tassel, rod(0.04, 0.1, 0.24), orange, 0, -0.62, 0);

  // Each arm turns at the shoulder.
  const [leftArm, rightArm] = [-1, 1].map((side) => {
    const arm = group(robot, side * 0.82, 1.7, 0);
    part(arm, ball(0.22), metal);
    part(arm, pill(0.15, 0.6), white, 0, -0.5, 0);
    part(arm, rod(0.19, 0.19, 0.12), blue, 0, -0.84, 0);
    part(arm, ball(0.21), white, 0, -1.04, 0);
    for (const x of [-0.11, 0, 0.11]) part(arm, pill(0.05, 0.13), white, x, -1.25, 0.02);
    part(arm, pill(0.055, 0.1), white, -side * 0.2, -1.05, 0.08).rotation.z = -side * 0.9;
    return arm;
  });

  // The thing Logi holds up: a picture that always faces the teacher.
  const prop = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true }));
  prop.position.set(1.95, 2.05, 0.4);
  prop.scale.set(0, 0, 1);
  scene.add(prop);
  let propSize = 0;
  holdUp = (emoji) => {
    const picture = document.createElement("canvas");
    picture.width = picture.height = 128;
    const pen = picture.getContext("2d");
    pen.font = "100px sans-serif";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(emoji, 64, 70);
    prop.material.map?.dispose();
    prop.material.map = new THREE.CanvasTexture(picture);
    prop.material.map.colorSpace = THREE.SRGBColorSpace;
    prop.material.needsUpdate = true;
    propSize = 1;
  };

  dropProp = () => {
    propSize = 0;
    prop.scale.set(0, 0, 1);
  };

  // A desk and a paper that fills up with writing while Logi works.
  const desk = group(scene, 0, 0, 1.25);
  part(desk, new THREE.BoxGeometry(2.6, 0.12, 1), paint("#c98f52"), 0, 0.95, 0);
  for (const side of [-1, 1]) part(desk, rod(0.07, 0.07, 0.9), metal, side * 1.15, 0.45, 0);
  const page = document.createElement("canvas");
  page.width = 256;
  page.height = 192;
  const ink = page.getContext("2d");
  ink.fillStyle = "#fff";
  ink.fillRect(0, 0, 256, 192);
  const pageTexture = new THREE.CanvasTexture(page);
  const paper = part(desk, new THREE.PlaneGeometry(1.6, 1.12), new THREE.MeshBasicMaterial({ map: pageTexture, toneMapped: false, transparent: true }), 0, 1.43, 0);
  pageTexture.colorSpace = THREE.SRGBColorSpace;
  paper.rotation.x = -0.9;
  const paperHome = paper.position.clone();
  const pencil = group(desk, 0, 1.4, 0.3);
  part(pencil, rod(0.045, 0.045, 0.5), orange, 0, 0.1, 0);
  part(pencil, new THREE.ConeGeometry(0.045, 0.12, 16), navy, 0, -0.21, 0).rotation.z = Math.PI;

  // Logi's handwriting: loopy lines that show up right under the pencil tip.
  const WRITE = 3.2; // seconds to fill one page
  const FLY = 1.2; // seconds for the page to slide off the desk
  const LINES = [150, 210, 190, 215, 120]; // how long each line of writing is
  const total = LINES.reduce((sum, length) => sum + length, 0);
  function penAt(distance) {
    let row = 0;
    while (row < LINES.length - 1 && distance > LINES[row]) distance -= LINES[row++];
    const gap = distance % 46 > 37; // a space between words
    const line = 34 + row * 32;
    return { x: 22 + distance + Math.sin(distance * 0.7) * 3, y: line + Math.cos(distance * 0.55) * 7, line, row, gap };
  }
  let written = 0; // how far the writing has got
  function newPage() {
    ink.fillStyle = "#fff";
    ink.fillRect(0, 0, 256, 192);
    ink.strokeStyle = "#101b2d";
    ink.lineWidth = 6;
    ink.strokeRect(0, 0, 256, 192);
    ink.strokeStyle = "#1f5fc4";
    ink.lineWidth = 4;
    ink.lineCap = "round";
    written = 0;
    pageTexture.needsUpdate = true;
  }
  function writeTo(distance) {
    while (written < distance) {
      const from = penAt(written);
      written = Math.min(written + 1, distance); // tiny steps make round loops
      const to = penAt(written);
      if (to.row !== from.row || to.gap) continue;
      ink.beginPath();
      ink.moveTo(from.x, from.y);
      ink.lineTo(to.x, to.y);
      ink.stroke();
      pageTexture.needsUpdate = true;
    }
  }
  newPage();

  // For slideshows, Logi uses a computer: a screen facing you, and a keyboard.
  const computer = group(desk, 0, 0, 0);
  const keyboard = part(computer, new THREE.BoxGeometry(0.85, 0.06, 0.4), metal, -0.1, 1.05, -0.05);
  for (let row = 0; row < 3; row += 1) {
    for (let key = 0; key < 8; key += 1) part(keyboard, new THREE.BoxGeometry(0.07, 0.03, 0.08), white, -0.33 + key * 0.095, 0.04, -0.11 + row * 0.11);
  }
  const monitor = group(computer, 0.85, 1.01, 0.2);
  monitor.rotation.y = -0.3;
  part(monitor, rod(0.16, 0.2, 0.05), metal, 0, 0.02, 0);
  part(monitor, rod(0.04, 0.04, 0.22), metal, 0, 0.13, 0);
  part(monitor, new THREE.BoxGeometry(1.06, 0.74, 0.07), navy, 0, 0.6, 0);
  const picture = document.createElement("canvas");
  picture.width = 256;
  picture.height = 176;
  const pen = picture.getContext("2d");
  pen.fillStyle = "#fff3d6";
  pen.fillRect(0, 0, 256, 176);
  pen.fillStyle = "#1f5fc4";
  pen.fillRect(20, 22, 160, 26);
  for (const y of [70, 98, 126]) pen.fillRect(20, y, 130, 12);
  pen.fillStyle = "#ffbd59";
  pen.beginPath();
  pen.arc(208, 108, 30, 0, Math.PI * 2);
  pen.fill();
  const screen = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(picture), toneMapped: false });
  screen.map.colorSpace = THREE.SRGBColorSpace;
  part(monitor, new THREE.PlaneGeometry(0.96, 0.64), screen, 0, 0.6, 0.041);


  // Only Logi's head and eyes follow the mouse (or a finger). The rest stays still.
  const mouse = { x: 0, y: 0 };
  window.addEventListener("pointermove", (event) => {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    mouse.x = Math.max(-1, Math.min(1, (event.clientX - box.x - box.width / 2) / 400));
    mouse.y = Math.max(-1, Math.min(1, (event.clientY - box.y - box.height / 2) / 400));
  });
  // Click Logi (or press Enter on him) and he waves and smiles.
  let waveUntil = 0;
  const wave = () => { if (!working) waveUntil = clock.elapsedTime + 2; };
  canvas.tabIndex = 0;
  canvas.style.cursor = "pointer";
  canvas.addEventListener("click", wave);
  canvas.addEventListener("keydown", (event) => { if (event.key === "Enter") wave(); });

  // The pose changes too: resting, writing, waving, or finished.
  const calm = matchMedia("(prefers-reduced-motion: reduce)"); // some people want less movement
  const clock = new THREE.Clock();
  let pageTime = 0; // where we are in writing one page
  let wasWorking = false;
  const down = new THREE.Vector3(0, -1, 0);
  const tip = new THREE.Vector3();
  const reach = new THREE.Vector3();
  const hand = new THREE.Vector3(0.75, 1.03, 0); // where the pencil is now
  const aim = new THREE.Quaternion();
  renderer.setAnimationLoop(() => {
    const step = Math.min(clock.getDelta(), 0.1);
    const now = clock.elapsedTime;
    const width = canvas.clientWidth;
    if (!width) return; // another tool is open, so don't waste power drawing
    if (canvas.width !== Math.floor(width * renderer.getPixelRatio())) {
      renderer.setSize(width, canvas.clientHeight, false);
      camera.aspect = width / canvas.clientHeight;
      camera.updateProjectionMatrix();
    }
    const resting = $("maker").classList.contains("resting");
    const done = !working && !resting;
    const slides = jobKind === "slides";
    const move = calm.matches ? 0 : 1;
    const waving = !working && now < waveUntil;
    const happy = done || waving;

    // Write a page, slide it off, and start a new one if Logi is still busy.
    if (working && !wasWorking) { pageTime = 0; newPage(); }
    wasWorking = working;
    if (resting) pageTime = WRITE + FLY;
    const busyPage = !slides && pageTime < WRITE + FLY && !resting;
    if (working || busyPage) pageTime += step * (!working && pageTime < WRITE ? 2 : 1); // hurry to finish
    if (working && pageTime >= WRITE + FLY) { pageTime = 0; newPage(); }
    writeTo(Math.min(pageTime / WRITE, 1) * total);
    const writing = !slides && (working || busyPage) && pageTime < WRITE;
    const slid = Math.max(0, Math.min((pageTime - WRITE) / FLY, 1));
    const flying = slid * slid * (3 - 2 * slid); // start gently, end gently

    desk.visible = working || busyPage;
    computer.visible = slides;
    paper.visible = !slides && flying < 1;
    pencil.visible = !slides;
    paper.position.copy(paperHome).add(reach.set(-2.4 * flying * move, 0.5 * flying * move, 0));
    paper.rotation.z = flying * 0.6 * move;
    paper.material.opacity = Math.min(1 - flying, pageTime / 0.3, 1); // fade in, fade out

    // Blink now and then.
    const blink = move && now % 3.5 < 0.14 ? 0.1 : 1;
    for (const eye of eyes) { eye.visible = !happy; eye.scale.y = blink; }
    for (const eye of happyEyes) eye.visible = happy;
    for (const brow of brows) brow.position.y = happy ? 0.47 : 0.41;
    mouth.scale.setScalar(happy ? 1.35 : 1);

    // Gentle breathing, a wiggly antenna and a swinging tassel.
    head.position.y = 2.95 + Math.sin(now * 2) * 0.03 * move;
    antenna.rotation.z = Math.sin(now * 3) * 0.12 * move;
    tassel.rotation.z = Math.sin(now * 2.4) * 0.18 * move;
    heart.scale.setScalar(1 + Math.sin(now * 4) * 0.18 * move);
    robot.position.y = done ? Math.abs(Math.sin(now * 6)) * 0.12 * move : 0; // happy hop

    // The pencil follows the writing, and Logi's hand holds the pencil.
    const at = penAt(written);
    tip.set((at.x / 256 - 0.5) * 1.6, (0.5 - at.line / 192) * 1.12, 0.01).applyEuler(paper.rotation).add(paperHome);
    if (!writing) tip.set(0.75, 1.03, 0);
    pencil.position.copy(tip);
    pencil.position.x += writing ? 0.23 : 0; // held from the side, so the words show
    pencil.position.y += writing ? 0.16 : 0.04;
    // Glide there instead of jumping, even when starting a new line.
    const ease = 1 - Math.exp(-step * 14);
    hand.lerp(pencil.position, ease);
    pencil.position.copy(hand);
    pencil.position.y += writing ? Math.sin(now * 11) * 0.012 * move : 0;
    pencil.rotation.z += ((writing ? -0.95 : -Math.PI / 2) - pencil.rotation.z) * ease;

    head.rotation.y = writing ? (at.x / 256 - 0.5) * 0.3 : mouse.x * 0.55;
    head.rotation.x = writing ? 0.28 : (working ? 0.15 : 0) + mouse.y * 0.3;
    for (const pupil of pupils) pupil.position.set(writing ? (at.x / 256 - 0.5) * 0.1 : mouse.x * 0.07, writing ? -0.07 : -mouse.y * 0.08, pupil.position.z);

    // Arms: writing, typing, holding something up, or resting.
    const typing = working && slides;
    const tap = typing ? Math.sin(now * 14) * 0.09 * move : 0;
    leftArm.rotation.set(working ? -1.1 - tap : 0, 0, working ? 0.1 : -0.25);
    let stretch = 1;
    if (writing) {
      reach.copy(pencil.position).add(desk.position).sub(rightArm.position);
      reach.x += 0.12;
      stretch = reach.length() / 1.12; // a stretchy cartoon arm
      aim.setFromUnitVectors(down, reach.normalize());
    } else {
      aim.setFromEuler(new THREE.Euler(typing ? -1.1 + tap : 0, 0, typing ? -0.1 : propSize ? 1.7 + Math.sin(now * 5) * 0.08 * move : 0.25));
    }
    if (waving) aim.setFromEuler(new THREE.Euler(0, 0, 2.5 + Math.sin(now * 10) * 0.35 * move)); // hand up, side to side
    rightArm.quaternion.slerp(aim, ease);
    rightArm.scale.y += (stretch - rightArm.scale.y) * ease;
    prop.scale.set(waving ? 0 : propSize, waving ? 0 : propSize, 1); // empty hand while waving
    camera.position.z = resting ? 14.4 : 10.6;
    renderer.render(scene, camera);
  });
}

// If this computer can't draw 3D, show our logo instead. The tool cards still work.
buildLogi().catch((error) => {
  console.warn(error);
  $("logi").replaceWith(Object.assign(document.createElement("img"), { src: "logo.png", alt: "Lesson Logic", className: "logo" }));
});
