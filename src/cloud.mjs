import { restore } from "./store.mjs";
// Only a project URL and a publishable key belong in the static site.
export const projectURL = "https://hsexbeleeruizyavdvkv.supabase.co";
export const publicKey = "sb_publishable_mQeYR2hwuu45znRUnP2Fkg_Qa0rb3yH";
export function configured(url, key) {
  return (
    /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) &&
    /^sb_publishable_[\w-]+$/.test(key)
  );
}
const table = "jobport_workspaces";
export async function loadCloud(db, id) {
  const { data, error } = await db
    .from(table)
    .select("user_id,rev,jobs,hidden")
    .eq("user_id", id)
    .maybeSingle();
  if (error) throw Error("云端读取失败，请检查网络或重新登录。");
  if (!data) return { rev: 0, jobs: [], hidden: [] };
  if (
    data.user_id !== id ||
    !Number.isSafeInteger(data.rev) ||
    data.rev < 1 ||
    !Array.isArray(data.hidden) ||
    !data.hidden.every((x) => typeof x === "string")
  )
    throw Error("工作台数据异常，已停止加载。");
  const jobs = restore(
    JSON.stringify({ format: "jobport-v1", jobs: data.jobs }),
  );
  return { rev: data.rev, jobs, hidden: data.hidden };
}
export async function saveCloud(db, id, rev, jobs, hidden) {
  const body = { rev: rev + 1, jobs, hidden };
  const source = db.from(table);
  const op =
    rev === 0
      ? source.insert({ ...body, user_id: id })
      : source.update(body).eq("user_id", id).eq("rev", rev);
  const { data, error } = await op.select("user_id,rev").maybeSingle();
  if (error && error.code !== "23505")
    throw Error("云端保存失败，请检查网络与登录状态。");
  if (!data || data.user_id !== id || data.rev !== rev + 1)
    throw Error(
      "其他设备可能已更新记录。请先复制当前编辑内容，关闭弹窗后点击刷新同步。",
    );
  return data.rev;
}
