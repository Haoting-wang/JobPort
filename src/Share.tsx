import { useState } from "react";
import { publicJob, draftURL } from "./community.mjs";
export default function Share({ job, known }) {
  const [open, O] = useState(false);
  if (known)
    return <p>共享职位库已有此链接，无需重复发布。你的个人记录不会公开。</p>;
  let data, error;
  try {
    data = publicJob(job);
  } catch (e) {
    error = e.message;
  }
  return (
    <section className="lead" style={{ overflowWrap: "anywhere" }}>
      <button type="button" onClick={() => O(!open)}>
        {open ? "收起预览" : "预览并分享职位"}
      </button>
      {open &&
        (error ? (
          <p>{error}</p>
        ) : (
          <>
            <p>
              <b>公开内容预览</b>
            </p>
            <p>
              {data.title} · {data.company}
              <br />
              {[data.country, data.city, data.area, data.field, data.level]
                .filter(Boolean)
                .join(" · ")}
              <br />
              {data.url}
            </p>
            <p>
              继续会把上面的字段发送至 GitHub
              并打开草稿。请先核对链接和文字，移除个人信息。需登录并在 GitHub
              提交后才会公开，账号名也将公开。不要添加简历、密钥或联系方式。
            </p>
            <small>
              社区收录 30 天。关闭 Issue 可下架，GitHub
              仍可能保留公开记录。保存个人职位无需分享。
            </small>
            <div className="extra">
              <button
                type="button"
                onClick={() =>
                  window.open(draftURL(data), "_blank", "noopener,noreferrer")
                }
              >
                继续到 GitHub 创建公开草稿
              </button>
            </div>
          </>
        ))}
    </section>
  );
}
