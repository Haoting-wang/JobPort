import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { configured, projectURL, publicKey } from "./cloud.mjs";
const enabled =
  configured(projectURL, publicKey) &&
  location.origin === "https://haoting-wang.github.io" &&
  /^\/JobPort\/(index\.html)?$/.test(location.pathname);
const authKey = enabled
  ? sessionStorage.getItem("jobport-auth-tab") ||
    "jobport-" + crypto.randomUUID()
  : "";
if (enabled) sessionStorage.setItem("jobport-auth-tab", authKey);
const db = enabled
  ? createClient(projectURL, publicKey, {
      auth: {
        storage: window.sessionStorage,
        storageKey: authKey,
        flowType: "pkce",
        detectSessionInUrl: false,
      },
    })
  : null;
export default function Account({ Workspace }) {
  const [user, U] = useState(null),
    [ready, R] = useState(!db),
    [mode, M] = useState(""),
    [email, E] = useState(""),
    [msg, A] = useState(""),
    [busy, B] = useState(false);
  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((event, session) => {
      U(session?.user || null);
      if (session || event === "SIGNED_OUT") {
        M("");
        E("");
        A("");
      }
      R(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(e) {
    e.preventDefault();
    if (!db || busy) return;
    B(true);
    A("");
    const password = e.currentTarget.elements.password.value;
    try {
      const credentials = { email: email.trim(), password };
      const { data, error } =
        mode === "注册"
          ? await db.auth.signUp({
              ...credentials,
              options: { emailRedirectTo: location.origin + location.pathname },
            })
          : await db.auth.signInWithPassword(credentials);
      if (error) {
        A(
          error.code === "email_address_not_authorized"
            ? "当前邮件服务只允许项目团队邮箱注册，其他用户请先使用访客模式。"
            : error.status === 429
              ? "邮件或登录请求过多，请稍后重试。"
              : mode === "注册"
                ? "注册未完成。请检查邮箱格式、密码强度和邮件服务。"
                : "登录失败，请检查邮箱、密码及邮箱验证状态。",
        );
        return;
      }
      if (!data.session) {
        M("登录");
        A("如收到验证邮件，请点击确认链接后回到这个页面，用邮箱密码登录。");
      }
    } catch {
      A("连接失败，请稍后重试。");
    } finally {
      B(false);
    }
  }
  async function logout() {
    if (!db || busy) return;
    B(true);
    try {
      await db.auth.signOut({ scope: "local" });
    } finally {
      sessionStorage.removeItem(authKey);
      location.replace(location.pathname);
    }
  }
  if (!ready) return <p role="status">正在加载个人工作台…</p>;
  return (
    <>
      <Workspace
        key={user?.id || "guest"}
        user={user}
        db={user ? db : null}
        account={
          user ? (
            <>
              <span>个人工作台 · {user.email}</span>
              <button disabled={busy} onClick={logout}>
                退出登录
              </button>
            </>
          ) : (
            <>
              <span>访客工作台 · 仅本标签页，关闭前请导出</span>
              {db ? (
                <button
                  onClick={() => {
                    A("");
                    M("登录");
                  }}
                >
                  登录 / 注册
                </button>
              ) : (
                <span>云端账号尚未启用</span>
              )}
            </>
          )
        }
      />
      {mode && (
        <dialog
          className="accountDialog"
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => M("")}
        >
          <div className="sub">
            <h2>邮箱{mode}</h2>
            <button disabled={busy} onClick={() => M("")}>
              关闭
            </button>
          </div>
          <p>
            登录后加载该账号的职位、面试和提醒。访客数据不会自动导入。共用设备请在用完后退出。
          </p>
          <form key={mode} onSubmit={submit}>
            <label>
              邮箱
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => E(e.target.value)}
              />
            </label>
            <label>
              密码
              <input
                required
                name="password"
                type="password"
                minLength={mode === "注册" ? 8 : 1}
                placeholder={mode === "注册" ? "至少 8 位" : ""}
                autoComplete={
                  mode === "注册" ? "new-password" : "current-password"
                }
              />
            </label>
            <p role="status">{msg}</p>
            <div className="extra">
              <button className="primary" disabled={busy}>
                {busy ? "请稍候…" : mode}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  A("");
                  M(mode === "注册" ? "登录" : "注册");
                }}
              >
                {mode === "注册" ? "已有账号，登录" : "注册新账号"}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </>
  );
}
