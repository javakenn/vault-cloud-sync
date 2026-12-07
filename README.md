# Vault Cloud Sync

**Your Obsidian notes, on every device, in your own Cloudflare account.**

[中文说明与使用指南](docs/README.zh-CN.md) · [Install the plugin](https://community.obsidian.md/plugins/ob-collector) · [Latest release](https://github.com/javakenn/vault-cloud-sync/releases/latest)

Vault Cloud Sync is an MIT-licensed Obsidian plugin and self-hosted sync backend. Deploy once to your Cloudflare account, then connect desktop, iPhone/iPad and Android vaults with independent device credentials. You own the Worker, D1 database and private R2 bucket. No developer-hosted sync account is required.

## Why use it?

| Need | What this project provides |
| --- | --- |
| Control where notes are stored | Deploy the complete backend in your own Cloudflare account; no shared author backend. |
| Keep ordinary Markdown and attachments | Sync vault files, including files saved by collection tools and other plugins. |
| Edit on several devices | Two-way sync, concurrent-edit conflict copies, file history and restore. |
| Add or remove a device | Generate a separate token per installation and revoke future access to a lost device. |
| Separate personal/work vaults | Give each cloud vault its own ID; devices with the same ID share content. |
| Inspect or extend the system | Open plugin, backend, deployment wizard and automated tests in one repository. |

This suits people comfortable running an initial setup command and maintaining their own cloud resources. It is a community project, separate from Obsidian Sync. The code is free; Cloudflare may charge for your usage. It does **not** provide end-to-end encryption, guaranteed mobile background sync or independent backups. The plugin and setup interface are currently Chinese; the button translations below explain the flow.

## How it fits together

```text
Desktop vault ─┐                   Your Cloudflare account
              ├── HTTPS ── Worker ── D1 (devices and version metadata)
iPhone vault ─┤                   └─ private R2 (attachment/content chunks)
Android vault ┘
```

Each device keeps a normal local Obsidian vault. The backend stores versions and chunks; this is not Git-based note synchronization. Collections and web clipping are handled by your preferred tools; their saved vault files can then sync here.

## 1. Deploy your own backend — once

Requirements: a computer with [Node.js 22+](https://nodejs.org/en/download), [Git](https://git-scm.com/downloads), [Obsidian](https://obsidian.md/download), and your own Cloudflare account with **R2 activated**. Initial R2 activation may require billing details and acceptance of Cloudflare's terms. The wizard does not purchase a paid Workers plan or a domain.

```sh
git clone https://github.com/javakenn/vault-cloud-sync.git
cd vault-cloud-sync
npm ci
npm run setup:cloudflare
```

Complete the Cloudflare authorization, choose your own account and a project name such as `my-vault-sync`. The wizard creates the Worker, D1 and private R2, applies migrations and generates per-device packages. Wait for its actual service URL and output paths. It does not upload notes during setup.

The default cloud vault ID is `notes`. The example URL `https://my-vault-sync.your-account.workers.dev` is a placeholder: use the URL printed by your deployment.

| Generated file, relative to this project | Purpose |
| --- | --- |
| `.data/admin-secret.json` | Management page login: copy only the `ADMIN_TOKEN` value. |
| `.data/devices/notes/mac.json` | Import into your first desktop vault. |
| `.data/devices/notes/iphone.json` / `android.json` | Import into the corresponding phone only. |
| `.data/devices/notes/mac-vault.zip` | Optional new desktop vault with plugin and connection preinstalled. |
| `.data/setup-state.json` | Resume state and actual service URL. |
| `wrangler.local.jsonc` | Your own resource bindings for later backend updates. |

**Keep `.data`, device JSONs/ZIPs and local bindings private.** They are excluded from Git. Back them up privately and retain this project directory. Retry a failed setup from the same directory; see [self-hosting and recovery](docs/SELF-HOSTING.md).

## 2. Connect the first computer

1. Back up your notes. Create/open a **local** Obsidian vault outside iCloud Drive, OneDrive, Dropbox or another sync engine. A `Vaults` folder in your home directory is one option; Desktop/Documents may themselves be in iCloud.
2. In that vault, open **Settings → Community plugins**, enable community plugins, install **Vault Cloud Sync**, then enable it. Installation is **per vault**, not per computer. If search cannot find it, open the [official listing](https://community.obsidian.md/plugins/ob-collector) and click **Add to Obsidian**, or open `obsidian://show-plugin?id=ob-collector`.
3. Open this device's `mac.json` as text. Copy the complete JSON into **导入设备连接配置** (Import device connection), then click **导入** (Import).
4. Verify the displayed device/cloud vault. **连接** (Connect) under **保存并验证连接** checks the connection. The server and device token are filled automatically by import; **never paste the administrator token here**.
5. Turn on **启用仓库双向同步** (Enable two-way sync), click **同步** under **立即同步** (Sync now), and wait for **已同步** (Synced).
6. Start with a test note and small image. Once they sync successfully, use your backed-up real vault. First sync merges local and cloud files; conflicting same-path content is preserved in conflict copies.

If Community installation is unavailable, install the three files from the same [release](https://github.com/javakenn/vault-cloud-sync/releases/latest): `main.js`, `manifest.json`, `styles.css`, under `<vault>/.obsidian/plugins/ob-collector/`. **Source code ZIP is not an install package.** See the [full installation guide](docs/INSTALL.md#existing-vault) for the exact layout and generated-vault alternative.

## 3. Connect iPhone/iPad or Android

1. Create a new local vault in mobile Obsidian. On iPhone/iPad, turn **Save in iCloud Drive** off. You do not deploy another backend on the phone.
2. Enable community plugins. Install **Vault Cloud Sync** from Browse. If search is empty, open the [official listing](https://community.obsidian.md/plugins/ob-collector) in Safari/browser and tap **Add to Obsidian**; allow it to open Obsidian, then install and enable the plugin. The direct URI is `obsidian://show-plugin?id=ob-collector`.
3. Privately transfer this phone's `iphone.json` or `android.json`, copy its entire contents and import it in the plugin. Use the **same server and cloud vault ID** as the computer, with a **different device token**.
4. Enable sync and run Sync now. Keep Obsidian in the foreground until the initial download completes.
5. Check the computer's note/image. Edit the test note on the phone, sync both devices and confirm the edit arrives on the computer.

iPhone direct-link installation has been user-confirmed. This is not a guarantee for every OS/app version; validate synchronization on your devices. If direct installation fails, see [mobile installation alternatives](docs/INSTALL.md#iphone-and-ipad). iOS Files cannot generally edit hidden plugin folders, so do not rely on copying three files through Files or overwrite a real vault.

## Add another device or cloud vault

Open **your deployment's service URL** in a browser:

1. Enter the **administrator token** from `.data/admin-secret.json` and a cloud vault ID such as `notes`; click **连接管理** (Connect management). “Service healthy” alone does not mean login succeeded.
2. Enter a device name such as `My iPhone`; click **生成设备配置** (Generate device configuration).
3. Transfer the resulting **complete device JSON** privately to that device and import it. Raw device tokens are returned only at creation. Click **清除凭据** (Clear credentials) when finished managing devices.

| Item | Where it is used | Share between devices? |
| --- | --- | --- |
| Administrator token | Management webpage only | Do not put it in the plugin. |
| Cloud vault ID | Selects the shared note collection | Same ID for devices that should share notes. |
| Device configuration/token | One plugin installation | Generate a separate one for every device/vault installation. |
| Local vault name | Local Obsidian folder | May differ; it does not choose the cloud vault. |

For an isolated `work` vault, use a different ID. The optional CLI route is:

```sh
npm run devices -- --vault work --platform mac --name "Work Mac"
npm run devices -- --vault work --platform iphone --name "Work iPhone"
```

Use the webpage for additional devices on the same platform. Revocation blocks future requests; it cannot erase notes already downloaded to a device.

## Daily use and limits

- Default interval: **60 seconds** while enabled. Mobile background sync is not guaranteed; open Obsidian to sync.
- Commands provide Sync now, current-file history/restore and the cloud recycle bin. Merge conflict copies manually. Deletion propagates to other devices.
- Hidden files/directories, Obsidian settings, plugins/themes and empty folders are excluded. Set up the plugin separately in each vault.
- HTTPS in transit; **no end-to-end encryption**. Administrators of your Cloudflare account can access stored content. [Data handling](PRIVACY.md).
- Single-file protocol limit: **256 MiB**; the plugin buffers an entire file. Phone memory, network and Cloudflare plan limits may impose lower practical limits. A 5 GB first sync has not been validated.
- History has a **10 GiB logical quota per cloud vault**, including old versions. No automatic history expiration or unused-chunk collection. Keep independent backups: sync propagates deletion and is not a backup.
- The official Scorecard rates the version it has detected. **Caution is an automated finding, not a manual-review queue.** A GitHub release or local lint result does not prove the live directory scan passed.

## Develop, contribute and operate

```sh
npm ci
npm run check
npm run lint
npm test
npm run audit:release
```

`npm run build` creates plugin assets only. `npm run setup:cloudflare` deploys a backend and creates private device packages. `npm run deploy` updates **your existing saved backend bindings**; plugin updates and backend updates are separate. Preserve the current vault's own `data.json` when updating plugin files.

The automated suite covers sync conflicts/deletion, packaged-plugin behavior, local Worker/D1/R2, settings compatibility and setup recovery. It does not replace testing your phone or production capacity.

[Contributing](CONTRIBUTING.md) · [Installation](docs/INSTALL.md) · [Troubleshooting](docs/TROUBLESHOOTING.md) · [Self-hosting/updates](docs/SELF-HOSTING.md) · [Security reporting](SECURITY.md) · [Releasing](docs/RELEASING.md)

MIT © 2026 javakenn. See [LICENSE](LICENSE). Cloudflare and Obsidian are separate services with their own terms.
