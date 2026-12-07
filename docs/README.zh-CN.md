# Vault Cloud Sync：用自己的 Cloudflare 同步 Obsidian

**电脑、iPhone/iPad 和安卓共享笔记，云端数据放在你自己的账号里。**

[English](../README.md) · [官方插件安装页](https://community.obsidian.md/plugins/ob-collector) · [最新版本](https://github.com/javakenn/vault-cloud-sync/releases/latest)

这是 MIT 开源的 Obsidian 插件和完整自部署后端。你只需在电脑部署一次 Cloudflare Worker、D1 和私有 R2，然后给各设备分别导入连接配置。无需作者托管的同步账号或作者提供的密钥。

## 它的价值

| 你的需求 | 项目提供的能力 |
| --- | --- |
| 自己掌握云端存储 | Worker、数据库和私有 R2 都在自己的 Cloudflare 账号中，没有共用的作者后端。 |
| 保留普通笔记文件 | 同步 Markdown 与普通附件，其他收藏工具和插件保存到仓库的文件也能同步。 |
| 多设备编辑 | 双向同步、并发编辑的冲突副本、文件历史与恢复。 |
| 管理设备访问 | 每次安装使用独立令牌，设备丢失后可撤销后续访问。 |
| 工作与生活分开 | 使用不同云端仓库 ID 隔离内容；同 ID 的设备共享笔记。 |
| 检查、修改或自行维护 | 插件、后端、部署向导和自动化测试一起开源。 |

适合愿意运行一次初始化命令、维护自己云端资源的用户。代码免费，Cloudflare 可能按用量收费；本项目与官方 Obsidian Sync 是不同服务。当前没有端到端加密，不保证手机持续后台同步，也不能代替独立备份。

```text
电脑本地仓库 ─┐                   你自己的 Cloudflare 账号
              ├── HTTPS ── Worker ── D1（设备与版本元数据）
iPhone 仓库 ──┤                   └─ 私有 R2（文件内容块）
安卓仓库 ─────┘
```

每个设备保留普通的本地 Obsidian 仓库。笔记同步不依赖 Git；GitHub 仓库只是下载代码的地方。网页剪藏、微信收藏等由你选择的工具负责，本项目同步它们保存下来的文件。

## 先分清四件事

| 名称 | 是什么 | 每台设备要做吗 |
| --- | --- | --- |
| Cloudflare 项目 | 云端后端及存储资源 | 只部署一次。 |
| 本地笔记仓库 | Obsidian 打开的文件夹 | 各设备各有一份。 |
| 插件 | 安装在本地仓库中的程序 | 每个仓库单独安装、启用。 |
| 设备配置 | 服务地址、设备令牌等连接信息 | 每次安装独立一份，不能复用其他设备身份。 |

推荐顺序：**部署自己的后端 → 电脑先同步测试笔记 → 手机下载并回传测试 → 接入已备份的真实仓库。**

## 1. 准备电脑和 Cloudflare

1. 安装 [Obsidian](https://obsidian.md/download)、[Node.js 22+](https://nodejs.org/en/download) 和 [Git](https://git-scm.com/downloads)。在终端/PowerShell 运行 `node --version`、`npm --version`、`git --version`，确认都可用。
2. 登录自己的 [Cloudflare 控制台](https://dash.cloudflare.com/)，进入 **R2 Object Storage** 完成首次开通。可能需要填写付款方式并接受 Cloudflare 计费条款。向导不会购买付费 Workers 套餐或域名。
3. 给真实笔记保留备份。准备同步的工作副本应在非 iCloud、OneDrive、Dropbox 等管理的本地目录。Mac 可使用用户主目录下的 `Vaults`；Documents/Desktop 可能已在 iCloud 中，不能只凭目录名判断。

手机不需要安装 Node.js、Git 或重新部署后端。

## 2. 一次部署：创建自己的云端服务

在电脑终端运行：

```sh
git clone https://github.com/javakenn/vault-cloud-sync.git
cd vault-cloud-sync
npm ci
npm run setup:cloudflare
```

完成浏览器中的 Cloudflare 授权，选择自己的账号，输入新项目名称，例如 `my-vault-sync`。名称是 3–48 位小写字母、数字或连字符，以字母开头。它是服务器资源名，不是本地仓库名。

等待向导完成 Worker、D1、私有 R2、数据库迁移及设备配置生成。成功后会显示**你的实际服务网址**和文件路径。示例 `https://my-vault-sync.your-account.workers.dev` 只是格式占位，不能直接拿来连接。此时还没有上传笔记。

默认云端仓库 ID 为 `notes`。以下路径均相对于刚克隆的项目目录：

| 文件 | 用途 |
| --- | --- |
| `.data/admin-secret.json` | 管理网页登录，只使用 `ADMIN_TOKEN` 的值。 |
| `.data/devices/notes/mac.json` | 第一台电脑的设备连接配置。 |
| `.data/devices/notes/iphone.json`、`android.json` | 对应手机的独立配置。 |
| `.data/devices/notes/mac-vault.zip` | 可选：含插件和连接配置的新电脑仓库。 |
| `.data/setup-state.json` | 初始化进度与实际服务网址。 |
| `wrangler.local.jsonc` | 自己的资源绑定，后续更新后端使用。 |

`.data` 是隐藏目录；Mac Finder 按 `Command+Shift+.` 可显示隐藏文件。请保留项目目录并私密备份 `.data`。**设备 JSON、设备 ZIP 和本地绑定文件不能上传到公开仓库、Issue 或 Release。**

遇到授权或网络失败，处理后从同一项目目录重试，不要随意删除初始化状态或数据库。详见[自部署与恢复](SELF-HOSTING.md)。

## 3. 电脑：创建本地仓库并添加插件

1. 先备份。创建一个空的本地测试仓库，或打开已有仓库的本地工作副本。若原仓库在 iCloud 中，先关闭各端 Obsidian，复制**整份目录（含隐藏配置）**到本地，保留原件，然后打开本地副本。
2. 进入 **设置 → 第三方插件**，关闭受限模式，浏览并安装 **Vault Cloud Sync**，再启用。插件按仓库安装，另一个仓库装过不代表当前仓库已有。
3. 搜不到时，打开[官方插件页](https://community.obsidian.md/plugins/ob-collector)，点击 **Add to Obsidian**；也可打开 `obsidian://show-plugin?id=ob-collector` 直接进入插件详情。
4. 用文本编辑器打开 `mac.json`，复制**完整 JSON**，粘贴到插件设置 **导入设备连接配置**，点击 **导入**。
5. 导入后服务地址和设备令牌会自动填好。检查设备名、云端仓库 ID，点击 **保存并验证连接 → 连接**。这里不填写管理员令牌。
6. 开启 **启用仓库双向同步**，点击 **立即同步 → 同步**，等待状态变成 **已同步**。
7. 用一篇测试笔记和小图片验证后，再接入真实笔记。第一次会合并本地与云端内容，同路径不同内容可能生成冲突副本。

### 无法使用市场时的安装方式

从同一 [Release](https://github.com/javakenn/vault-cloud-sync/releases/latest) 下载 **`main.js`、`manifest.json`、`styles.css`** 三个附件，放入：

```text
你的本地笔记仓库/
└── .obsidian/
    └── plugins/
        └── ob-collector/
            ├── main.js
            ├── manifest.json
            └── styles.css
```

重开仓库，在第三方插件里启用。不要多套一层目录，也不要复制其他仓库的 `data.json`。**Source code ZIP 是源码，不是插件安装包。**

可选的新仓库方式：解压向导生成的 `mac-vault.zip`，在 Obsidian 选择“打开文件夹作为仓库”，打开其中的 `Cloud Notes` 本身。它已含插件和设备配置，但不是你的原笔记副本；不能直接覆盖解压到真实仓库。详见[安装指南](INSTALL.md)。

## 4. iPhone：安装并连接同一个云端仓库

1. 在 iPhone/iPad 的 Obsidian 中创建**本地空仓库**，关闭 **存储到 iCloud**。
2. 在 **设置 → 第三方插件** 关闭受限模式，搜索 **Vault Cloud Sync**，安装、启用。
3. **搜不到时**：在 Safari 打开[官方插件页](https://community.obsidian.md/plugins/ob-collector)，点击 **Add to Obsidian**，允许跳转，在 Obsidian 插件详情中安装并启用。也可在地址栏打开：

   ```text
   obsidian://show-plugin?id=ob-collector
   ```

4. 私密传送本手机的 `iphone.json`，复制完整 JSON 到 **导入设备连接配置 → 导入**。也可按第 6 节为手机新建设备身份。
5. 确认与电脑使用**同一个服务和云端仓库 ID**，开启双向同步并点击立即同步。**每台设备的令牌要不同**，不复制 Mac 的配置。
6. 首次下载保持 Obsidian 在前台，确认电脑的测试笔记和图片出现。手机修改一行后，两端分别同步，检查修改传回电脑。

iPhone 的直达链接安装方式已有用户确认成功；这不代表所有系统、Obsidian 版本和网络均已测试。请在自己的设备验证完整同步。

iOS「文件」不能通用地修改 `.obsidian`，不建议靠它手工塞入三个插件文件。如果官方入口也打不开，见[替代安装路线与限制](INSTALL.md#iphone-and-ipad)，不要覆盖已有真实仓库。

## 5. 安卓：安装并首次下载

在本地创建/打开一个仓库，从第三方插件市场或官方直达链接安装 **Vault Cloud Sync**，导入本手机独立的 `android.json`。检查相同服务与云端仓库 ID，开启同步，保持 App 打开并确认电脑的测试笔记到达。

无法通过目录下载时，可私密传送并解压 `android-vault.zip`，保留隐藏 `.obsidian`，在 Obsidian 中选择“打开文件夹作为仓库”，选解压后的 `Cloud Notes` 本身。详见[安装指南](INSTALL.md#android)。实体安卓安装仍需在你的设备验证。

## 6. 管理网页：添加设备或独立云端仓库

在浏览器打开**自己部署出来的服务网址**：

1. 打开项目里的 `.data/admin-secret.json`，只复制 `ADMIN_TOKEN` 的**值**，不带字段名、大括号或引号。
2. 粘贴到网页 **管理员令牌**。云端仓库 ID 填 `notes`，或已经在用的 ID，点击 **连接管理**。“云端服务正常”只表示在线，不表示管理员登录成功。
3. 在 **新设备名称** 填“我的 iPhone”等名称，点击 **生成设备配置**。
4. 复制生成的**完整设备 JSON**，私密传给该设备并导入插件。原始令牌只在生成时返回，请妥善保存。
5. 使用完管理页点击 **清除凭据**。设备丢失时可撤销访问；撤销不会抹掉已下载的笔记。

| 内容 | 在哪里使用 | 是否各设备相同 |
| --- | --- | --- |
| 管理员令牌 | 只登录管理网页 | 不填进插件。 |
| 云端仓库 ID | 选择共享哪一组笔记 | 想共享内容就使用同一个 ID。 |
| 设备配置/令牌 | 一次插件安装的访问身份 | 各设备、各仓库独立生成。 |
| 本地仓库名称 | Obsidian 的本地文件夹名 | 可以不同，不决定云端身份。 |

想把工作与生活分开，使用不同的云端 ID，例如另建 `work`。也可以在原项目目录运行：

```sh
npm run devices -- --vault work --platform mac --name "Work Mac"
npm run devices -- --vault work --platform iphone --name "Work iPhone"
```

CLI 每个仓库/平台保留一份配置，同平台添加更多设备请使用管理网页。不要把同一份设备 JSON 发给多台设备。

## 7. 从源码构建与更新

```sh
npm ci
npm run check
npm run lint
npm test
npm run audit:release
```

- `npm run build` 只生成插件程序：根目录的三个安装文件、`dist/ob-collector/` 和版本化插件 ZIP。
- `npm run setup:cloudflare` 会额外部署后端、创建 `.data` 中含凭据的设备包。公开程序包与私密设备包不是一回事。
- 插件更新可用市场检查更新，或替换同仓库的三个程序文件，**保留它自己的 `data.json`**。
- 后端更新是另一件事，在已初始化的原项目中运行 `npm run deploy`，使用自己的 `wrangler.local.jsonc`。不要重新创建数据库或更换令牌来更新插件。

欢迎贡献代码、文档和可脱敏复现的问题，详见[贡献指南](../CONTRIBUTING.md)。

## 8. 常见问题

| 问题 | 操作 |
| --- | --- |
| 找不到 node/npm/git 或 package.json | 安装 Node 22+ 和 Git，重开终端，进入克隆的项目目录再运行命令。 |
| R2 未开通或 10042 | 在自己的 Cloudflare 控制台完成 R2 首次开通，再从同一目录重试。 |
| localhost 授权回调拒绝连接 | 运行 `npx wrangler login`，及时完成新页面授权；刷新旧回调不会恢复监听。 |
| 搜不到插件 | 用 Safari/浏览器打开官方插件页 → Add to Obsidian，或使用本页第 4 节的直达 URI。 |
| 不知道管理员令牌在哪 | 新部署在 `.data/admin-secret.json`，仅用于管理网页；不要贴进插件。 |
| 不知道插件里填什么 | 通过管理网页生成本设备 JSON，整段导入，服务地址和设备令牌自动填写。 |
| 已连接但不同步 | 打开同步开关，点立即同步，手机保持 App 前台，等待首台电脑上传完成。 |
| 内容混到另一个仓库 | 先暂停并备份，检查是否误用了相同云端 ID；不能靠删除云端笔记来分离。 |
| Caution 一直不变 | 它是自动扫描评级，不是人工审核排队；查看官方页面当前检测版本和具体 Scorecard。 |
| 太大的文件或网络不可达 | 先用小笔记测试；检查设备网络能否访问自己的服务，参考[容量与网络限制](SELF-HOSTING.md#capacity-and-availability)。 |

更多见[排错表](TROUBLESHOOTING.md)。提问前遮住令牌、设备 JSON、私密服务地址和笔记内容。

## 日常使用、费用与边界

- 默认每 **60 秒**检查同步，也可立即同步。手机被系统挂起后不保证后台运行。
- 命令提供“立即同步”“查看当前笔记历史 / 恢复”“查看云端回收站”；冲突副本需手工合并，删除会传播。
- 不同步隐藏目录、Obsidian 设置、其他插件/主题和空文件夹，每个本地仓库单独安装配置。
- HTTPS 传输，**没有端到端加密**，后端管理员可读取内容。见[隐私说明](PRIVACY.zh-CN.md)。
- 单文件协议上限 **256 MiB**，插件在内存中处理整份文件；手机内存、网络和 Cloudflare 套餐可能有更低实际限制，未验证 5 GB 首次全量同步。
- 每个云端仓库的历史逻辑配额 **10 GiB**，包含旧版本。没有自动历史清理和未引用内容块回收。
- Cloudflare 账单按自己的套餐和使用量计算，不承诺永久免费。**同步不是备份**，请保留独立备份。
- GitHub Release、本地测试通过与官方目录扫描通过是不同证据；以官方页面实际检测的版本和结果为准。

MIT © 2026 javakenn。见 [LICENSE](../LICENSE)。[隐私说明](PRIVACY.zh-CN.md) · [维护和备份](SELF-HOSTING.md) · [安全问题报告](../SECURITY.md)
