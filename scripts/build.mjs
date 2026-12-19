import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
const bundle = await build({
  entryPoints: ["src/page.tsx"],
  bundle: true,
  write: false,
  jsx: "automatic",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  target: ["es2021"],
  legalComments: "inline",
});
const css = await readFile("src/globals.css", "utf8");
let notices = "";
for (const pkg of [
  "react",
  "react-dom",
  "scheduler",
  "lucide-react",
  "fflate",
  "pdfjs-dist",
])
  notices +=
    pkg +
    "\n" +
    (await readFile("node_modules/" + pkg + "/LICENSE", "utf8")) +
    "\n";
for (const pkg of [
  "@supabase/supabase-js",
  "@supabase/auth-js",
  "@supabase/postgrest-js",
  "@supabase/storage-js",
  "@supabase/functions-js",
  "@supabase/realtime-js",
  "@supabase/phoenix",
  "iceberg-js",
  "tslib",
]) {
  const ext = pkg === "tslib" ? ".txt" : pkg.endsWith("phoenix") ? ".md" : "";
  notices +=
    pkg +
    "\n" +
    (await readFile("node_modules/" + pkg + "/LICENSE" + ext, "utf8")) +
    "\n";
}
await writeFile("THIRD_PARTY_NOTICES.txt", notices);
await writeFile(
  "index.html",
  `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>职航 · 欧洲求职管理</title><style>${css}</style></head><body><div id="root">加载中，请启用 JavaScript。</div><script>${bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script")}</script><!--${notices.replaceAll("--", "- -")}--></body></html>`,
);
