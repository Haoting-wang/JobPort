import Share from "./Share";
import { mergeJobs, readCommunity, cleanLink } from "./community.mjs";
import Platforms from "./Platforms";
import Resume from "./Resume";
import { Sparkles } from "lucide-react";
import { createRoot } from "react-dom/client";
import { scan } from "./search.mjs";
import { read, write, restore } from "./store.mjs";
const key = "jobport-v1:" + location.pathname.replace(/index[.]html$/, "");
const local = location.protocol === "file:";

import { useState, useEffect, useMemo, useRef } from "react";
import {
  LayoutDashboard,
  Columns3,
  NotebookPen,
  Bell,
  Plus,
  Search,
  Scale,
  ChevronDown,
  SlidersHorizontal,
  MapPin,
  Globe2,
  Languages,
  GraduationCap,
  Ellipsis,
  Compass,
  Plane,
  CalendarDays,
  Check,
  X,
  ExternalLink,
  ArrowUpDown,
  Mail,
  Trash2,
  BriefcaseBusiness,
  Settings2,
} from "lucide-react";
type Job = Record<string, string>;
const stages = ["待投递", "已投递", "面试中", "已录用", "已结束"],
  fields = ["物流", "供应链", "运输", "仓储", "运营", "其他"],
  levels = ["初级", "实习", "中高级", "未注明"],
  german = ["无需德语", "德语加分", "要求德语", "未注明"],
  areas = ["西欧", "中欧", "北欧", "南欧", "东欧", "中国", "其他地区"];
const menus = ["职位总览", "申请看板", "面试准备", "跟进提醒"],
  icons = [LayoutDashboard, Columns3, NotebookPen, Bell];
