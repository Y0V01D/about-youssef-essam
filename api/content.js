// Vercel function behind the dashboard. It reads and commits src/data/content.json on GitHub, and that commit makes Vercel rebuild the site.
// Settings in Vercel: GITHUB_TOKEN (contents: read and write, on this repository only) and EDIT_PASSWORD (12 characters or more).
import { createHash, timingSafeEqual } from "node:crypto";

const FILE = "src/data/content.json";
const LIMIT = 4_000_000; // Vercel refuses requests over 4.5 MB.

const answer = (status, body) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const hash = (text) => createHash("sha256").update(text).digest();

function github(path, init = {}) {
  const { VERCEL_GIT_REPO_OWNER: owner = "Y0V01D", VERCEL_GIT_REPO_SLUG: repo = "about-youssef-essam", GITHUB_TOKEN } = process.env;
  return fetch(`https://api.github.com/repos/${owner}/${repo}/${path}`, {
    ...init,
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${GITHUB_TOKEN}`, "User-Agent": "portfolio-dashboard" },
    signal: AbortSignal.timeout(9000),
  });
}

async function handle(request, work) {
  const { GITHUB_TOKEN, EDIT_PASSWORD = "" } = process.env;
  if (!GITHUB_TOKEN || EDIT_PASSWORD.length < 12) return answer(503, { error: "setup" });
  const given = (request.headers.get("authorization") ?? "").replace(/^Bearer /, "");
  if (!given) return answer(401, { error: "password" });
  // The header carries the password URL-encoded, because headers cannot hold every letter.
  if (!timingSafeEqual(hash(given), hash(encodeURIComponent(EDIT_PASSWORD)))) {
    await new Promise((done) => setTimeout(done, 1000));
    return answer(401, { error: "password" });
  }
  try {
    return await work();
  } catch (e) {
    console.error(e);
    return answer(502, { error: "github" });
  }
}

async function failed(res) {
  console.error("GitHub answered", res.status, await res.text());
  return answer(502, { error: res.status === 401 || res.status === 403 || res.status === 404 ? "token" : "github" });
}

const branch = () => process.env.VERCEL_GIT_COMMIT_REF || "main";

export const GET = (request) =>
  handle(request, async () => {
    const file = await github(`contents/${FILE}?ref=${encodeURIComponent(branch())}`);
    if (!file.ok) return failed(file);
    const { sha } = await file.json();
    // Blobs also work above 1 MB, where the contents answer is empty.
    const blob = await github(`git/blobs/${sha}`);
    if (!blob.ok) return failed(blob);
    const { content } = await blob.json();
    return answer(200, { sha, content: JSON.parse(Buffer.from(content, "base64").toString("utf8")) });
  });

export const POST = (request) =>
  handle(request, async () => {
    const text = await request.text();
    if (text.length > LIMIT) return answer(413, { error: "too_large" });
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return answer(400, { error: "content" });
    }
    const { sha, content } = body ?? {};
    if (typeof sha !== "string" || typeof content?.profile?.name !== "string" || !Array.isArray(content.projects)) return answer(400, { error: "content" });
    // The sha makes GitHub refuse the commit when the file changed after the dashboard loaded it.
    const res = await github(`contents/${FILE}`, {
      method: "PUT",
      body: JSON.stringify({
        message: "Update site content from the dashboard",
        content: Buffer.from(JSON.stringify(content, null, 2) + "\n").toString("base64"),
        sha,
        branch: branch(),
      }),
    });
    if (res.status === 409) return answer(409, { error: "conflict" });
    if (!res.ok) return failed(res);
    return answer(200, { sha: (await res.json()).content.sha });
  });
