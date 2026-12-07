# Community submission text

Status (2026-12-07): the existing entry is listed and installable. Version 0.3.0 has a Caution automated scorecard with 34 source warnings. Version 0.3.1 addresses these warnings and adds release provenance. Check the current version and Scorecard after the new release is detected; a source change or GitHub Release alone does not prove a new scan passed. Do not create a duplicate entry.

Name: Vault Cloud Sync

ID: ob-collector

Repository: javakenn/vault-cloud-sync

Description: Sync notes and attachments across devices using your own Cloudflare backend, with conflict copies and version recovery.

License: MIT

Author: javakenn

No author-hosted account or service subscription is needed. Users deploy their own Worker, D1 database and private R2 bucket through the included setup wizard. Cloudflare fees are separate and paid by users to Cloudflare. README and PRIVACY.md disclose all network use and storage. The plugin does not include client telemetry or downloaded executable code. It uses Web Crypto and Obsidian requestUrl for mobile-compatible APIs, but physical mobile installation remains to be confirmed before making verified-device claims.

Maintainer action: use the existing Plugins → Vault Cloud Sync entry. Use Review branch to preview changes or Check for new releases after publishing. Resolve concrete automated findings and reviewer feedback; Caution does not promise a later manual approval. Do not submit private installation ZIPs or administrator/device credentials.
