# LeadRescue AI · v0.3

[Try the demo](https://lxy123276.github.io/leadrescue-ai/) · 中文 / English / Bahasa Melayu

A browser-only sales follow-up demo for small teams in Malaysia. Track fictional leads in RM, prioritize follow-ups and estimate monthly ROI. No build step, paid API or account required. Templates work everywhere. Optional English AI suggestions run on compatible Chrome desktops. Nothing is sent automatically.

## Quick start

Open the demo above in a current version of Edge or Chrome. For local testing, download and unzip the repository, then open index.html with demo.js and app.js beside it. Browser storage may behave differently for local files.

1. Switch languages. Sample names and user-entered names stay unchanged.
2. Change 云杉设计 to Won. Won revenue increases from RM 1,800 to RM 6,600. Refresh to check browser storage.
3. Edit a fictional lead. Leave the phone blank for offline drafting. For a WhatsApp test, use only your own international number with country code. Opening WhatsApp shares the number and draft with that service via a URL. Review before sending.
4. Estimate ROI independently. Three extra deals at RM 400 gross profit each and RM 200 cost yield RM 1,000 net and 500% ROI. Zero cost shows a dash.

## Data and privacy

Use fictional data only. Leads and language are saved in localStorage for this browser and origin. No server sync, authentication, encryption or multi-tab conflict resolution. Use one tab. Other scripts on the same origin may access storage. Clearing site data removes records. Browser history may retain WhatsApp links. Never commit exports or credentials.

Export before importing or resetting. Import replaces the list after confirmation. Use the original UTF-8 CSV, up to 1,000 records and 1 MB. Opening and resaving with spreadsheets may alter phone numbers. Use the exact header, one record per line, plain decimal RM amounts, and optional 8–15 digit international numbers without +. Stages are pending, contact, won and closed.

```csv
name,value,status,phone
"Demo, Studio",4800,pending,
```

Priority = 50 for pending or 25 for contacted + 1 per full RM 100 (up to 50 additional points). Won and closed score zero. This is a sorting rule, not a conversion probability.

## Windows 升级与试用

将解压后的 index.html、app.js、demo.js、README.md 上传到仓库根目录，保留现有 LICENSE 和 .gitignore。发布后用 Ctrl + F5 刷新，确认左上角显示 v0.3。

仅使用虚构数据。线索保存在当前浏览器，清除网站数据会丢失。请先导出备份，导入和恢复示例都会在确认后替换全部线索。不要把 CSV 上传到公开仓库。起始话术来自模板，可选本机 AI 英文建议。点击 WhatsApp 会将号码和草稿传给第三方，发送前请核对收件人。

## License

MIT · See LICENSE.

## Optional AI / 本机 AI

Open Draft and select a tone. Generate in English uses the [Chrome Prompt API](https://developer.chrome.com/docs/ai/prompt-api) on supported devices. The first use may download Gemini Nano. Review the suggestion before choosing Replace. The model receives only a generic stage goal and tone. No lead names, phone numbers, amounts or existing draft text are included. No API key required.

打开「跟进话术」，选择语气，点击「生成英文建议」。首次下载模型建议使用 Wi-Fi。核对后才点击「用建议替换草稿」。需要中文或马来文，或设备不支持本机模型时，切换界面语言，点击「复制提示词」，自行粘贴到 ChatGPT，再将结果粘回草稿。复制不会自动打开第三方服务。v0.3 沿用 v0.2 的本地存储，升级前建议导出备份。
