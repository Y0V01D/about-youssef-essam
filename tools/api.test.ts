// Runs the Vercel function against a stand-in for GitHub. Run with: npm test
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { readFileSync } from "node:fs";
// @ts-expect-error plain JavaScript, no types
import { GET, POST } from "../api/content.js";

const content = JSON.parse(readFileSync(new URL("../src/data/content.json", import.meta.url), "utf8"));
const password = "correct horse ü battery";
let stored: string;
let sha: string;
let calls: { url: string; init: RequestInit }[];

beforeEach(() => {
  process.env.GITHUB_TOKEN = "secret-token";
  process.env.EDIT_PASSWORD = password;
  stored = JSON.stringify(content);
  sha = "a1";
  calls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = String(input);
    calls.push({ url, init });
    if (init.method === "PUT") {
      const body = JSON.parse(String(init.body));
      if (body.sha !== sha) return Response.json({}, { status: 409 });
      stored = Buffer.from(body.content, "base64").toString("utf8");
      sha = "b2";
      return Response.json({ content: { sha } });
    }
    if (url.includes("/git/blobs/")) return Response.json({ content: Buffer.from(stored).toString("base64") });
    return Response.json({ sha, content: "", encoding: "none" });
  };
});
const ask = (pass?: string, body?: unknown) =>
  new Request("https://site/api/content", {
    method: body ? "POST" : "GET",
    headers: pass ? { authorization: `Bearer ${encodeURIComponent(pass)}` } : {},
    body: body ? JSON.stringify(body) : undefined,
  });

test("nothing works without the right password", async () => {
  assert.equal((await GET(ask())).status, 401);
  assert.equal((await POST(ask("wrong", { sha, content }))).status, 401);
  assert.equal(calls.length, 0);
});

test("a short password or a missing token keeps saving off", async () => {
  process.env.EDIT_PASSWORD = "short";
  assert.equal((await GET(ask("short"))).status, 503);
  process.env.EDIT_PASSWORD = password;
  delete process.env.GITHUB_TOKEN;
  assert.equal((await GET(ask(password))).status, 503);
});

test("loads, saves, and refuses to overwrite a newer file", async () => {
  const loaded = await (await GET(ask(password))).json();
  assert.deepEqual(loaded, { sha: "a1", content });
  const next = { ...content, profile: { ...content.profile, title: "مطوّر Flutter" } };
  const saved = await POST(ask(password, { sha: "a1", content: next }));
  const text = await saved.text();
  assert.equal(saved.status, 200);
  assert.ok(!text.includes("secret-token"));
  assert.deepEqual(JSON.parse(stored), next);
  assert.equal((await POST(ask(password, { sha: "a1", content }))).status, 409);
});

test("broken or huge content never reaches GitHub", async () => {
  assert.equal((await POST(ask(password, { sha, content: { profile: {} } }))).status, 400);
  assert.equal((await POST(ask(password, { sha, content: { ...content, about: ["x".repeat(4_000_001)] } }))).status, 413);
  assert.equal(calls.length, 0);
});
