const repo = "Haoting-wang/JobPort";
export const issues = "https://github.com/" + repo + "/issues";
const day = 86400000;
// Only recognised job detail paths. Never forward a referral, tracking or session query.
export function cleanLink(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" || u.port || u.username || u.password)
      return "";
    const h = u.hostname,
      p = u.pathname.replace(/\/$/, "");
    if (/^(?:[a-z]{2}|www)\.linkedin\.com$/.test(h)) {
      const id = p.match(/^\/jobs\/view\/(?:[\w%-]+-)?(\d{6,16})$/)?.[1];
      return id ? "https://www.linkedin.com/jobs/view/" + id + "/" : "";
    }
    if (/^(?:[a-z]{2}|www)\.indeed\.com$/.test(h) && p === "/viewjob") {
      const id = u.searchParams.get("jk");
      return /^[a-f0-9]{16}$/i.test(id || "")
        ? "https://www.indeed.com/viewjob?jk=" + id
        : "";
    }
    const rules = new Map([
      ["www.zhipin.com", /^\/job_detail\/[\w-]+\.html$/],
      ["www.liepin.com", /^\/(?:job|a)\/\d+\.shtml$/],
      ["www.shixiseng.com", /^\/intern\/inn[\w-]+$/],
      ["jobs.smartrecruiters.com", /^\/[\w-]+\/\d+(?:-[\w%-]*)?$/],
      ["jobs.lever.co", /^\/[\w.-]+\/[a-f0-9-]{36}$/i],
      ["jobs.ashbyhq.com", /^\/[\w.-]+\/[a-f0-9-]{36}$/i],
      ["job-boards.greenhouse.io", /^\/[\w-]+\/jobs\/\d+$/],
      ["boards.greenhouse.io", /^\/[\w-]+\/jobs\/\d+$/],
      ["flix.careers", /^\/job\/\d+$/],
      ["careers.hellofresh.com", /^\/global\/en\/job\/\d+$/],
    ]);
    if (!rules.get(h)?.test(p)) return "";
    return (
      u.origin +
      (h === "jobs.smartrecruiters.com" ? p.replace(/(\/\d+)-.*$/, "$1") : p)
    );
  } catch {
    return "";
  }
}
export function publicJob(j) {
  const url = cleanLink(j.url);
  if (!url)
    throw Error(
      "暂不支持此链接。请用五大平台或支持的企业招聘系统的 HTTPS 职位详情链接。",
    );
  const out = { url };
  for (const k of ["title", "company", "country", "city"]) {
    const s = typeof j[k] === "string" ? j[k].trim() : "";
    if (
      (!s && ["title", "company"].includes(k)) ||
      s.length > (k === "title" ? 120 : 70) ||
      /[\x00-\x1f@<>\x60\\]|https?:|www\.|sk-|\d{8,}|(?:\d[ ().+-]*){9}/i.test(
        s,
      )
    )
      throw Error(
        "请填写职位和公司，检查公开字段中是否有联系方式、链接、密钥或过长文字。",
      );
    out[k] = s;
  }
  for (const [k, allowed] of Object.entries({
    area: ["西欧", "中欧", "北欧", "东欧", "南欧", "中国", "其他地区"],
    field: ["物流", "供应链", "运输", "仓储", "运营", "其他"],
    level: ["初级", "实习", "中高级", "未注明"],
  })) {
    if (!allowed.includes(j[k])) throw Error("请检查地区、方向和级别。");
    out[k] = j[k];
  }
  return out;
}
export function draftURL(j) {
  const job = publicJob(j);
  return (
    issues +
    "/new?" +
    new URLSearchParams({
      title: "[JobPort] " + job.company + " · " + job.title,
      body: "```json\n" + JSON.stringify(job, null, 2) + "\n```",
    })
  );
}
export function parseIssue(x, now = Date.now()) {
  try {
    const seen = Date.parse(x.created_at);
    if (
      !Number.isFinite(seen) ||
      seen > now + 300000 ||
      now - seen > 30 * day ||
      x.state !== "open" ||
      x.pull_request ||
      !x.title.startsWith("[JobPort] ") ||
      !Number.isSafeInteger(x.number) ||
      x.body.length > 2500
    )
      return;
    const raw = JSON.parse(
      x.body.trim().match(/^```json\s+([\s\S]+?)\s+```$/)[1],
    );
    const job = publicJob(raw);
    if (
      Object.keys(raw).length !== Object.keys(job).length ||
      job.url !== raw.url
    )
      return;
    return {
      ...job,
      key: "public:" + job.url,
      community: true,
      issue: x.number,
      seen,
      lang: "待核实",
      de: "未注明",
      visa: "待核实",
      reason: "社区分享 · 未经企业核实，请核对招聘原文。",
    };
  } catch {
    return;
  }
}
export function mergeJobs(...lists) {
  const map = new Map();
  for (const j of lists.flat()) {
    const key = cleanLink(j.url) || j.url;
    if (key && !map.has(key)) map.set(key, j);
  }
  return [...map.values()];
}
export async function readCommunity(request = fetch) {
  const jobs = [];
  for (let page = 1; page <= 5; page++) {
    const r = await request(
      "https://api.github.com/repos/" +
        repo +
        "/issues?state=open&sort=created&direction=desc&per_page=100&page=" +
        page,
      {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: AbortSignal.timeout(10000),
        cache: "no-store",
      },
    );
    if (!r.ok) throw Error("community");
    const rows = await r.json();
    if (!Array.isArray(rows)) throw Error("issues");
    for (const x of rows) {
      const j = parseIssue(x);
      if (j) jobs.push(j);
    }
    if (
      rows.length < 100 ||
      Date.parse(rows.at(-1).created_at) < Date.now() - 30 * day
    )
      break;
  }
  return mergeJobs(jobs);
}
