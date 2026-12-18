import { unzipSync, strFromU8 } from "fflate";
export async function extract(file) {
  if (!file || file.size > 8 * 1024 * 1024)
    throw Error("请选择不超过 8 MB 的文件。");
  if (/\.txt$/i.test(file.name)) return file.text();
  const data = new Uint8Array(await file.arrayBuffer());
  if (/\.docx$/i.test(file.name)) {
    const name = "word/document.xml";
    let found = false;
    const files = unzipSync(data, {
      filter: (f) => {
        if (f.name !== name) return false;
        if (found || f.originalSize > 5_000_000)
          throw Error("文档过大或无效。");
        found = true;
        return true;
      },
    });
    if (!files[name]) throw Error("请另存为标准 DOCX 或粘贴文字。");
    const s = strFromU8(files[name]);
    if (/<!DOCTYPE|<!ENTITY/i.test(s)) throw Error("不支持此文档格式。");
    const xml = new DOMParser().parseFromString(s, "application/xml");
    return Array.from(xml.getElementsByTagNameNS("*", "p"), (p) =>
      Array.from(p.getElementsByTagNameNS("*", "t"), (n) => n.textContent).join(
        "",
      ),
    ).join("\n");
  }
  if (!/\.pdf$/i.test(file.name)) throw Error("仅支持 PDF、DOCX、TXT。");
  const pdf = await import("pdfjs-dist/legacy/build/pdf.mjs");
  await import("pdfjs-dist/legacy/build/pdf.worker.mjs");
  const task = pdf.getDocument({
    data,
    isEvalSupported: false,
    useWasm: false,
    disableFontFace: true,
    useWorkerFetch: false,
    stopAtErrors: false,
  });
  try {
    const doc = await task.promise;
    if (doc.numPages > 20) throw Error("PDF 超过 20 页，请精简或粘贴文字。");
    let text = "";
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      text +=
        content.items.map((x) => x.str + (x.hasEOL ? "\n" : " ")).join("") +
        "\n";
      page.cleanup();
    }
    return text;
  } finally {
    await task.destroy();
  }
}
