import test from "node:test";
import assert from "node:assert/strict";
import {
  scrub,
  shortlist,
  modelPayload,
  parseResult,
  analyze,
  services,
} from "../src/profile.mjs";
import { extract } from "../src/extract.mjs";
import { match } from "../src/search.mjs";
const j = {
  title: "Logistics Planner",
  company: "Test",
  city: "Berlin",
  country: "德国",
  area: "中欧",
  level: "初级",
  field: "物流",
  url: "https://example.org/careers/1",
  excerpt: "SQL reporting",
};
const rows = shortlist([j], "SQL Logistics");
const body = modelPayload("demo", "SQL", "", rows);
const item = {
  id: 0,
  score: 86,
  why: "SQL",
  gap: "Check shift times",
  url: "https://invalid.example/",
};
const data = {
  choices: [
    {
      message: {
        content: JSON.stringify({
          skills: ["SQL"],
          matches: [item, item, { ...item, id: 50 }, { ...item, score: -5 }],
        }),
      },
    },
  ],
};
test("redact common contacts and API-like secrets", () => {
  const s = scrub(
    "Logistics test@example.org +49 1234 567890 https://example.org sk-123456789xyz",
  );
  assert.doesNotMatch(s, /@|1234|example|sk-/);
});
test("input size limits and text extraction", async () => {
  assert.equal(await extract(new File(["Logistics"], "cv.txt")), "Logistics");
  await assert.rejects(extract({ size: 9000000 }));
  await assert.rejects(extract(new File(["test"], "cv.doc")));
});
test("location and employment filter, bilingual ranking", () => {
  const alt = {
    ...j,
    level: "实习",
    title: "Marketing Assistant",
    field: "其他",
  };
  assert.equal(shortlist([alt, j], "物流", "", "德国", false).length, 1);
  assert.equal(shortlist([alt, j], "物流")[0].j, j);
  assert.equal(shortlist([j], "SQL", "", "荷兰").length, 0);
});
test("discard hallucinated jobs, external links and duplicates", () => {
  const result = parseResult(data, rows);
  assert.equal(result.matches.length, 1);
  assert.equal(result.matches[0].job.url, j.url);
  assert.throws(() => parseResult({}, rows));
});
test("only preset providers, correct headers and data minimization", async () => {
  for (const provider of Object.keys(services)) {
    const result = await analyze(
      provider,
      "fakeKey",
      body,
      rows,
      undefined,
      async (url, o) => {
        assert.equal(url, services[provider].endpoint);
        assert.equal(o.redirect, "error");
        assert.equal(o.credentials, "omit");
        assert.equal(o.headers.Authorization, "Bearer fakeKey");
        assert.doesNotMatch(o.body, /fakeKey|example.org/);
        return Response.json(data);
      },
    );
    assert.equal(result.matches[0].score, 86);
  }
  await assert.rejects(analyze("unknown", "test", body, rows));
  await assert.rejects(
    analyze(
      "OpenAI",
      "test",
      body,
      rows,
      undefined,
      async () => new Response(null, { status: 401 }),
    ),
    /密钥/,
  );
});
test("keep non-logistics jobs in resume search only", () => {
  const raw = {
    title: "Junior Software Engineer",
    content: "English required",
    location: { name: "Berlin, Germany" },
    absolute_url: j.url,
  };
  assert.equal(match(raw, "Test"), undefined);
  assert.equal(match(raw, "Test", Date.now(), true).field, "其他");
});
