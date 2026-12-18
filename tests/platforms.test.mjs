import { test } from "node:test";
import assert from "node:assert/strict";
import { portals, identify } from "../src/platforms.mjs";
import { scan } from "../src/search.mjs";
test("isolated market and city parameters with unicode and punctuation", () => {
  const q = "物流 & C++",
    rows = portals(q, "上海", "荷兰", "Amsterdam").map((x) => new URL(x[1]));
  assert.equal(rows[3].hostname, "nl.indeed.com");
  for (const [i, k] of ["query", "key", "keyword", "q", "keywords"].entries())
    assert.equal(rows[i].searchParams.get(k), q);
  assert.deepEqual(
    rows.slice(0, 3).map((u) => u.searchParams.get("city")),
    ["101020100", "020", "上海"],
  );
  assert.equal(rows[4].searchParams.get("location"), "Amsterdam");
  assert.equal(portals(" ", "上海", "荷兰", "").length, 0);
});
test("validate pasted links and distinguish genuine domains", () => {
  assert.equal(identify("javascript:alert(1)"), null);
  assert.equal(identify("https://www.zhipin.com/job/1").china, true);
  assert.equal(identify("https://evilzhipin.com/").china, false);
  assert.equal(identify("https://me:password@example.org"), null);
});
test("read three provider formats without mislabelling domestic jobs", async () => {
  const data = [
    {
      jobs: [
        {
          title: "Logistics Assistant",
          location: "Berlin",
          descriptionPlain: "English",
          jobUrl: "https://example.org/a",
        },
      ],
    },
    [
      {
        text: "Logistics Assistant",
        categories: { location: "London" },
        descriptionPlain: "English",
        hostedUrl: "https://example.org/b",
      },
    ],
    {
      content: [
        {
          id: "12",
          name: "物流专员",
          location: { country: "cn", city: "Shanghai" },
          experienceLevel: { id: "associate" },
        },
      ],
    },
  ];
  const r = await scan(
    async (url) => ({
      ok: true,
      json: async () =>
        data[url.includes("ashby") ? 0 : url.includes("lever") ? 1 : 2],
    }),
    { "ashby:a": "A", "lever:b": "B", "smart:c": "C" },
  );
  assert.equal(r.items.length, 2);
  assert.equal(r.catalog.length, 3);
  assert.equal(r.catalog.find((j) => j.area === "中国").level, "未注明");
});
