import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { configured, loadCloud, saveCloud } from "../src/cloud.mjs";
test("reject non-public client config", () => {
  assert.equal(
    configured("https://example.supabase.co", "sb_secret_dummy"),
    false,
  );
  assert.equal(
    configured("https://example.invalid", "sb_publishable_dummy"),
    false,
  );
  assert.equal(
    configured("https://example.supabase.co", "sb_publishable_dummy"),
    true,
  );
});
test("new account, two devices, account isolation and stale writes", async () => {
  const rows = new Map();
  const db = createClient(
    "https://example.supabase.co",
    "sb_publishable_dummy",
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: async (url, init) => {
          const query = new URL(url).searchParams;
          const body = init.body && JSON.parse(init.body);
          const uid = body?.user_id || query.get("user_id").slice(3);
          const old = rows.get(uid);
          if (init.method === "POST" && old)
            return Response.json({ code: "23505" }, { status: 409 });
          if (init.method === "PATCH" && query.get("rev") !== "eq." + old.rev)
            return Response.json([]);
          if (body) rows.set(uid, { ...old, ...body });
          return Response.json(rows.has(uid) ? [rows.get(uid)] : []);
        },
      },
    },
  );
  assert.deepEqual(await loadCloud(db, "a"), { jobs: [], hidden: [], rev: 0 });
  const j = {
    id: "1",
    company: "Test",
    title: "Developer",
    status: "待投递",
    area: "中国",
    level: "初级",
    field: "其他",
    lang: "英语",
    de: "未注明",
    notes: "private",
  };
  assert.equal(await saveCloud(db, "a", 0, [j], ["abc"]), 1);
  assert.deepEqual((await loadCloud(db, "b")).jobs, []);
  assert.deepEqual((await loadCloud(db, "a")).jobs, [j]);
  await assert.rejects(saveCloud(db, "a", 0, [], []));
  assert.equal(await saveCloud(db, "a", 1, [j], []), 2);
  await assert.rejects(saveCloud(db, "a", 1, [], []));
  assert.equal((await loadCloud(db, "a")).rev, 2);
});
