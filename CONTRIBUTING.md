# Contributing / 贡献指南

English and Chinese contributions are welcome. / 欢迎中英文代码、文档和问题反馈。

## Run locally / 本地验证

Use Node.js 22+ in the cloned project directory. No personal cloud credentials are required for the local test suite.

在克隆的项目目录使用 Node.js 22+。本地测试使用模拟 Worker、D1、R2，不需要你的真实云端凭据。

```sh
npm ci
npm run check
npm run lint
npm test
npm run audit:release
npm run audit:privacy
```

Keep changes focused and explain what changed, why, and how it was verified. For synchronization changes, preserve conflict copies, deletion semantics, device isolation and file integrity. Test legacy and current settings behavior when changing the plugin UI. Keep English and Chinese instructions aligned.

请说明修改内容、原因和验证方式。同步相关修改需保护冲突副本、删除传播、设备隔离和文件完整性；设置界面修改要考虑旧版与新版兼容。文档修改请同步维护中英文说明。

## Report a problem / 报告问题

Include OS, Obsidian/plugin versions, installation route, reproducible steps and the exact error. Use disposable sample notes. Do not post real notes, administrator/device tokens, private endpoints, `.data`, device ZIPs or plugin `data.json` files. Report security vulnerabilities through the private route in [SECURITY.md](SECURITY.md).

提供系统、Obsidian/插件版本、安装方式、复现步骤和错误文字，使用测试笔记。不要上传真实笔记、管理员或设备令牌、私密服务地址、`.data`、设备 ZIP 或插件 `data.json`。安全问题走 [SECURITY.md](SECURITY.md) 的私密渠道。

## Public identity and releases / 公开身份与发布

Use your intended public Git name and a GitHub no-reply email before committing. Check `git config user.name` and `git config user.email` locally; do not paste personal values into an issue. A clean working tree does not remove information in historical commits.

提交前设置你希望公开的 Git 名称及 GitHub 匿名邮箱，在本机检查 Git 身份即可，不要把私人邮箱贴到 Issue。当前文件干净不代表历史提交已经清理。

Only maintainers publish releases. Do not deploy to another person's account or include credentials in a pull request. Follow [RELEASING.md](docs/RELEASING.md); attest public build assets and keep generated device packages private.

Release 由维护者发布。不要部署到他人账号，不在 PR 中提交凭据。遵循[发布流程](docs/RELEASING.md)，为公开程序附件生成来源证明，设备配置包保持私密。

For a full reachable-history check, use `npm run audit:privacy -- --history`. Findings report categories and paths, never secret values. This pattern scan is not a guarantee against all forms of personal information.

检查可达 Git 历史可运行 `npm run audit:privacy -- --history`。结果只显示类别和位置，不打印匹配到的秘密。模式扫描不能保证识别所有个人信息，还需人工检查截图、附件和公开资料。
