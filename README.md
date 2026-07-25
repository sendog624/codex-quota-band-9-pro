<p align="right"><a href="README_EN.md">English</a></p>

# 小米手环 9 Pro Codex 额度

在小米手环 9 Pro 上查看 **Codex 周额度、下次重置日期和可用重置次数**。

本项目适配自 [Vincent-hechuan/codex-quota-band](https://github.com/Vincent-hechuan/codex-quota-band)，保留原项目的本地优先、安全配对与离线缓存设计，并将手环端重做为小米手环 9 Pro 的 `336×480` 矩形屏布局。

当前版本：**0.4.4**

> `0.4.4` 保留已经真机闭环的 0.4.2 连接逻辑，并根据第二轮实机照片修复「可用重置」标题与数字重叠的问题。

## 三个组件

| 安装位置 | 文件 | 作用 |
| --- | --- | --- |
| Windows 10/11 x64 | 上游 `Codex Quota 0.3.1` | 读取本机 Codex 额度摘要；本次无需重装 |
| Android / iPhone 的 AstroBox | `codex-quota-astrobox-0.4.4.abp` | 在电脑与手环之间安全转发并显示请求计数 |
| 小米手环 9 Pro | `com.codex.quota.debug.0.4.4.rpk` | 自动同步、离线缓存与真机安全区优化 |

`0.4.4` 没有改变已经真机闭环的 Snapshot v1 / `quota_request` 协议，因此可以继续使用已经工作的 Windows `0.3.1` 和 AstroBox 插件 `0.4.2` 或 `0.4.3`；本次 UI 优化只需覆盖安装 `0.4.4` RPK。数据只在 Windows、手机和手环之间传输，不经过本项目的云服务器。

互联实现继续以原项目为基准：RPK 包名仍为 `com.codex.quota`，请求仍是 `{ type: "quota_request", nonce }`，AstroBox 仍同时注册空地址和当前设备地址，并使用来包中的设备地址与包名回传。`0.4.2` 只针对 9 Pro 真机上 `diagnosis()` 不回调的问题取消发送门槛。

## 使用条件

- Windows 10/11 x64 电脑，已登录并使用 Codex
- 小米手环 9 Pro
- 能运行 [AstroBox](https://astrobox.online/downloads/) 并连接手环的 Android 或 iPhone
- 手机与电脑位于同一个可信局域网
- 当前手环固件允许通过 AstroBox 安装 Vela 快应用

AstroBox 官方兼容列表将小米手环 9 Pro 标为“完整支持”。如果你的地区版固件不显示快应用导入入口，应先解决 AstroBox/固件侧载限制；这不是应用代码能够绕过的权限。

## 安装

### 1. Windows

1. 保留已经工作的上游 Windows `0.3.1`；首次安装时从可信的上游发布页安装。
2. 程序启动后常驻通知区域；首次启动时允许它通过 Windows 防火墙的专用网络。
3. 测试包没有商业代码签名，Windows 可能显示“未知发布者”。只使用可信来源，并核对发布页提供的 SHA-256。

### 2. AstroBox 插件

1. 打开手机上的 AstroBox，进入「插件」。
2. 新安装时导入 `codex-quota-astrobox-0.4.4.abp`；已经正常工作的 `0.4.2` 或 `0.4.3` 可以保留。
3. 重启 AstroBox。
4. 手动打开一次「Codex 额度桥接」，完成扫码入口注册。

### 3. 小米手环 9 Pro 应用

1. 在 AstroBox 中进入已连接的小米手环 9 Pro 设备页。
2. 打开「快应用数量」卡片右上角的齿轮。
3. 点击右上角 `+`，导入 `com.codex.quota.debug.0.4.4.rpk`。
4. 安装完成后，手环应用列表会出现「Codex 额度」。

### 4. 首次配对

1. 右键 Windows 通知区域中的 Codex Quota 图标，选择「显示配对信息…」。
2. 用手机系统相机扫描二维码，并选择使用 AstroBox 打开。
3. 等待「Codex 额度桥接」显示配对成功。
4. 打开手环上的「Codex 额度」，数据通常会在数秒内出现。

二维码和 6 位配对码只在短时间内有效。扫码失败时，再展开 Windows 配对窗口中的高级信息进行手动配对。

## 9 Pro 适配内容

- 根据小米 Vela 官方设备表使用 `336×480` 画布和 `designWidth: 336`
- 针对 1.74 英寸矩形屏重新调整时钟、状态胶囊、主数字、分割线和重置区
- 核心内容保持单屏显示，不依赖滚动
- 保留 5 秒刷新、5 秒超时、离线缓存和动态额度分色
- 离线、发送失败或回包超时后每 5 秒主动诊断并自动恢复
- 增加 9 Pro 画布、布局层级和统一版本契约测试

## 常见问题

### AstroBox 找不到 Windows

- 确认手机和电脑位于同一可信局域网。
- 如果开启了 VPN/代理，让 AstroBox 和局域网地址绕过 VPN。
- 允许 Windows 程序通过专用网络防火墙。
- 不要使用开启客户端隔离的访客或公共 Wi-Fi。

### 手环显示离线或不更新

- 确认 AstroBox 仍在后台运行并连接手环。
- 关闭手机系统对 AstroBox 的省电限制，并授予蓝牙、附近设备和后台运行权限。
- AstroBox 进程重启后，令牌会丢失；从 Windows 托盘重新生成二维码并配对。
- 打开 `0.4.2`、`0.4.3` 或 `0.4.4` 插件查看「手环请求 / 成功回包」：请求为 `0` 表示 `send()` 被系统互联层拒绝或未执行；请求增加但回包不增加时，查看上方 Windows 检测结果。

### 只有周额度，重置次数显示 `--`

1. 打开 Codex 客户端的「使用量」页面。
2. 展开「使用限额重置」，等待卡片完整显示。
3. 在 Windows 托盘菜单点击「立即刷新」。
4. 等待约 5～10 秒，再打开手环应用。

## 开发与构建

要求 Node.js 24+、PowerShell、Rust/WASI 环境和小米 Vela 快应用工具链。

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

手环端构建完成后，RPK 位于 `band-app/dist/`。安全模型见 [docs/security.md](docs/security.md)，9 Pro 真机验收项见 [docs/device-acceptance.md](docs/device-acceptance.md)。

## 隐私与说明

- 只读取和显示额度摘要，不读取或发送对话、提示词、项目文件、终端内容、Cookie、密码或访问令牌。
- Windows 托盘菜单可以随时撤销所有已配对设备。
- 不要把 Windows 服务端口暴露到公网。
- 本项目不是 OpenAI、小米或 AstroBox 的官方产品。

使用 [MIT License](LICENSE)。原始实现版权与许可声明保留在仓库中。
