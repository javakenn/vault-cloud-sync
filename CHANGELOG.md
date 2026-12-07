# Changelog

## 0.3.1 — 2026-12-07

- Add searchable settings definitions for Obsidian 1.13+ while retaining the 1.8 renderer and independent device tokens.
- Validate D1 revision chunks and type database rows, request streams and asset bindings without `any`.
- Use native Web Crypto and streaming SHA-256 in the Cloudflare backend; keep token verification timing-safe through native HMAC verification.
- Cover backend and Cloudflare code in the official ESLint checks; fail CI on warnings.
- Attest release assets in GitHub Actions. Update installation and review-status documentation.


## 0.3.0

First public source release. Includes the Obsidian plugin and a self-hosted Cloudflare backend, an account-aware setup wizard with resumable resource provisioning, independent device configuration packages, bilingual documentation and a privacy disclosure. Plugin responses and saved settings are validated at runtime. The plugin ID remains `ob-collector` for compatibility with the earlier private prototype.

This GitHub release is not an announcement of Community directory approval. Physical iOS/Android installation and large-vault capacity still need user-device validation.
