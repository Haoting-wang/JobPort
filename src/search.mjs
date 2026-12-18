// Public Greenhouse board identifiers. Only the public listings endpoint is read.
export const boards = {
  flexport: "Flexport",
  uberfreight: "Uber Freight",
  talentprograms: "Hunter Douglas",
  hellofresh: "HelloFresh",
  deliveroo: "Deliveroo",
  wolt: "Wolt",
  via: "Via",
  fourkites: "FourKites",
  project44: "project44",
  airspace: "Airspace",
  flix: "Flix",
};
const regions = [
  [
    "中欧",
    "德国",
    /germany|deutschland|berlin|munich|hamburg|cologne|frankfurt|dresden|leipzig|stuttgart|düsseldorf/,
  ],
  ["中欧", "波兰", /poland|warsaw|krakow|wroclaw|gdansk|poznan/],
  ["西欧", "荷兰", /netherlands|amsterdam|rotterdam|eindhoven|utrecht/],
  [
    "西欧",
    "英国",
    /united kingdom|uk|england|london|manchester|birmingham|bristol|edinburgh|leeds/,
  ],
  ["西欧", "爱尔兰", /ireland|dublin|cork/],
  ["西欧", "比利时", /belgium|brussels|antwerp/],
  ["西欧", "法国", /france|paris|lyon/],
  ["西欧", "卢森堡", /luxembourg/],
  ["南欧", "西班牙", /spain|madrid|barcelona|valencia/],
  ["南欧", "葡萄牙", /portugal|lisbon|porto/],
  ["南欧", "意大利", /italy|milan|rome/],
  ["南欧", "希腊", /greece|athens/],
  ["中欧", "奥地利", /austria|vienna/],
  ["中欧", "瑞士", /switzerland|zurich|geneva/],
  ["中欧", "捷克", /czechia|czech republic|prague/],
  ["中欧", "匈牙利", /hungary|budapest/],
  ["中欧", "斯洛伐克", /slovakia|bratislava/],
  ["东欧", "罗马尼亚", /romania|bucharest/],
  ["东欧", "保加利亚", /bulgaria|sofia/],
  ["北欧", "丹麦", /denmark|copenhagen/],
  ["北欧", "芬兰", /finland|helsinki/],
  ["北欧", "瑞典", /sweden|stockholm/],
  ["北欧", "挪威", /norway|oslo/],
  ["北欧", "爱沙尼亚", /estonia|tallinn/],
  ["北欧", "拉脱维亚", /latvia|riga/],
  ["北欧", "立陶宛", /lithuania|vilnius/],
];
export function match(job, company, seen = Date.now(), broad = false) {
  const title = String(job.title || "").trim(),
    city = String(job.location?.name || "").trim();
  const desc = String(job.content || "")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/<[^>]*>|&\w+;/g, " ")
    .replace(/\s+/g, " ");
  const url = job.absolute_url;
  if (
    !/^https:\/\/[^/]+\//i.test(url) ||
    /\b(usa|united states|canada|ontario|texas|australia|india|ohio|kentucky|tn|tx|ma|ny|il|ca)\b/i.test(
      city,
    )
  )
    return;
  const place = regions.find((r) =>
    new RegExp("\\b(?:" + r[2].source + ")\\b", "i").test(city),
  );
  if (
    !place ||
    /\b(senior|sr|head|director|principal|lead|vp|staff|chief|iii)\b/i.test(
      title,
    )
  )
    return;
  const field =
    [
      [
        "供应链",
        /supply chain|supply planning|demand plan|procurement|purchas|inventory|sourcing/i,
      ],
      [
        "运输",
        /transport|freight|shipping|carrier|fleet|dispatch|import.export|last mile|air cargo/i,
      ],
      ["仓储", /warehous|fulfil+ment|distribution center/i],
      ["物流", /logistic|forwarding|distribution|order management/i],
      ["运营", /operations?/i],
    ].find((r) => r[1].test(title))?.[0] || (broad ? "其他" : "");
  if (
    !field ||
    (!broad &&
      /sales operations|marketing operations|people operations|revenue operations|security operations/i.test(
        title,
      ))
  )
    return;
  const intern = /\bintern(ship)?\b|working student/i.test(title);
  const junior =
    /\b(jr|junior|graduate|trainee|entry.level|apprentice|assistant|associate|coordinator|planner|clerk|specialist|analyst)\b/i.test(
      title,
    );
  if (
    !intern &&
    !junior &&
    !/entry.level|new graduates?|no experience/i.test(desc)
  )
    return;
  if (
    /\b([3-9]|1\d)\+? years? (of |relevant |professional |work ){0,4}experience/i.test(
      desc,
    ) ||
    (/\bmanager\b/i.test(title) && !/junior|trainee|graduate/i.test(title))
  )
    return;
  const language = desc + " " + title;
  if (!/\benglish\b/i.test(language)) return;
  const german = /\b(german|deutsch)\b/i.test(language);
  const optional =
    /\bgerman\b.{0,30}(plus|advantage|optional|bonus|nice.to.have|preferred)/i.test(
      language,
    );
  if (german && !optional) return;
  if (
    /(?:mandatory|required|essential|native|fluency in|fluent in)\s+(?:english (?:and|&) )?(?:dutch|french|polish|spanish|italian|swedish|danish|portuguese)\b|\b(dutch|polish|french|spanish|italian|swedish)\b.{0,25}(mandatory|required|essential)|fluen\w* (in )?(dutch|french|polish|spanish|italian|swedish)\b/i.test(
      language,
    )
  )
    return;
  const other =
    /\b(dutch|polish|french|spanish|italian|swedish|danish|portuguese)\b/i.test(
      language,
    );
  const [area, country] = place;
  return {
    key: url.split("?")[0] + "#" + (job.id || ""),
    url,
    company,
    city,
    country,
    area,
    title,
    seen,
    field,
    level: intern ? "实习" : "初级",
    lang: "英语（待核实）",
    de: optional ? "德语加分" : "未注明",
    reason:
      "根据岗位名称和招聘原文初筛。" +
      (other
        ? "原文也提到其他语言，请核实是否必需。"
        : "请核对工作语言、年限和工作许可。"),
    ...(broad
      ? {
          excerpt: desc
            .slice(
              Math.max(
                0,
                desc.search(
                  /qualifications|requirements|what you bring|your profile|what you.ll need|who you are/i,
                ),
              ),
            )
            .replace(/[\w.+-]+@[\w.-]+/g, "")
            .slice(0, 650),
        }
      : {}),
    visa: "待核实",
  };
}
export async function scan(request = fetch, sources = boards) {
  const time = Date.now(),
    catalog = new Map(),
    items = new Map(),
    failed = [];
  const queue = Object.entries(sources);
  async function worker() {
    while (queue.length) {
      const [id, company] = queue.shift();
      try {
        const r = await request(
          "https://boards-api.greenhouse.io/v1/boards/" +
            encodeURIComponent(id) +
            "/jobs?content=true",
          {
            signal: AbortSignal.timeout(15000),
            credentials: "omit",
            referrerPolicy: "no-referrer",
          },
        );
        if (!r.ok) throw Error("HTTP " + r.status);
        const data = await r.json();
        if (!Array.isArray(data.jobs)) throw Error("invalid board");
        for (const job of data.jobs) {
          const item = match(job, company, time);
          if (item) items.set(item.key, item);
          const extra = match(job, company, time, true);
          if (extra) catalog.set(extra.key, extra);
        }
      } catch {
        failed.push(company);
      }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  if (failed.length === Object.keys(sources).length)
    throw Error("所有招聘源都暂时无法访问");
  return {
    scan: { time, total: items.size, failed },
    items: [...items.values()],
    catalog: [...catalog.values()],
  };
}
