import { test } from "node:test";
import assert from "node:assert/strict";
import {
  publicJob,
  cleanLink,
  draftURL,
  parseIssue,
  mergeJobs,
  readCommunity,
} from "../src/community.mjs";
import { shortlist } from "../src/profile.mjs";
const job = {
  title: "Transport Planner",
  company: "Test",
  country: "德国",
  area: "中欧",
  city: "Berlin",
  field: "运输",
  level: "初级",
  status: "已投递",
  notes: "private",
  resume: "private",
  key: "private",
  email: "private",
  why: "private",
  url: "https://de.linkedin.com/jobs/view/1234567890/?trackingId=private#private",
};
function issue(j = job) {
  return {
    ...Object.fromEntries(new URL(draftURL(j)).searchParams),
    created_at: new Date().toISOString(),
    number: 1,
    state: "open",
  };
}
test("only eight public fields, no tracking, contact data or notes", () => {
  assert.equal(Object.keys(publicJob(job)).length, 8);
  assert.ok(!draftURL(job).includes("private"));
  assert.throws(() => publicJob({ ...job, company: "me@example.org" }));
  assert.throws(() => publicJob({ ...job, city: "sk-secret" }));
  for (const url of [
    "https://linkedin.com.example.org/jobs/view/123456789",
    "javascript:alert(1)",
    "https://example.org",
    "https://me@www.linkedin.com/jobs/view/123456789",
  ])
    assert.equal(cleanLink(url), "");
  assert.equal(
    cleanLink("https://de.indeed.com/viewjob?jk=0123456789abcdef&source=foo"),
    "https://www.indeed.com/viewjob?jk=0123456789abcdef",
  );
});
test("deduplicate, prefer official and reject closed or stale contributions", () => {
  const one = parseIssue(issue());
  assert.equal(one.community, true);
  assert.equal(mergeJobs([job], [one])[0], job);
  assert.equal(mergeJobs([job], [one]).length, 1);
  for (const patch of [
    { state: "closed" },
    { created_at: "2000-01-01" },
    { body: "invalid" },
    { pull_request: {} },
    { body: issue().body.replace('"title":', '"notes":"private","title":') },
  ])
    assert.equal(parseIssue({ ...issue(), ...patch }), undefined);
});
test("two profiles rank the same shared inventory independently", async () => {
  const jobs = await readCommunity(async (url, opts) => {
    assert.ok(!url.includes("private"));
    assert.equal(opts.credentials, "omit");
    return {
      ok: true,
      json: async () => [
        issue(),
        issue(),
        issue({
          ...job,
          url: "https://www.zhipin.com/job_detail/abc123.html",
          title: "Software Developer",
          field: "其他",
        }),
      ],
    };
  });
  assert.equal(jobs.length, 2);
  assert.equal(
    shortlist(jobs, "transport planning")[0].j.title,
    "Transport Planner",
  );
  assert.equal(
    shortlist(jobs, "software developer")[0].j.title,
    "Software Developer",
  );
  await assert.rejects(readCommunity(async () => ({ ok: false })));
});
