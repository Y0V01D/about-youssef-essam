// Run: npm test
import assert from "node:assert/strict";
import test from "node:test";
import { direction, parse, slugOf } from "../src/app/route.ts";
import { getContent, isContent, problems } from "../src/data/portfolio.ts";

test("every address opens a screen", () => {
  assert.deepEqual(parse(""), { tab: "home" });
  assert.deepEqual(parse("#skills"), { tab: "skills" });
  assert.deepEqual(parse("#about"), { tab: "home" });
  assert.deepEqual(parse("#skills/x"), { tab: "skills" });
  assert.deepEqual(parse("#projects/%"), { tab: "projects", slug: "%" });
  for (const name of ["Mwsla", "My App 2!", "مواصلة"]) {
    const slug = slugOf({ name });
    assert.deepEqual(parse(`#projects/${encodeURIComponent(slug)}`), { tab: "projects", slug });
  }
});

test("a project slides in, and back out", () => {
  const list = parse("#projects");
  const open = parse("#projects/xam");
  assert.equal(direction(list, open), 1);
  assert.equal(direction(open, list), -1);
  assert.equal(direction(open, parse("#home")), 0);
});

test("the dashboard refuses broken content", () => {
  const good = getContent();
  assert.ok(isContent(good));
  assert.deepEqual(problems(good), []);
  assert.ok(!isContent(null));
  assert.ok(!isContent({ ...good, skills: [{ name: "x" }] }));
  assert.ok(!isContent({ ...good, projects: [null] }));
  assert.equal(problems({ ...good, profile: { ...good.profile, github: "javascript:alert(1)" } }).length, 1);
});
