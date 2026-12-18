import Share from "./Share";
import { useEffect, useRef, useState } from "react";
import {
  FileUp,
  ShieldCheck,
  Sparkles,
  Plus,
  ExternalLink,
} from "lucide-react";
import {
  services,
  scrub,
  shortlist,
  modelPayload,
  analyze,
} from "./profile.mjs";
import { extract } from "./extract.mjs";
export default function Resume({
  published,
  sharedState,
  expand,
  catalog,
  collect,
  seen,
  refreshJobs,
  busy,
  result,
  setResult,
}) {
  const [cv, setCV] = useState(""),
    [goal, G] = useState(""),
    [where, L] = useState(""),
    [intern, I] = useState(true);
  const [provider, P] = useState("OpenAI"),
    [model, N] = useState(services.OpenAI.model);
  const [stage, B] = useState(""),
    [error, A] = useState(""),
    [agree, S] = useState(false),
    [filename, F] = useState("");
  const key = useRef<HTMLInputElement>(null),
    controller = useRef<AbortController | null>(null),
    top = useRef<HTMLDivElement>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const rows = shortlist(catalog, cv, goal, where, intern);
  useEffect(
    () => S(false),
    [catalog.map((x) => x.key + "|" + x.seen).join(",")],
  );
  const ready = cv.trim().length >= 30 && cv.length <= 16000 && !stage;
  const home = () => top.current?.closest("dialog")?.scrollTo(0, 0);
  const change = () => {
    S(false);
    A("");
  };
  async function upload(f) {
    if (!f) return;
    change();
    B("正在本地提取…");
    setCV("");
    F("");
    try {
      const text = scrub(await extract(f));
      if (text.length < 30)
        throw Error("可读文字太少，扫描件请先识别文字再粘贴。");
      setCV(text);
      F(f.name);
    } catch (e) {
      A(
        e?.message?.match(/[\u4e00-\u9fff]/)
          ? e.message
          : "文件无法读取，请检查是否加密，或直接粘贴简历。",
      );
    } finally {
      B("");
    }
  }
  function finish(data) {
    setResult(data);
    setCV("");
    F("");
    if (key.current) key.current.value = "";
    S(false);
    home();
  }
  function localMatch() {
    const hits = rows.filter((r) => r.value > 0).slice(0, 12);
    finish({
      local: true,
      skills: [],
      keywords: [],
      matches: hits.map((r) => ({
        job: r.j,
        why: "匹配词 · " + r.hits.join("、"),
        gap: "仅按关键词排序，请核对语言、年限和工作许可。",
      })),
    });
  }
  async function start() {
    if (!ready || !agree || !key.current?.value.trim() || !model.trim()) {
      A("请填写模型、API Key 并确认发送。");
      return;
    }
    if ([cv, goal, model].some((v) => v.includes(key.current.value.trim()))) {
      A("请从正文和目标岗位中删除密钥。");
      return;
    }
    A("");
    B("正在分析简历并匹配岗位…");
    const ac = new AbortController();
    controller.current = ac;
    const timer = setTimeout(() => ac.abort(), 90000);
    try {
      const data = await analyze(
        provider,
        key.current.value,
        modelPayload(model.trim(), cv.trim(), goal, rows),
        rows,
        ac.signal,
      );
      if (!ac.signal.aborted) finish(data);
    } catch (e) {
      A(
        ac.signal.aborted
          ? "请求取消或超时，已发送的内容无法撤回。"
          : e instanceof TypeError
            ? "连接失败。请检查网络或服务商是否允许浏览器跨域调用，也可以使用本地匹配。"
            : e?.message?.match(/[\u4e00-\u9fff]/)
              ? e.message
              : "无法解析响应，请检查模型设置。",
      );
    } finally {
      clearTimeout(timer);
      if (key.current) key.current.value = "";
      B("");
      S(false);
    }
  }
  if (result)
    return (
      <div ref={top} className="cv">
        <div className="scan">
          <strong>
            {result.local ? "本地关键词匹配" : "简历分析结果"} ·{" "}
            {result.matches.length} 个岗位
          </strong>
          <small>仅本次页面有效。刷新或清除后消失，已收藏的职位保留。</small>
          {result.education && (
            <p>
              <b>教育背景　</b>
              {result.education}
            </p>
          )}
          {result.experience && (
            <p>
              <b>经验摘要　</b>
              {result.experience}
            </p>
          )}
          <div className="tokens">
            {result.skills.map((v, i) => (
              <span key={i}>{v}</span>
            ))}
          </div>
        </div>
        <div className="extra">
          <button
            onClick={() => {
              setResult(null);
              G("");
              L("");
              home();
            }}
          >
            清除结果并重新匹配
          </button>
        </div>
        {result.keywords.length > 0 && (
          <>
            <b>扩展搜索 · 多平台</b>
            <small>选择关键词预填搜索框，再选择招聘平台。</small>
            <div className="extra">
              {result.keywords.map((v, i) => (
                <button key={i} onClick={() => expand(v)}>
                  {v}
                </button>
              ))}
            </div>
          </>
        )}
        {!result.matches.length && (
          <p>
            本次没有合适的岗位。可尝试放宽地点条件，或更新职位库后重新匹配。
          </p>
        )}
        {!result.local && (
          <small>
            分数是模型对岗位适配度的估计，不代表录用概率。请核对招聘原文。
          </small>
        )}
        {result.matches.map(({ job, why, gap, score }) => (
          <section className="lead" key={job.key}>
            {score != null && <em style={{ float: "right" }}>{score} / 100</em>}
            <strong>{job.title}</strong>
            <small>
              {job.company} · {job.city} · {job.level} ·{" "}
              {job.community ? "社区分享，待核实" : "企业同步"}
            </small>
            <p>{why}</p>
            {published.some((x) => x.url === job.url) ? (
              <small>已在共享库 · 评分与匹配理由仅自己可见</small>
            ) : (
              <Share job={job} known={false} />
            )}
            {gap && <div>需核实 · {gap}</div>}
            <div className="extra">
              <button
                className="primary"
                disabled={seen(job)}
                onClick={() => collect(job)}
              >
                <Plus />
                {seen(job) ? "已在列表" : "加入待投递"}
              </button>
              <a
                href={job.url}
                rel="noreferrer"
                target="_blank"
                onClick={(e) => {
                  if (!confirm("打开招聘原文？申请仍需你手动提交。"))
                    e.preventDefault();
                }}
              >
                查看原文
                <ExternalLink />
              </a>
            </div>
          </section>
        ))}
      </div>
    );
  return (
    <div ref={top} className="cv">
      <div className="scan">
        <strong>
          <ShieldCheck /> 先在本地提取，再决定是否发送
        </strong>
        <small>原文件留在设备上。可直接使用本地匹配，无需 API Key。</small>
      </div>
      <fieldset disabled={!!stage}>
        <label className="pickCV">
          <FileUp />
          {filename || "选择个人简历"}
          <small>PDF 文字版、DOCX 或 TXT · 最大 8 MB</small>
          <input
            aria-label="上传简历"
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={(e) => {
              upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        <label>
          简历正文 · {cv.length} / 16000 字符
          <textarea
            spellCheck={false}
            autoComplete="off"
            rows={6}
            placeholder="也可以直接粘贴教育经历、技能和工作经验，至少 30 个字符。"
            value={cv}
            onChange={(e) => {
              setCV(e.target.value);
              change();
            }}
          />
        </label>
        <div className="extra">
          <button
            onClick={() => {
              setCV(scrub(cv));
              change();
            }}
          >
            隐藏常见邮箱、号码和链接
          </button>
          <button
            onClick={() => {
              setCV("");
              F("");
              change();
            }}
          >
            清空正文
          </button>
        </div>
        <small>
          自动隐藏可能有遗漏，请手动删除姓名、住址等隐私信息。
          {cv.length > 16000 ? "请精简至 16000 字符以内。" : ""}
        </small>
        <div className="grid">
          <label>
            目标岗位（可选）
            <input
              value={goal}
              maxLength={150}
              placeholder="例如 Logistics Planner"
              onChange={(e) => {
                G(e.target.value);
                change();
              }}
            />
          </label>
          <label>
            地点（逗号分隔）
            <input
              value={where}
              maxLength={150}
              placeholder="德国，荷兰，London"
              onChange={(e) => {
                L(e.target.value);
                change();
              }}
            />
          </label>
        </div>
        <label className="inlineCV">
          <input
            type="checkbox"
            checked={intern}
            onChange={(e) => {
              I(e.target.checked);
              change();
            }}
          />
          包含实习岗位
        </label>
        <div className="extra">
          <b>共享职位库 {catalog.length} 条</b>
          <button
            onClick={() => {
              change();
              refreshJobs();
            }}
            disabled={busy}
          >
            {busy ? "正在更新…" : "更新职位库"}
          </button>
        </div>
        <small>
          按地点和关键词初筛出 {rows.length} 条，最多 32
          条。企业和社区公开岗位均参与个人匹配。社区信息未经核实。简历和评分不会写入共享库。
          {sharedState}
        </small>
        <button
          className="localMatch"
          disabled={!ready || !rows.length || busy}
          onClick={localMatch}
        >
          仅在本地匹配
        </button>
        <h3>
          <Sparkles /> 用个人 API 深度匹配
        </h3>
        <div className="grid">
          <label>
            模型服务
            <select
              value={provider}
              onChange={(e) => {
                P(e.target.value);
                N(services[e.target.value].model);
                if (key.current) key.current.value = "";
                change();
              }}
            >
              {Object.keys(services).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            模型名称
            <input
              value={model}
              autoComplete="off"
              maxLength={100}
              onChange={(e) => {
                N(e.target.value);
                change();
              }}
            />
          </label>
        </div>
        <label>
          个人 API Key
          <input
            ref={key}
            type="password"
            autoComplete="new-password"
            spellCheck={false}
            placeholder="仅用于本次请求，不写入浏览器存储"
            onChange={change}
          />
        </label>
        <small>
          浏览器直连 {new URL(services[provider].endpoint).host}
          。请用临时、低额度、权限受限的个人密钥。不要在共享设备上使用。服务商可能留存输入并按量收费。
          {provider === "OpenRouter"
            ? "OpenRouter 也会转发至下游模型提供商。"
            : ""}
        </small>
        <details>
          <summary>查看将发送的内容（不含密钥）</summary>
          <pre>
            {JSON.stringify(
              modelPayload(model, cv.trim(), goal, rows),
              null,
              2,
            )}
          </pre>
        </details>
        <label className="inlineCV">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => S(e.target.checked)}
          />
          我已核对正文，同意将正文、目标岗位与 {rows.length} 条职位摘要发给{" "}
          {provider}，接受可能产生的 API 费用。
        </label>
        <button
          className="primary localMatch"
          disabled={!ready || !agree || busy}
          onClick={start}
        >
          <Sparkles />
          {rows.length ? "分析简历并寻找岗位" : "仅分析简历，生成搜索词"}
        </button>
      </fieldset>
      {stage && <p role="status">{stage}</p>}
      {stage.startsWith("正在分析") && (
        <button onClick={() => controller.current?.abort()}>取消请求</button>
      )}
      {error && (
        <p role="alert" className="hot">
          {error}
        </p>
      )}
    </div>
  );
}
