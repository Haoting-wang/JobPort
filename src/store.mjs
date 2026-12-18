export function read(storage, key) {
  const raw = storage.getItem(key);
  return raw ? JSON.parse(raw) : { jobs: null, rev: 0 };
}
export function write(storage, key, rev, jobs) {
  if (read(storage, key).rev !== rev)
    throw Error("其他页面已更新，请复制未保存内容后刷新。");
  storage.setItem(key, JSON.stringify({ rev: rev + 1, jobs }));
  return rev + 1;
}
export function restore(raw) {
  const data = JSON.parse(raw);
  if (
    data.format !== "jobport-v1" ||
    !Array.isArray(data.jobs) ||
    !data.jobs.every(
      (x) =>
        x &&
        [
          "id",
          "title",
          "company",
          "lang",
          "status",
          "field",
          "level",
          "de",
          "area",
        ].every((k) => typeof x[k] === "string" && x[k].trim()) &&
        Object.values(x).every((v) => typeof v === "string") &&
        (!x.url || /^https?:\/\//i.test(x.url)) &&
        ["待投递", "已投递", "面试中", "已录用", "已结束"].includes(x.status),
    ) ||
    new Set(data.jobs.map((x) => x.id)).size !== data.jobs.length
  )
    throw Error("备份格式无效");
  return data.jobs;
}
