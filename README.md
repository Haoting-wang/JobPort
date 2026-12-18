# 职航 · JobPort

用中文管理欧洲物流、供应链、运输、仓储和运营职位。无需注册账号或配置数据库。首屏是虚构示例，保存第一条个人记录时示例会消失。点“示例数据”也可以直接清空示例。

## 快速体验

用现代桌面浏览器打开根目录的 `index.html`。网页已包含样式、脚本和图标，管理职位可以离线使用。搜索招聘信息需要联网。手机上的文件预览可能不执行脚本，推荐使用下面的 Pages 网址。

## 在 GitHub Pages 发布并启用每日搜岗

1. 在 [GitHub](https://github.com/new) 创建空仓库，例如 JobPort。选择支持 Pages 的仓库可见性。只上传项目文件，切勿上传私人备份。
2. 解压项目，确保 `index.html`、`package.json`、`src` 和隐藏目录 `.github` 在仓库根目录。推荐用 GitHub Desktop 或下面的 Git 命令提交全部文件，网页拖放容易遗漏隐藏目录。把命令中的 YOUR_NAME 和仓库名换成自己的。
3. 在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。确认 **Actions** 标签页中能看见 **JobPort Pages**。
4. 打开 **Actions → JobPort Pages → Run workflow**，选择 main 分支运行。若上传时首次运行失败，在启用 Pages 后重新运行。成功后打开 deploy 步骤提供的网址，常见格式为 `https://YOUR_NAME.github.io/JobPort/`。用 iPhone Safari 访问这个网址，可以添加到主屏幕。
5. 工作流会在 main 分支推送及每天柏林时间上午 9 时触发。GitHub 可能延迟执行。定时执行依赖默认分支和 Actions 保持启用。在 Actions 中检查每次执行结果。

```bash
git init -b main
git add .
git status
git commit -m "Initial JobPort release"
git remote add origin https://github.com/YOUR_NAME/JobPort.git
git push -u origin main
```

只需要静态管理页面时，可以单独上传 `index.html`，选择从 main 的根目录发布。仅上传该文件没有每日任务。

## 使用

- 在“自动搜岗”中浏览候选岗位、查看招聘原文或加入待投递。加入前先确认职位与公司，补录薪资、工作许可和入职要求。原文打开前需确认。申请由你亲自在招聘平台提交。
- 勾选两条以上记录进行对比。英语优先排序会提高物流、供应链和运输岗的优先级。无需德语筛选包含德语加分，未注明的岗位不计入。
- 在职位详情中记录申请日期、状态、下一步行动、面试时间和笔记。薪资按税前欧元年薪记录。累计已投递包含已进入面试等后续阶段的申请。
- 跟进日期在打开网页时显示站内提醒。不会发送邮件、自动投递或推送手机通知。
- 点右上角设置或底部“备份与恢复”，导出未加密的 JSON 备份。导入会要求确认并替换现有职位。忽略列表与搜索缓存不包含在备份内。

## 隐私和数据边界

页面将职位、面试和跟进保存在当前浏览器的 localStorage。换设备、换域名、移动本地文件、清理网站数据或退出隐私窗口都可能无法看到原记录。请定期离线备份。GitHub Pages 不提供个人数据同步。不要在共享电脑输入敏感信息，也不要在同一域名下托管不受信任的脚本。旧网站的个人数据与账号不会随项目发布。

工作流只发布网页、公开招聘结果和第三方声明，不需要填写个人令牌、简历或 API 密钥。公开仓库的源代码、公开页面及搜索结果可被其他人查看。浏览器立即搜索会直接访问 Greenhouse，手动搜索会将所选关键词和地点提交至搜索平台。

## 数据源和局限

从 [Greenhouse Job Board API](https://developers.greenhouse.io/job-board.html) 只读获取已配置企业的公开职位。公司列表、地点和筛选规则位于 `src/search.mjs`。修改 boards 可扩展来源。关键词初筛不能覆盖所有欧洲职位，可能误判同名城市、语言、签证及年限。请以原文为准。实习排在初级岗位之后。

定时任务构建最新的公开候选列表，网站隐藏超过 14 天的搜索结果。部分来源失败会标出公司名。全部失败时定时发布停止，保留上次部署。直接打开本地 HTML 时，点“立即搜岗”尝试联网，若浏览器限制跨域访问，可用手动搜索或启用 Actions。

## 本地开发

安装 Node.js 24 和 npm 后在项目根目录执行以下命令。

```bash
npm ci
npm test
npm run build
npm run scan
python -m http.server 8080 --bind 127.0.0.1
```

访问 http://127.0.0.1:8080/ 。最后两步可选。生成的 jobs.json 只包含公开岗位，已列入 .gitignore。修改源码后重新构建，不要手动编辑打包后的 HTML。第三方声明见 THIRD_PARTY_NOTICES.txt。项目自身尚未指定开源许可证，正式开源前请自行选定并添加。

参考 [GitHub Pages 工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) 和 [定时任务](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#onschedule)。
