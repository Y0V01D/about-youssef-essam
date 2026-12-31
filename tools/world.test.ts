// Run: npm test
import { stations } from "../src/world/stations.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { runCommand } from "../src/world/commands.ts";
import { arrange, SIZE, type Item } from "../src/world/layout.ts";

test("objects stay in the room and never overlap, at any screen size", () => {
  for (let vw = 320; vw <= 3840; vw += 7)
    for (const vh of [560, 700, 900, 1080, 1440, 2160]) {
      const room = arrange(vw, vh);
      const spots = (Object.entries(room.x) as [Item, number][]).map(([i, x]) => [x, x + SIZE[i][0]]).sort((a, b) => a[0] - b[0]);
      const at = `${vw}x${vh}`;
      assert.ok(spots[0][0] >= 0 && spots.at(-1)![1] <= room.w, `outside at ${at}`);
      spots.slice(1).forEach((s, i) => assert.ok(s[0] >= spots[i][1] - 1, `overlap at ${at}`));
      if (room.board) assert.ok(room.board.x + room.board.w <= room.x.bookshelf!, `board overlap at ${at}`);
    }
});

test("every terminal command answers", () => {
  for (const c of ["help", "about", "projects", "skills", "experience", "contact", "github", " HELP "]) assert.ok(runCommand(c)!.length > 0, c);
  assert.match(runCommand("projcts")![0].text, /Did you mean projects/);
  assert.match(runCommand("constructor")![0].text, /not a command/);
  assert.equal(runCommand("clear"), null);
  assert.deepEqual(runCommand(""), []);
});

test("the wall decorations of one floor never repeat", async () => {
  const { pile } = await import("../src/world/pile.ts");
  assert.equal(new Set(pile).size, 30);
});

test("the dashboard refuses broken content", async () => {
  const { getContent, isContent, problems } = await import("../src/data/portfolio.ts");
  const good = getContent();
  assert.ok(isContent(good));
  assert.deepEqual(problems(good), []);
  assert.ok(!isContent(null));
  assert.ok(!isContent({ ...good, skills: [{ name: "x" }] }));
  assert.ok(!isContent({ ...good, projects: [null] }));
  assert.equal(problems({ ...good, profile: { ...good.profile, github: "javascript:alert(1)" } }).length, 1);
  assert.ok(isContent({ ...good, profile: { ...good.profile, resume: "data:application/pdf;base64,JVBERi0=" } }));
  assert.ok(!isContent({ ...good, profile: { ...good.profile, resume: 1 } }));
  assert.equal(problems({ ...good, profile: { ...good.profile, resume: "data:text/html,x" } }).length, 1);
});

test("every object on the floors has something to say", async () => {
  const { getContent } = await import("../src/data/portfolio.ts");
  const c = getContent();
  const bare = { ...c, projects: [], experience: { ...c.experience, work: [] } };
  for (const [name, { text }] of Object.entries(stations))
    for (const content of [c, bare]) {
      const said = typeof text === "function" ? text(content) : text;
      assert.ok(said && !said.includes("undefined"), name);
    }
});
