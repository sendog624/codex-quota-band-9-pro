<p align="right"><a href="README.md">简体中文</a></p>

# Codex Quota for Xiaomi Smart Band 9 Pro

View your **Codex weekly quota, next reset date, and available reset credits** on Xiaomi Smart Band 9 Pro.

This adaptation is based on [Vincent-hechuan/codex-quota-band](https://github.com/Vincent-hechuan/codex-quota-band). It preserves the original local-first bridge, secure pairing, and offline cache while redesigning the band UI for the Band 9 Pro's `336×480` rectangular screen.

Current version: **0.4.2**

> Version `0.4.2` removes the diagnosis-success gate based on physical Band 9 Pro evidence: the app sends immediately when shown and retries every five seconds. A final round-trip still requires validation on the physical device.

## Components

| Install on | File | Purpose |
| --- | --- | --- |
| Windows 10/11 x64 | Upstream Codex Quota `0.3.1` | Reads the local Codex quota summary; no reinstall is needed |
| AstroBox on Android/iPhone | `codex-quota-astrobox-0.4.2.abp` | Relays data and exposes request/response counters |
| Xiaomi Smart Band 9 Pro | `com.codex.quota.debug.0.4.2.rpk` | Sends immediately, retries automatically, and shows cached data |

Version `0.4.2` does not change the Snapshot v1 / `quota_request` wire protocol, so the working upstream Windows `0.3.1` app remains compatible. Upgrade both the AstroBox plugin and Band 9 Pro RPK to `0.4.2` to avoid version ambiguity. Data travels only between the Windows computer, phone, and band; this project has no cloud relay.

The interconnect implementation remains grounded in the upstream project: the RPK package is still `com.codex.quota`, requests remain `{ type: "quota_request", nonce }`, AstroBox registers both the empty and current-device addresses, and replies use the incoming device address and package name. Version `0.4.2` only removes the send gate for Band 9 Pro firmware where `diagnosis()` never calls back.

## Requirements

- A Windows 10/11 x64 computer with Codex installed and in use
- Xiaomi Smart Band 9 Pro
- Android or iPhone running [AstroBox](https://astrobox.online/downloads/)
- Phone and computer on the same trusted local network
- Band firmware that permits Vela quick-app installation through AstroBox

AstroBox's compatibility list marks Xiaomi Smart Band 9 Pro as fully supported. If a regional firmware does not expose quick-app import, resolve that firmware/AstroBox sideloading restriction first; the application cannot bypass device permissions.

## Installation

1. Keep the working upstream Windows `0.3.1` app, or install it from its trusted release source, and allow private-network firewall access.
2. Import `codex-quota-astrobox-0.4.2.abp` in AstroBox, restart AstroBox, and open 「Codex 额度桥接」 once.
3. From the connected Band 9 Pro device page, open the quick-app manager and import `com.codex.quota.debug.0.4.2.rpk`.
4. Right-click the Windows tray icon, choose 「显示配对信息…」, scan the QR code with the phone, and open it in AstroBox.
5. Open 「Codex 额度」 on the band.

The QR code and six-digit pairing code expire quickly. Use the advanced manual pairing information only when QR pairing fails.

## Band 9 Pro adaptation

- Uses the Xiaomi Vela official `336×480` canvas with `designWidth: 336`
- Rebalances the clock, status pill, quota number, divider, and reset section for the 1.74-inch rectangular display
- Keeps all core information on one screen without scrolling
- Preserves five-second refresh/timeout behavior, offline cache, and quota color states
- Actively re-diagnoses every five seconds after an offline, send-failure, or response-timeout state
- Adds Band 9 Pro canvas, visual-hierarchy, and unified-version contract tests

## Build

Requires Node.js 24+, PowerShell, Rust/WASI, and the Xiaomi Vela quick-app toolchain.

```powershell
npm install
npm test
npm run test:plugin
npm run build:win
npm run build:plugin

Set-Location band-app
npm install
npm run build
```

The RPK is written to `band-app/dist/`. See [docs/security.md](docs/security.md) and [docs/device-acceptance.md](docs/device-acceptance.md).

## Privacy and notice

- Reads and displays quota summaries only. It does not read or transmit conversations, prompts, project files, terminal content, cookies, passwords, or access tokens.
- Paired devices can be revoked from the Windows tray menu.
- Do not expose the Windows service port to the public internet.
- This is not an official OpenAI, Xiaomi, or AstroBox product.

Licensed under the [MIT License](LICENSE). The original copyright and license notice are retained.