const day = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
const blank = (): Job => ({
  id: crypto.randomUUID(),
  status: stages[0],
  lang: "英语",
  de: german[3],
  level: levels[0],
  area: "中欧",
  field: fields[0],
});
function samples() {
  return [
    [
      "Logistics Coordinator",
      "DHL",
      "德国",
      "波恩",
      "中欧",
      0,
      0,
      42000,
      "完善英文简历",
    ],
    [
      "Supply Chain Analyst",
      "Maersk",
      "丹麦",
      "哥本哈根",
      "北欧",
      1,
      1,
      51000,
      "邮件跟进申请",
    ],
    [
      "Transport Planner",
      "DSV",
      "荷兰",
      "鹿特丹",
      "西欧",
      2,
      2,
      45000,
      "准备一面",
    ],
    [
      "Operations Specialist",
      "Amazon",
      "德国",
      "柏林",
      "中欧",
      4,
      1,
      48000,
      "等待 HR 回复",
    ],
    [
      "Supply Chain Trainee",
      "Unilever",
      "荷兰",
      "阿姆斯特丹",
      "西欧",
      1,
      0,
      40000,
      "撰写求职信",
    ],
    [
      "Logistics Specialist",
      "Kuehne+Nagel",
      "德国",
      "汉堡",
      "中欧",
      0,
      2,
      46000,
      "复习运输案例",
    ],
    [
      "Warehouse Coordinator",
      "IKEA",
      "瑞典",
      "马尔默",
      "北欧",
      3,
      0,
      41000,
      "核对居留要求",
    ],
    [
      "Junior Transport Coordinator",
      "DB Schenker",
      "德国",
      "埃森",
      "中欧",
      2,
      1,
      43000,
      "联系招聘团队",
    ],
    [
      "Logistics Assistant",
      "FedEx",
      "比利时",
      "列日",
      "西欧",
      0,
      0,
      39000,
      "更新简历",
    ],
    [
      "Supply Planner",
      "Henkel",
      "德国",
      "杜塞尔多夫",
      "中欧",
      1,
      4,
      47000,
      "记录反馈",
    ],
    [
      "Operations Trainee",
      "Picnic",
      "荷兰",
      "乌得勒支",
      "西欧",
      4,
      1,
      41000,
      "等待回复",
    ],
    [
      "Warehouse Planner",
      "CEVA Logistics",
      "法国",
      "巴黎",
      "西欧",
      3,
      0,
      38000,
      "核对岗位要求",
    ],
  ].map(
    ([title, company, country, city, area, f, s, p, next], i) =>
      ({
        ...blank(),
        title,
        company,
        country,
        city,
        area,
        field: fields[+f],
        status: stages[+s],
        salary: String(p),
        next,
        date: s ? day(-i - 2) : "",
        remind: [1, 2, 7].includes(i) ? day(i === 1 ? 0 : i === 2 ? 1 : 3) : "",
        de: german[i === 3 ? 1 : i === 7 ? 2 : 0],
        lang: i === 7 ? "英语、德语" : "英语",
        notes: s === 2 ? "准备英文自我介绍，复盘一次运输延误处理案例。" : "",
        visa: "待确认",
        start: "可协商",
      }) as Job,
  );
}
function Art({ n }: { n: number }) {
  return (
    <svg
      viewBox="0 0 120 100"
      className="art"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d="M9 77 Q40 90 87 67 T104 34"
        strokeDasharray="3 5"
        strokeWidth="1.5"
      />
      <path d="M25 20v10m-5-5h10m72 44v8m-4-4h8" strokeWidth="2" />
      <circle cx="91" cy="14" r="2" />
      {
        [
          <g transform="rotate(-10 64 52)">
            <path fill="white" d="M34 72V30Q34 26 39 26H55L62 33H90V73Z" />
            <rect x="45" y="21" width="38" height="42" rx="4" fill="white" />
            <path d="M53 29h22m-22 7h13" />
            <path
              fill="var(--fill)"
              d="M34 74L28 43H95L90 74Q89 78 84 78H39Q35 78 34 74Z"
            />
            <path d="M53 54h17" />
          </g>,
          <g>
            <path fill="white" d="M23 49L99 19 75 81 56 62 44 74 44 56Z" />
            <path
              fill="var(--fill)"
              d="M44 56L99 19 52 58 75 81 99 19 44 74Z"
            />
            <path d="M52 58l-8 16M19 60l-8 4m22 3-10 8" />
          </g>,
          <g>
            <path
              fill="white"
              d="M65 46H92Q98 46 98 54V70Q98 76 92 76H89L90 85 77 76H65Q58 76 58 69V52Z"
            />
            <path
              fill="var(--fill)"
              d="M37 24H76Q85 24 85 34V53Q85 63 75 63H55L40 74 42 63H37Q28 63 28 54V34Q28 24 37 24Z"
            />
            <path strokeWidth="5" strokeDasharray="0.5 10" d="M46 44h23" />
          </g>,
          <g transform="rotate(13 65 50)">
            <circle cx="64" cy="25" r="6" fill="white" />
            <circle cx="64" cy="73" r="9" fill="white" />
            <path
              fill="var(--fill)"
              d="M36 65C47 53 36 27 64 27S81 53 92 65Q97 72 88 72H40Q31 72 36 65Z"
            />
            <path d="M52 45q1-7 8-9" stroke="white" strokeWidth="4" />
            <path d="M31 48q-1-11 6-18M94 29q6 5 6 15" />
          </g>,
        ][n]
      }
    </svg>
  );
}
function Logo({ name }: { name: string }) {
  let x: Record<string, string[]> = {
    DHL: ["#ffcd00", "#d40511", "DHL"],
    Maersk: ["#43b8dc", "white", "✴"],
    DSV: ["#00234b", "white", "DSV"],
    Amazon: ["#202b39", "white", "a"],
    Unilever: ["#eef4ff", "#1542bc", "U"],
    "Kuehne+Nagel": ["#003668", "white", "⚓︎"],
    IKEA: ["#0052a3", "#ffda00", "IKEA"],
    FedEx: ["#54248c", "white", "FedEx"],
  };
  let [background, color, t] = Object.hasOwn(x, name)
    ? x[name]
    : ["#edeaff", "#6244dc", name[0]?.toUpperCase()];
  return (
    <span
      className={"logo " + (name === "Amazon" ? "am" : "")}
      style={{
        background,
        color,
        fontSize: t.length > 1 ? (t.length > 3 ? 12 : 15) : 29,
        fontStyle: name === "DHL" ? "italic" : "normal",
      }}
    >
      {t}
    </span>
  );
}
function Select({
  value,
  items,
  change,
  icon: Icon,
  label,
}: {
  value: string;
  items: string[];
  change: (s: string) => void;
  icon?: any;
  label?: string;
}) {
  return (
    <div className={"select " + (label && value ? "chosen" : "")}>
      {Icon && <Icon />}
      {value || label}
      <ChevronDown size={15} />
      <select
        aria-label={label || value}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {label && <option value="">{label}</option>}
        {items.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </div>
  );
}
const english = (j: Job) => /英语|英文|english|\ben\b/i.test(j.lang);
const node = (j: Job) => german.slice(0, 2).includes(j.de);
const score = (j: Job) =>
  Number(english(j)) * 10 +
  Number(fields.slice(0, 3).includes(j.field)) * 3 +
  Number(node(j)) +
  Number(j.level === "初级");
const cash = (j: Job) =>
  j.salary ? "€" + Number(j.salary).toLocaleString("en-US") : "未注明";
const when = (j: Job) => j.remind && j.remind <= day();
const stamp = (j: Job) => (
  <span className={"pill p" + stages.indexOf(j.status)}>{j.status}</span>
);

export default function Page() {
  const [jobs, J] = useState<Job[]>([]),
    [rev, R] = useState(-1),
    [page, P] = useState(0),
    [filters, F] = useState<Job>({}),
    [chosen, C] = useState<string[]>([]),
    [modal, M] = useState(""),
    [j, E] = useState<Job>({}),
    [busy, B] = useState(false),
    [sort, S] = useState("偏好优先"),
    [error, A] = useState(""),
    [more, H] = useState(false),
    [term, T] = useState("Logistics");
  useEffect(() => {
    try {
      const x = read(localStorage, key);
      J(x.jobs ?? samples());
      R(x.rev);
    } catch {
      A("此浏览器无法读取本地数据。请允许网站存储，或使用普通窗口打开。");
    }
  }, []);
  const demo = rev === 0,
    selected = jobs.filter((x) => chosen.includes(x.id)),
    exists = jobs.some((x) => x.id === j.id);
  const reset = () => {
    F({});
    C([]);
    H(false);
  };
  const go = (p: number) => {
    reset();
    P(p);
  };
  async function save(list: Job[], real = false) {
    if (busy || rev < 0) return;
    if (demo && !real) {
      J(list);
      M("");
      C([]);
      return;
    }
    B(true);
    try {
      R(write(localStorage, key, rev, list));
      J(list);
      M("");
      C([]);
      if (real) go(0);
    } catch (e) {
      alert(String(e));
    } finally {
      B(false);
    }
  }
  function edit(x?: Job) {
    E(x || blank());
    M(x ? "职位详情" : "添加职位");
  }
  function toggle(id: string) {
    C(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]);
  }
  function set(key: string, v: string) {
    F({ ...filters, [key]: v });
  }
  const pending = jobs.filter((x) => x.status === stages[0]),
    sent = jobs.filter(
      (x) => x.date || !["待投递", "已结束"].includes(x.status),
    ),
    interviews = jobs.filter((x) => x.status === "面试中"),
    reminders = jobs
      .filter((x) => x.remind)
      .sort((a, b) => a.remind.localeCompare(b.remind));
  const filtered = jobs.filter((x) =>
    Object.entries(filters).every(
      ([k, v]) =>
        !v ||
        (k === "q"
          ? [x.title, x.company, x.city, x.country]
              .join(" ")
              .toLowerCase()
              .includes(v.toLowerCase().trim())
          : k === "english"
            ? english(x)
            : k === "de"
              ? node(x)
              : k === "level"
                ? x.level === "初级"
                : k === "status" && v === "累计已投递"
                  ? sent.includes(x)
                  : k === "area" && v === "欧洲"
                    ? x.area !== "其他地区" && x.area !== "中国"
                    : x[k] === v),
    ),
  );
  const rows = filtered.sort((a, b) =>
    sort === "偏好优先"
      ? score(b) - score(a)
      : sort === "年薪从高到低"
        ? Number(b.salary || 0) - Number(a.salary || 0)
        : sort === "最近申请"
          ? (b.date || "").localeCompare(a.date || "")
          : sort === "英语优先"
            ? +english(b) - +english(a)
            : sort === "无需德语优先"
              ? +node(b) - +node(a)
              : sort === "初级优先"
                ? Number(b.level === "初级") - Number(a.level === "初级")
                : sort === "按地区"
                  ? a.area.localeCompare(b.area, "zh") ||
                    a.country.localeCompare(b.country, "zh")
                  : 0,
  );
  const [feed, updateFeed] = useState<{
    scan: null | { time: number; total: number; failed?: string[] };
    items: Job[];
  }>({ scan: null, items: [] });
  const [result, setResult] = useState(null);
  const [enterprise, setCatalog] = useState<Job[]>([]);
  const [community, setCommunity] = useState<Job[]>([]);
  const [published, setPublished] = useState<Job[]>([]);
  const [sharedState, setSharedState] = useState("正在读取社区职位…");
  const [loadingShared, setLoadingShared] = useState(false);
  const catalog = useMemo(
    () => mergeJobs(enterprise, community),
    [enterprise, community],
  );
  const sharedRef = useRef(false);
  async function syncCommunity() {
    if (sharedRef.current) return;
    sharedRef.current = true;
    setLoadingShared(true);
    try {
      const rows = await readCommunity();
      setCommunity(rows);
      setSharedState("社区更新于 " + new Date().toLocaleTimeString("zh-CN"));
    } catch {
      setSharedState(
        "社区同步失败，可能受网络或 GitHub 访问频率限制。请稍后刷新，企业岗位仍可使用。",
      );
    } finally {
      sharedRef.current = false;
      setLoadingShared(false);
    }
  }
  useEffect(() => {
    syncCommunity();
    const id = setInterval(() => {
      if (!document.hidden) syncCommunity();
    }, 300000);
    return () => clearInterval(id);
  }, []);
  const [feedError, setFeedError] = useState(false);
  const pair = (x: Job) => (
    <div className="pair">
      <Logo name={x.company} />
      <div>
        <strong>{x.title}</strong>
        <small>{x.company}</small>
      </div>
    </div>
  );
  const [hidden, hide] = useState<string[]>([]);
  const [working, W] = useState(false);
  const [message, Z] = useState("");
  function showFeed(data) {
    if (!Array.isArray(data.items) || !data.scan) throw Error();
    setCatalog(
      (data.catalog || data.items).filter(
        (x) =>
          /^https:\/\//i.test(x.url) && x.seen > Date.now() - 14 * 86400000,
      ),
    );
    updateFeed({
      ...data,
      items: data.items.filter(
        (x) =>
          /^https:\/\//i.test(x.url) && x.seen > Date.now() - 14 * 86400000,
      ),
    });
    setFeedError(false);
  }
  async function refresh() {
    try {
      hide(JSON.parse(localStorage.getItem(key + "hidden") || "[]"));
      const previous = JSON.parse(
        localStorage.getItem(key + "cache") || "null",
      );
      if (previous) showFeed(previous);
      if (!local) {
        const r = await fetch("./jobs.json", { cache: "no-store" });
        if (r.ok) {
          const data = await r.json();
          if (data.scan && Array.isArray(data.catalog))
            setPublished(data.catalog);
          if (
            data.scan &&
            (!previous?.catalog || data.scan.time > previous.scan.time)
          )
            showFeed(data);
        }
      }
    } catch {
      setFeedError(true);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  async function run() {
    syncCommunity();
    W(true);
    Z("");
    try {
      const result = await scan();
      for (const [key, old] of [
        ["items", feed.items],
        ["catalog", enterprise],
      ]) {
        result[key].push(
          ...old.filter(
            (x) =>
              result.scan.failed.includes(x.company) &&
              x.seen > Date.now() - 14 * 86400000,
          ),
        );
      }
      showFeed(result);
      try {
        localStorage.setItem(key + "cache", JSON.stringify(result));
      } catch {
        Z("本次结果仅在当前页面显示。");
      }
    } catch {
      Z(
        "无法直连招聘源。原有结果已保留，可用多平台搜索或运行 GitHub Actions。",
      );
    } finally {
      W(false);
    }
  }
  function dismiss(id: string) {
    if (!confirm("忽略这条推荐？可在数据管理中恢复。")) return;
    try {
      const next = [...hidden, id];
      localStorage.setItem(key + "hidden", JSON.stringify(next));
      hide(next);
    } catch {
      alert("本地存储不可用");
    }
  }
  function backup() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ format: "jobport-v1", jobs }, null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "jobport-private-" + day() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function importFile(file?: File) {
    if (!file) return;
    try {
      const list = restore(await file.text());
      if (
        confirm(
          "导入 " + list.length + " 条职位并替换当前列表？请先导出已有数据。",
        )
      )
        await save(list, true);
    } catch {
      alert("备份格式无效，未修改数据。");
    }
  }
  const dataPanel = (
    <>
      <p>
        记录仅保存在当前浏览器。换设备、清理浏览器或切换网址前，请先导出备份。请勿将备份上传到公开仓库。
      </p>
      <div className="extra">
        <button disabled={demo || rev < 1} onClick={backup}>
          导出求职记录
        </button>
        <button
          onClick={() => {
            localStorage.removeItem(key + "hidden");
            hide([]);
          }}
        >
          恢复已忽略的推荐（{hidden.length}）
        </button>
      </div>
      <label>
        从 JSON 备份恢复
        <input
          type="file"
          accept=".json"
          onChange={(e) => {
            importFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      <p>
        当前为{demo ? "示例模式" : jobs.length + " 条个人记录"}
        。仅在你确认后打开外部申请链接，本站不会提交申请或发送邮件。
      </p>
    </>
  );
  const matches = feed.items
    .filter((x) => !hidden.includes(x.key))
    .filter(
      (x) =>
        demo ||
        !jobs.some(
          (y) =>
            y.url === x.url ||
            y.sourceKey === x.key ||
            [y.company, y.title, y.city].join("|").toLowerCase() ===
              [x.company, x.title, x.city].join("|").toLowerCase(),
        ),
    )
    .sort(
      (a, b) =>
        Number(a.level === "实习") - Number(b.level === "实习") ||
        +b.seen - +a.seen ||
        score(b) - score(a),
    );
  function collect(x: Job) {
    E({
      ...blank(),
      title: x.title,
      company: x.company,
      city: x.city,
      country: x.country,
      lang: x.lang,
      field: x.field,
      area: x.area,
      de: x.de,
      level: x.level,
      url: x.url,
      visa: x.visa || "待核实",
      start: x.start || "",
      sourceKey: x.key,
      next: "核实岗位要求",
      sourceInfo: x.reason,
    });
    M("添加职位");
  }
  const leads = modal === "自动搜岗" && (
    <>
      <div className="scan">
        <strong>欧洲初级岗位 · 英语优先</strong>
        <small>
          {feedError
            ? "读取失败，请重新打开"
            : feed.scan
              ? "最近搜索 " +
                new Date(feed.scan.time).toLocaleString("zh-CN", {
                  timeZone: "Europe/Berlin",
                  month: "numeric",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }) +
                "（德国时间） · 本次找到 " +
                feed.scan.total +
                " 个"
              : "暂无搜索快照，点击下方按钮开始"}
        </small>
      </div>
      <p>
        展示近 14
        天内最近一次搜索的候选岗位。关键词初筛可能遗漏语言或经验限制。请在原文核实是否仍在招聘。收藏只会添加到待投递。
      </p>
      <div className="extra">
        <button className="primary" disabled={working} onClick={run}>
          {working ? "搜索中…" : "立即搜岗"}
        </button>
        <button onClick={() => M("多平台搜索")}>
          <Search />
          多平台搜索
        </button>
      </div>
      <small>
        立即搜岗会从浏览器读取 Greenhouse、Ashby、Lever 和 SmartRecruiters
        的公开招聘信息。不会上传求职记录。
      </small>
      {message && <p>{message}</p>}
      {feed.scan?.failed?.length > 0 && (
        <small>未能读取 · {feed.scan.failed.join("、")}</small>
      )}
      {!matches.length && <p>目前没有新的推荐。</p>}
      {matches.map((x) => (
        <section className="lead" key={x.key}>
          {pair(x)}
          <small>
            {x.country} · {x.city}　
            {new Date(+x.seen).toLocaleDateString("zh-CN")} 发现
          </small>
          <p>
            {x.level} · {x.field} · {x.lang} · 德语要求
            {x.de === "未注明" ? "未注明" : "为「" + x.de + "」"}
          </p>
          <div>{x.reason}</div>
          {x.visa && <small>工作许可 · {x.visa}</small>}
          <div className="extra">
            <button
              disabled={rev < 0}
              className="primary"
              onClick={() => collect(x)}
            >
              <Plus />
              加入待投递
            </button>
            <a
              href={x.url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => {
                if (!confirm("打开招聘原文？本站不会自动提交申请。"))
                  e.preventDefault();
              }}
            >
              查看原文
              <ExternalLink />
            </a>
            <button className="link" onClick={() => dismiss(x.key)}>
              忽略
            </button>
          </div>
        </section>
      ))}
    </>
  );

  const input = (
    k: string,
    label: string,
    type = "text",
    required = false,
    placeholder = "",
  ) => (
    <label>
      {label}
      {required ? " *" : ""}
      <input
        type={type}
        placeholder={placeholder}
        required={required}
        min={type === "number" ? 0 : undefined}
        maxLength={500}
        value={j[k] || ""}
        onChange={(e) => E({ ...j, [k]: e.target.value })}
      />
    </label>
  );
  const opt = (k: string, label: string, items: string[]) => (
    <label>
      {label}
      <Select
        items={items}
        value={j[k]}
        change={(v) =>
          E({
            ...j,
            [k]: v,
            ...(k === "status" && v === "已投递" && !j.date
              ? { date: day() }
              : {}),
            ...(k === "status" && v === "待投递" ? { date: "" } : {}),
          })
        }
      />
    </label>
  );

  const empty = (
    <section className="empty">
      暂无符合条件的职位
      <button
        onClick={() => {
          go(0);
          edit();
        }}
      >
        添加职位
      </button>
    </section>
  );
  const compare = (
    <button
      className={chosen.length ? "primary" : ""}
      onClick={() => M("职位对比")}
    >
      <Scale />
      职位对比{chosen.length ? " (" + chosen.length + ")" : ""}
    </button>
  );
  const due = reminders.filter(when).length;
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <i>
              <Plane fill="white" size={24} />
            </i>
            职航
          </div>
          <nav>
            {menus.map((x, i) => {
              let Icon = icons[i];
              return (
                <button
                  key={x}
                  className={page === i ? "on" : ""}
                  onClick={() => go(i)}
                >
                  <Icon />
                  {x}
                </button>
              );
            })}
          </nav>
          <button aria-label="到期提醒" className="bell" onClick={() => go(3)}>
            <Bell size={21} />
            {due > 0 && <b />}
          </button>
          <button
            className="avatar"
            aria-label="数据管理"
            title="数据管理"
            onClick={() => M("数据管理")}
          >
            <Settings2 />
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="heading">
          <h1>{menus[page]}</h1>
          {demo && (
            <button className="demo" onClick={() => M("示例数据")}>
              示例数据
              <ChevronDown size={14} />
            </button>
          )}
          <div className="actions">
            <button
              onClick={() => {
                refresh();
                M("多平台搜索");
              }}
            >
              <Search />
              多平台搜索
            </button>
            <button
              className="matchCV"
              onClick={() => {
                refresh();
                M("简历匹配");
              }}
            >
              <Sparkles />
              {result ? "匹配结果" : "简历匹配"}
            </button>
            <button
              onClick={() => {
                refresh();
                M("自动搜岗");
              }}
            >
              <Compass />
              自动搜岗{matches.length > 0 && <em>{matches.length}</em>}
            </button>
            <button
              disabled={rev < 0}
              className="primary"
              onClick={() => edit()}
            >
              <Plus size={20} />
              添加职位
            </button>
          </div>
        </div>
        {error || rev < 0 ? (
          <p>{error || "正在读取职位…"}</p>
        ) : (
          <>
            {!page && (
              <div className="stats">
                {["待投递", "累计已投递", "面试中", "待跟进"].map((x, i) => (
                  <button
                    key={x}
                    className={"stat s" + i}
                    onClick={() => {
                      go(i === 3 ? 3 : 0);
                      if (i !== 3) F({ status: x });
                    }}
                  >
                    <span>{x}</span>
                    <b>{[pending, sent, interviews, reminders][i].length}</b>
                    <Art n={i} />
                  </button>
                ))}
              </div>
            )}
            {page < 2 ? (
              <section className="panel">
                <div className="tools">
                  <div className="search">
                    <Search />
                    <input
                      placeholder="搜索职位、公司或地点"
                      value={filters.q || ""}
                      onChange={(e) => set("q", e.target.value)}
                    />
                  </div>
                  {[
                    ["english", "英语工作", Globe2],
                    ["de", "无需德语", Languages],
                    ["level", "初级职位", GraduationCap],
                  ].map(([k, v, I]: any) => (
                    <button
                      key={k}
                      className={filters[k] ? "chosen" : ""}
                      onClick={() => set(k, filters[k] ? "" : v)}
                    >
                      {filters[k] ? <Check /> : <I />}
                      {v}
                    </button>
                  ))}
                  <Select
                    icon={MapPin}
                    label="所有地区"
                    value={filters.area || ""}
                    items={["欧洲", ...areas]}
                    change={(v) => set("area", v)}
                  />
                  <button
                    className={
                      more || filters.field || filters.status ? "chosen" : ""
                    }
                    onClick={() => H(!more)}
                  >
                    <SlidersHorizontal />
                    筛选
                  </button>
                </div>
                {(more || Object.values(filters).some(Boolean)) && (
                  <div className="extra">
                    <Select
                      value={filters.field || ""}
                      items={fields}
                      label="全部方向"
                      change={(v) => set("field", v)}
                    />
                    <Select
                      value={filters.status || ""}
                      items={[...stages, "累计已投递"]}
                      label="全部状态"
                      change={(v) => set("status", v)}
                    />
                    <button className="link" onClick={reset}>
                      重置筛选
                    </button>
                    {filters.de && <small>包含德语加分岗位</small>}
                  </div>
                )}
                <div className="sub">
                  <h2>
                    {page ? "申请进度" : "全部职位"} <em>{rows.length}</em>
                  </h2>
                  {compare}
                  <Select
                    icon={ArrowUpDown}
                    value={sort}
                    items={[
                      "偏好优先",
                      "最近添加",
                      "最近申请",
                      "年薪从高到低",
                      "英语优先",
                      "无需德语优先",
                      "初级优先",
                      "按地区",
                    ]}
                    change={S}
                  />
                </div>
                {!rows.length ? (
                  empty
                ) : page === 0 ? (
                  <div className="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>
                            <input
                              type="checkbox"
                              aria-label="全选"
                              checked={rows.every((x) => chosen.includes(x.id))}
                              onChange={(e) =>
                                C(e.target.checked ? rows.map((x) => x.id) : [])
                              }
                            />
                          </th>
                          {[
                            "职位 / 公司",
                            "工作地点",
                            "工作语言",
                            "年薪 (EUR)",
                            "申请状态",
                            "下一步行动",
                            "",
                          ].map((x) => (
                            <th key={x}>{x}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((x) => (
                          <tr key={x.id} onClick={() => edit(x)}>
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                aria-label={"对比 " + x.title}
                                checked={chosen.includes(x.id)}
                                onChange={() => toggle(x.id)}
                              />
                            </td>
                            <td>
                              <button className="plain">{pair(x)}</button>
                            </td>
                            <td>
                              {x.city || "—"}
                              <small>{x.country}</small>
                            </td>
                            <td>
                              {x.lang}
                              <small>{x.de}</small>
                            </td>
                            <td>{cash(x)}</td>
                            <td>{stamp(x)}</td>
                            <td>
                              {x.next || "—"}
                              {x.remind && (
                                <small className={when(x) ? "hot" : ""}>
                                  <CalendarDays size={14} /> {x.remind}
                                </small>
                              )}
                            </td>
                            <td>
                              <button aria-label="编辑职位" className="plain">
                                <Ellipsis />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="board">
                    {stages.map((s) => (
                      <div key={s}>
                        <b>
                          {s} · {rows.filter((x) => x.status === s).length}
                        </b>
                        {rows
                          .filter((x) => x.status === s)
                          .map((x) => (
                            <button key={x.id} onClick={() => edit(x)}>
                              {pair(x)}
                              <small>{x.next || "更新进度"}</small>
                            </button>
                          ))}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <section className="panel list">
                <h2>
                  {page === 2 ? "面试与准备笔记" : "邮件跟进日程"}{" "}
                  <em>
                    {page === 2
                      ? jobs.filter(
                          (x) => x.notes || x.meeting || interviews.includes(x),
                        ).length
                      : due + " 项到期"}
                  </em>
                </h2>
                <p>
                  {page === 2
                    ? "在职位详情中记录面试时间、常见问题与复盘。"
                    : "在职位详情中设置提醒日期。到期后站内标记，仅提醒，不发送邮件。"}
                </p>
                {(page === 2
                  ? jobs.filter(
                      (x) => x.notes || x.meeting || interviews.includes(x),
                    )
                  : reminders
                ).map((x) => (
                  <article key={x.id}>
                    <button className="plain" onClick={() => edit(x)}>
                      {pair(x)}
                    </button>
                    <div>
                      {page === 2 ? (
                        <>
                          <b>{x.meeting?.replace("T", " ")}</b>
                          <p>{x.notes || "待准备"}</p>
                        </>
                      ) : (
                        <>
                          <b className={when(x) ? "hot" : ""}>
                            {x.remind} {when(x) ? " · 已到期" : ""}
                          </b>
                          <p>{x.next || "邮件跟进"}</p>
                        </>
                      )}
                    </div>
                    <button onClick={() => edit(x)}>编辑</button>
                    {page === 3 && (
                      <button
                        onClick={() =>
                          save(
                            jobs.map((y) =>
                              y.id === x.id
                                ? { ...y, remind: "", next: "已跟进" }
                                : y,
                            ),
                          )
                        }
                      >
                        <Check />
                        完成
                      </button>
                    )}
                  </article>
                ))}
                <button onClick={() => M("选择职位")}>
                  <Plus />
                  {page === 2 ? "添加面试记录" : "添加提醒"}
                </button>
              </section>
            )}
          </>
        )}
        <div className="privacy">
          <span>数据保存在此浏览器 · 不会自动投递</span>
          <button className="link" onClick={() => M("数据管理")}>
            备份与恢复
          </button>
        </div>
      </main>
      {modal && (
        <dialog
          key={modal}
          open
          ref={(el) => {
            if (el && !el.matches(":modal")) {
              el.close();
              el.showModal();
            }
          }}
          onCancel={() => M("")}
          className={modal === "职位对比" ? "wide" : ""}
        >
          <div className="sub">
            <h2>{modal}</h2>
            <button aria-label="关闭" className="plain" onClick={() => M("")}>
              <X />
            </button>
          </div>
          {modal === "简历匹配" ? (
            <>
              <Resume
                sharedState={sharedState}
                expand={(v) => {
                  T(v);
                  M("多平台搜索");
                }}
                published={[...published, ...community]}
                catalog={catalog.filter((x) => !hidden.includes(x.key))}
                collect={collect}
                seen={(x) =>
                  !demo &&
                  jobs.some((y) => y.url === x.url || y.sourceKey === x.key)
                }
                refreshJobs={run}
                busy={working}
                result={result}
                setResult={setResult}
              />
              {message && <p>{message}</p>}
            </>
          ) : modal === "数据管理" ? (
            dataPanel
          ) : modal === "示例数据" ? (
            <>
              <p>
                当前展示虚构的职位和进度，仅供体验。示例修改不会保存。添加第一条真实职位时，系统会移除全部示例。
              </p>
              <button className="primary" onClick={() => save([], true)}>
                清空示例，开始使用
              </button>
            </>
          ) : modal === "自动搜岗" ? (
            leads
          ) : modal === "多平台搜索" ? (
            <Platforms
              syncCommunity={syncCommunity}
              loadingShared={loadingShared}
              sharedState={sharedState}
              term={term}
              T={T}
              catalog={catalog}
              feed={feed}
              collect={collect}
              working={working}
              run={run}
              message={message}
              seen={(x) =>
                !demo &&
                jobs.some((y) => y.url === x.url || y.sourceKey === x.key)
              }
              add={({ url, source, china }) => {
                const old = !demo && jobs.find((y) => y.url === url);
                if (old) return edit(old);
                E({
                  ...blank(),
                  url,
                  area: china ? "中国" : "其他地区",
                  country: china ? "中国" : "",
                  lang: "待核实",
                  level: "未注明",
                  field: "其他",
                  sourceInfo: "来源 · " + source,
                  next: "核实岗位要求",
                });
                M("添加职位");
              }}
            />
          ) : modal === "选择职位" ||
            (modal === "职位对比" && selected.length < 2) ? (
            <>
              <p>
                {modal === "选择职位"
                  ? "选择一条职位记录"
                  : "请勾选至少两个职位"}
              </p>
              {jobs.map((x) => (
                <button
                  key={x.id}
                  className={"pick " + (chosen.includes(x.id) ? "chosen" : "")}
                  onClick={() =>
                    modal === "选择职位" ? edit(x) : toggle(x.id)
                  }
                >
                  {pair(x)}
                  {chosen.includes(x.id) && <Check />}
                </button>
              ))}
              {!jobs.length && empty}
            </>
          ) : modal === "职位对比" ? (
            <div className="scroll">
              <table className="compare">
                <tbody>
                  <tr>
                    <th>职位</th>
                    {selected.map((x) => (
                      <td key={x.id}>
                        <button className="plain" onClick={() => edit(x)}>
                          {pair(x)}
                        </button>
                      </td>
                    ))}
                  </tr>
                  {Object.entries({
                    country: "国家",
                    city: "城市",
                    field: "方向",
                    level: "职级",
                    lang: "工作语言",
                    de: "德语要求",
                    salary: "税前年薪",
                    visa: "签证 / 居留",
                    start: "入职时间",
                    date: "申请日期",
                    status: "当前状态",
                    next: "下一步行动",
                    remind: "提醒日期",
                  }).map(([k, v]) => (
                    <tr key={k}>
                      <th>{v}</th>
                      {selected.map((x) => (
                        <td key={x.id}>
                          {k === "salary" ? cash(x) : x[k] || "—"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!j.title?.trim() || !j.company?.trim())
                  return alert("请填写职位和公司");
                if (j.url && !/^https?:\/\//i.test(j.url))
                  return alert("请使用 http 或 https 链接");
                if (j.status === "待投递" && j.date)
                  return alert("已填写申请日期，请更新申请状态");
                if (
                  j.status === "已投递" &&
                  jobs.find((x) => x.id === j.id)?.status !== j.status &&
                  !confirm("确认你已在外部完成投递？这里只更新记录。")
                )
                  return;
                save(
                  exists
                    ? jobs.map((x) => (x.id === j.id ? j : x))
                    : [j, ...(demo ? [] : jobs)],
                  !exists,
                );
              }}
            >
              {demo && (
                <p>
                  {exists
                    ? "示例职位 · 修改仅供体验"
                    : "保存后将移除全部示例，开始记录真实申请。"}
                </p>
              )}
              <div className="grid">
                {input("title", "职位名称", "text", true)}
                {input("company", "公司", "text", true)}
                {input("country", "国家")}
                {input("city", "城市")}
                {opt("area", "地区", areas)}
                {opt("field", "方向", fields)}
                {opt("level", "职位级别", levels)}
                {input("lang", "工作语言", "text", true)}
                {opt("de", "德语要求", german)}
                {input("salary", "税前年薪（欧元）", "number")}
                {input("visa", "签证 / 居留限制")}
                {input("start", "入职时间")}
              </div>
              {j.sourceInfo && <p>{j.sourceInfo}</p>}
              {input("url", "申请链接", "url", false, "https://…")}
              {j.url && /^https?:\/\//i.test(j.url) && (
                <button
                  type="button"
                  onClick={() => {
                    if (
                      confirm(
                        "确认打开外部申请页面？请自行核对信息并手动提交，本站不会代投。",
                      )
                    )
                      window.open(j.url, "_blank", "noopener,noreferrer");
                  }}
                >
                  打开申请页面
                  <ExternalLink />
                </button>
              )}
              <div className="grid">
                {opt("status", "当前状态", stages)}
                {input("date", "申请日期", "date")}
                {input("next", "下一步行动")}
                {input("remind", "邮件跟进提醒", "date")}
              </div>
              {input("meeting", "面试时间（当地时间）", "datetime-local")}
              <label>
                面试准备与备注
                <textarea
                  rows={4}
                  value={j.notes || ""}
                  onChange={(e) => E({ ...j, notes: e.target.value })}
                />
              </label>
              {(!demo || !exists) && j.url && (
                <Share
                  job={j}
                  known={[...published, ...community].some(
                    (x) =>
                      x.url === j.url ||
                      (cleanLink(j.url) &&
                        cleanLink(j.url) === cleanLink(x.url)),
                  )}
                />
              )}
              <footer>
                {exists && (
                  <button
                    type="button"
                    className="hot"
                    onClick={() => {
                      if (confirm("确定删除这条职位记录？"))
                        save(jobs.filter((x) => x.id !== j.id));
                    }}
                  >
                    <Trash2 />
                    删除
                  </button>
                )}
                <span />
                <button type="button" onClick={() => M("")}>
                  取消
                </button>
                <button disabled={busy} className="primary">
                  {busy ? "保存中…" : "保存职位"}
                </button>
              </footer>
            </form>
          )}
        </dialog>
      )}
    </>
  );
}

createRoot(document.getElementById("root")!).render(<Page />);
