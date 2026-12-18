import test from "node:test";
import assert from "node:assert/strict";
import { match, scan } from "../src/search.mjs";
import { read, write, restore } from "../src/store.mjs";
const job = {
  title: "Junior Supply Chain Planner",
  location: { name: "Berlin, Germany" },
  content: "Fluent English",
  absolute_url: "https://example.org/jobs/1",
};
const one = { ...match(job, "Test"), id: "1", status: "待投递" };
delete one.seen;
test("region and language", () => {
  assert.equal(one.country, "德国");
  assert.equal(one.de, "未注明");
  assert.equal(
    match({ ...job, content: "English. German is a plus." }, "Test").de,
    "德语加分",
  );
});
test("exclude senior roles, other continents, language restrictions and unsafe links", () => {
  for (const patch of [
    { title: "Senior Logistics Planner" },
    { location: { name: "London, Ontario" } },
    { content: "English and German required" },
    { content: "Mandatory Dutch and English" },
    { absolute_url: "javascript:void(0)" },
  ])
    assert.equal(match({ ...job, ...patch }, "Test"), undefined);
});
test("deduplicate and tolerate unavailable boards", async () => {
  const result = await scan(
    async (url) => ({
      ok: !url.includes("down"),
      json: async () => ({ jobs: [job, job] }),
    }),
    { ok: "Test", down: "Offline" },
  );
  assert.equal(result.items.length, 1);
  assert.deepEqual(result.scan.failed, ["Offline"]);
  await assert.rejects(scan(async () => ({ ok: false }), { down: "Offline" }));
});
test("prevent stale writes", () => {
  const db = new Map(),
    storage = { getItem: (k) => db.get(k), setItem: (k, v) => db.set(k, v) };
  write(storage, "a", 0, [one]);
  assert.throws(() => write(storage, "a", 0, []));
  assert.deepEqual(read(storage, "a").jobs, [one]);
});
test("backup validation", () => {
  const data = { format: "jobport-v1", jobs: [one] };
  assert.deepEqual(restore(JSON.stringify(data)), [one]);
  assert.throws(() => restore(JSON.stringify({ ...data, jobs: [one, one] })));
  assert.throws(() =>
    restore(
      JSON.stringify({
        ...data,
        jobs: [{ ...one, url: "javascript:void(0)" }],
      }),
    ),
  );
});
