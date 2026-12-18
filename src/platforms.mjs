export const cities = {
  全国: ["100010000", "410"],
  北京: ["101010100", "010"],
  上海: ["101020100", "020"],
  广州: ["101280100", "050020"],
  深圳: ["101280600", "050090"],
  杭州: ["101210100", "070020"],
  成都: ["101270100", "280020"],
};
export const markets = {
  德国: "de",
  荷兰: "nl",
  英国: "uk",
  法国: "fr",
  西班牙: "es",
  意大利: "it",
  比利时: "be",
  爱尔兰: "ie",
  波兰: "pl",
  奥地利: "at",
  瑞士: "ch",
  美国: "www",
  加拿大: "ca",
};
function link(base, params) {
  const u = new URL(base);
  u.search = new URLSearchParams(params);
  return u.href;
}
export function portals(term, city, market, place) {
  const q = term.trim(),
    l = place.trim();
  if (!q || !Object.hasOwn(cities, city) || !Object.hasOwn(markets, market))
    return [];
  const [boss, lie] = cities[city];
  return [
    [
      "BOSS直聘",
      link("https://www.zhipin.com/web/geek/job", { query: q, city: boss }),
    ],
    ["猎聘", link("https://www.liepin.com/zhaopin/", { key: q, city: lie })],
    [
      "实习僧",
      link("https://www.shixiseng.com/interns", {
        type: "intern",
        keyword: q,
        city,
      }),
    ],
    [
      "Indeed",
      link("https://" + markets[market] + ".indeed.com/jobs", { q, l }),
    ],
    [
      "领英 LinkedIn",
      link("https://www.linkedin.com/jobs/search/", {
        keywords: q,
        location: l,
      }),
    ],
    [
      "更多企业官网",
      link("https://www.google.com/search", {
        q:
          q +
          " " +
          l +
          " (site:careers.* OR site:jobs.* OR site:jobs.lever.co OR site:jobs.ashbyhq.com OR site:job-boards.greenhouse.io)",
      }),
    ],
  ];
}
export function identify(value) {
  try {
    const u = new URL(value.trim());
    if (!["https:", "http:"].includes(u.protocol) || u.username || u.password)
      return null;
    const name = [
      "zhipin.com",
      "liepin.com",
      "shixiseng.com",
      "indeed.com",
      "linkedin.com",
    ].findIndex(
      (domain) => u.hostname === domain || u.hostname.endsWith("." + domain),
    );
    return {
      url: u.href,
      source:
        ["BOSS直聘", "猎聘", "实习僧", "Indeed", "领英"][name] || u.hostname,
      china: name >= 0 && name < 3,
    };
  } catch {
    return null;
  }
}
