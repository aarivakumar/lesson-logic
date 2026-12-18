// Draws the pictures on a test. Each one is an SVG (a drawing made from shapes), so it prints sharp.
function svg(tag, attributes = {}, ...children) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children);
  return element;
}

function drawPicture(p) {
  const ink = { stroke: "#000", "stroke-width": 2 };
  const label = (x, y, words, size = 14) => svg("text", { x, y, "text-anchor": "middle", "font-size": size }, String(words));
  const line = (x1, y1, x2, y2, width = 2) => svg("line", { x1, y1, x2, y2, stroke: "#000", "stroke-width": width });
  const picture = (width, height, parts) =>
    svg("svg", { viewBox: `0 0 ${width} ${height}`, width, class: "picture-q", role: "img", "aria-label": "Picture for this question" }, ...parts);

  if (p.kind === "clock") {
    const hand = (turn, length, width) =>
      line(70, 70, 70 + length * Math.sin(turn * 2 * Math.PI), 70 - length * Math.cos(turn * 2 * Math.PI), width);
    const numbers = Array.from({ length: 12 }, (_, i) =>
      label(70 + 52 * Math.sin((i + 1) * Math.PI / 6), 75 - 52 * Math.cos((i + 1) * Math.PI / 6), i + 1));
    return picture(140, 140, [svg("circle", { cx: 70, cy: 70, r: 66, fill: "#fff", ...ink }), ...numbers,
      hand((p.hour % 12 + p.minute / 60) / 12, 30, 5), hand(p.minute / 60, 44, 2.5), svg("circle", { cx: 70, cy: 70, r: 4 })]);
  }
  if (p.kind === "count") {
    return picture(210, Math.ceil(p.value / 5) * 38 + 4, Array.from({ length: p.value }, (_, i) =>
      svg("circle", { cx: 22 + (i % 5) * 40, cy: 22 + Math.floor(i / 5) * 38, r: 14, fill: "#444" })));
  }
  if (p.kind === "blocks") {
    const square = (x, y) => svg("rect", { x, y, width: 12, height: 12, fill: "#ddd", ...ink });
    const tens = Math.floor(p.value / 10);
    const parts = [];
    for (let t = 0; t < tens; t += 1) for (let i = 0; i < 10; i += 1) parts.push(square(2 + t * 18, 2 + i * 12));
    for (let i = 0; i < p.value % 10; i += 1) parts.push(square(tens * 18 + 14 + (i % 3) * 17, 2 + Math.floor(i / 3) * 17));
    return picture(tens * 18 + 66, 126, parts);
  }
  if (p.kind === "fraction") {
    const width = 240 / p.parts;
    return picture(244, 54, Array.from({ length: p.parts }, (_, i) =>
      svg("rect", { x: 2 + i * width, y: 2, width, height: 48, fill: i < p.shaded ? "#888" : "#fff", ...ink })));
  }
  if (p.kind === "graph") {
    const parts = [line(30, 6, 30, 126), line(30, 126, 232, 126)];
    for (let v = 0; v <= 10; v += 1) parts.push(label(17, 130 - v * 12, v, 10), line(26, 126 - v * 12, 30, 126 - v * 12, 1));
    p.values.forEach((v, i) => parts.push(
      svg("rect", { x: 46 + i * 64, y: 126 - v * 12, width: 40, height: v * 12, fill: "#999", ...ink }),
      label(66 + i * 64, 144, p.names[i], 12)));
    return picture(236, 150, parts);
  }
  if (p.kind === "line") {
    const parts = [line(8, 30, 292, 30)];
    for (let i = 0; i <= 10; i += 1) {
      parts.push(line(20 + i * 26, 22, 20 + i * 26, 38));
      if (i === 0 || i === 1) parts.push(label(20 + i * 26, 56, p.start + i));
    }
    parts.push(svg("circle", { cx: 20 + p.mark * 26, cy: 30, r: 8 }));
    return picture(300, 62, parts);
  }
  if (p.kind === "shape") {
    const style = { fill: "#fff", ...ink, "stroke-width": 3 };
    const corners = { triangle: 3, pentagon: 5, hexagon: 6 }[p.shape];
    let shape;
    if (p.shape === "circle") shape = svg("circle", { cx: 70, cy: 55, r: 48, ...style });
    else if (p.shape === "square") shape = svg("rect", { x: 25, y: 10, width: 90, height: 90, ...style });
    else if (p.shape === "rectangle") shape = svg("rect", { x: 8, y: 25, width: 124, height: 62, ...style });
    else shape = svg("polygon", { points: Array.from({ length: corners }, (_, i) =>
      `${70 + 52 * Math.sin(i * 2 * Math.PI / corners)},${58 - 52 * Math.cos(i * 2 * Math.PI / corners)}`).join(" "), ...style });
    return picture(140, 112, [shape]);
  }
  // Block diagram: boxes joined by arrows.
  const parts = [];
  p.steps.forEach((step, i) => {
    const x = 4 + i * 128;
    parts.push(svg("rect", { x, y: 4, width: 104, height: 44, rx: 6, fill: "#fff", ...ink }), label(x + 52, 31, step, step === "?" ? 22 : 13));
    if (i < p.steps.length - 1) parts.push(line(x + 104, 26, x + 122, 26), svg("path", { d: `M${x + 128} 26l-9-6v12z` }));
  });
  return picture(p.steps.length * 128, 52, parts);
}
