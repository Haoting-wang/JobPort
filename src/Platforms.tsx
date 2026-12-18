import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { cities, markets, portals, identify } from "./platforms.mjs";
export default function Platforms({
  term,
  T,
  catalog,
  collect,
  seen,
  run,
  working,
  feed,
  message,
  add,
}) {
  const [city, C] = useState("全国"),
    [market, D] = useState("德国"),
    [place, L] = useState(""),
    [raw, U] = useState(""),
    [query, Q] = useState(term),
    [area, A] = useState("全部"),
    [limit, N] = useState(12);
  const links = portals(term, city, market, place),
    job = identify(raw);
  const results = catalog
    .filter(
      (x) =>
        (area === "全部" ||
          (area === "中国" ? x.area === "中国" : x.area !== "中国")) &&
        [x.company, x.country, x.city, x.title, x.field]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => +b.seen - +a.seen);
  function buttons(list) {
    return (
      <div className="extra">
        {list.map(([name, url]) => (
          <a key={name} href={url} target="_blank" rel="noopener noreferrer">
            {name}
            <ExternalLink size={15} />
          </a>
        ))}
      </div>
    );
  }
  return (
    <div className="portals">
      <p>
        点击平台后在新页面搜索，可能需要登录或重新选择城市。只传搜索条件，不发送简历或密钥。
      </p>
      <label>
        职位关键词
        <input
          value={term}
          maxLength={150}
          onChange={(e) => {
            T(e.target.value);
            Q(e.target.value);
          }}
        />
      </label>
      <div className="extra">
        {[
          "物流",
          "供应链",
          "运输",
          "仓储",
          "运营",
          "Logistics",
          "Supply Chain",
          "Transport",
          "Warehouse",
          "Operations",
        ].map((k) => (
          <button
            key={k}
            className={k === term ? "chosen" : ""}
            onClick={() => {
              T(k);
              Q(k);
            }}
          >
            {k}
          </button>
        ))}
      </div>
      {!links.length && <p>请输入关键词以显示搜索入口。</p>}
      <label>
        国内城市
        <select value={city} onChange={(e) => C(e.target.value)}>
          {Object.keys(cities).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      {buttons(links.slice(0, 3))}
      <div className="grid">
        <label>
          Indeed 站点
          <select value={market} onChange={(e) => D(e.target.value)}>
            {Object.keys(markets).map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label>
          海外地点（可选）
          <input
            value={place}
            placeholder="如 Berlin 或 Europe"
            onChange={(e) => L(e.target.value)}
          />
        </label>
      </div>
      {buttons(links.slice(3))}
      <section className="lead">
        <b>保存外部职位</b>
        <label>
          粘贴职位链接
          <input
            type="url"
            placeholder="https://…"
            value={raw}
            onChange={(e) => U(e.target.value)}
          />
        </label>
        {raw && !job && <p>请输入有效的 HTTP 或 HTTPS 职位链接。</p>}
        <button disabled={!job} onClick={() => add(job)}>
          填写职位信息{job ? " · " + job.source : ""}
        </button>
      </section>
      <section className="lead">
        <b>企业职位库 · {results.length} 条匹配</b>
        <p>
          企业公开招聘页每日同步。欧洲以英语初级岗为主，中国收录博世中国列表前
          100 条中的部分职位。可单独搜索公司、城市或方向。
        </p>
        <div className="grid">
          <label>
            搜索企业职位
            <input
              type="search"
              value={query}
              onChange={(e) => Q(e.target.value)}
            />
          </label>
          <label>
            范围
            <select value={area} onChange={(e) => A(e.target.value)}>
              {["全部", "欧洲", "中国"].map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="extra">
          <button onClick={() => Q("")}>清空关键词</button>
          <button disabled={working} onClick={run}>
            {working ? "同步中…" : "同步企业职位"}
          </button>
        </div>
        <small>
          {feed.scan
            ? "最近同步尝试 " + new Date(feed.scan.time).toLocaleString("zh-CN")
            : "暂无同步记录"}
          {feed.scan?.failed?.length
            ? " · 未更新 " + feed.scan.failed.join("、")
            : ""}
        </small>
        {message && <p>{message}</p>}
        {!results.length && <p>暂无匹配，试试清空关键词或切换范围。</p>}
        {results.slice(0, limit).map((x) => (
          <section className="lead" key={x.key}>
            <strong>{x.title}</strong>
            <p>
              {x.company} · {x.country} · {x.city} · {x.level}
            </p>
            <small>
              {x.reason} 最近读取于{" "}
              {new Date(x.seen).toLocaleDateString("zh-CN")}
            </small>
            <div className="extra">
              <a href={x.url} target="_blank" rel="noreferrer">
                企业原文 <ExternalLink size={15} />
              </a>
              <button disabled={seen(x)} onClick={() => collect(x)}>
                {seen(x) ? "已添加" : "加入待投递"}
              </button>
            </div>
          </section>
        ))}
        {results.length > limit && (
          <button onClick={() => N(limit + 12)}>显示更多</button>
        )}
      </section>
    </div>
  );
}
