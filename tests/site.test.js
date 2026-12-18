const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const site = path.join(__dirname, "..", "site");

test("every file the home page uses exists", () => {
  const html = fs.readFileSync(path.join(site, "index.html"), "utf8");
  const links = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]);
  assert.ok(links.length > 0, "no files found in index.html");
  for (const link of links) {
    assert.ok(fs.existsSync(path.join(site, link)), `missing file: ${link}`);
  }
});
