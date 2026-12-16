# 清音 AI（CleanTone AI）

**让每一段声音都清晰自然** — 面向手机端、桌面端与网页端的 AI 视频人声降噪工具，支持**单条或电脑批量上传**视频，一键消除风声、空调声、电流声、环境杂音以及 **Flow Lite 等 AI 生成视频的高频底噪与静电杂音**，保留自然清晰的人声并导出音画同步的 MP4 视频。

---

## 核心特点

- **极简三步流程**：选择视频（或拖拽/导入文件夹） → 选择降噪预设并点击「开始 AI 降噪」 → 对比原声与降噪效果并保存 MP4。
- **Flow Lite / AI 视频去底噪预设**：除了「日常人声降噪」，新增 **「AI 视频去底噪（Flow Lite 等）」** 场景预设，结合 95Hz 高通、9.2kHz 高频嘶声抑制与静音间隙平滑门控，深度消除 AI 生成视频常见的金属杂音、电流底噪与高频嘶声。
- **电脑批量上传与一键全部下载**：桌面与网页端支持多选视频、批量拖拽或直接导入整个文件夹，按顺序逐条完成端侧或服务端降噪，支持每条视频单独试听 A/B 对比与 **一键全部下载**。
- **端侧本地神经网络（默认）**：内置 **RNNoise WASM** 神经网络模型与 **FFmpeg WebAssembly** 内核，直接在手机、电脑或桌面端本机完成音频提取与封装，视频无需上传到服务器。
- **可选服务端加速**：针对较大视频或特殊编码，可切换至服务端 Express + FFmpeg 自适应声学降噪引擎（并预留了 `backend_fastapi/` Python FastAPI + DeepFilterNet 神经网络微服务模板）。
- **全平台客户端支持**：
  - **Windows 桌面端**：提供 **NSIS 安装版（Setup `.exe`）** 与 **免安装便携版（Portable `.exe`）**。
  - **macOS 桌面端**：提供 Apple Silicon + Intel 通用 **DMG 安装版（`.dmg`）** 与 **免安装便携包（`.zip`）**。
  - **Android / iOS 移动端**：支持离线 **PWA** 一键添加到手机桌面，并内置 Capacitor 原生工程。
- **7 国语言支持**：支持 **简体中文、English、Filipino、Tiếng Việt、မြန်မာ（缅甸语）、नेपाली（尼泊尔语）、हिन्दी（印地语）** 一键切换。

---

## 技术栈

- **前端**：React 19、TypeScript、Tailwind CSS v4、Motion、Lucide Icons、Vite + `vite-plugin-pwa`
- **端侧 AI 与音视频**：`@shiguredo/rnnoise-wasm`、`@ffmpeg/ffmpeg`、`@ffmpeg/core`
- **桌面端外壳**：Electron + `electron-builder`（自定义 `app://cleantone/` 安全协议加载本地 WASM，启用 `contextIsolation` 与 `sandbox`）
- **后端（可选加速）**：Node.js + Express + Multer + FFmpeg（另附 `backend_fastapi/` FastAPI + DeepFilterNet 示例）
- **移动端原生壳**：Capacitor (`@capacitor/core`、`@capacitor/android`、`@capacitor/ios`)

---

## 本地运行

### 1. 安装依赖

```bash
npm install --legacy-peer-deps
```

### 2. 启动开发服务（Web / PWA / 服务端加速）

> 如需使用“服务端加速”模式，请确保本机已安装 `ffmpeg` 与 `ffprobe`；仅使用默认的“本地模型”模式时浏览器端即可直接运行。

```bash
npm run dev
```

启动后访问 `http://localhost:3000`。

### 3. 运行桌面端预览

```bash
npm run desktop:dev
```

### 4. 打包 Windows 与 macOS 安装版 / 免安装版

- **Windows（需在 Windows 主机或 GitHub Actions `windows-latest` 运行）**：
  ```bash
  npm run desktop:win
  ```
  生成文件位于 `release-desktop/`：
  - 安装版：`CleanTone-AI-Setup-<version>-x64.exe`
  - 免安装便携版：`CleanTone-AI-Portable-<version>-x64.exe`

- **macOS（需在 macOS 主机或 GitHub Actions `macos-latest` 运行）**：
  ```bash
  npm run desktop:mac
  ```
  生成文件位于 `release-desktop/`：
  - 安装版：`CleanTone-AI-<version>-universal.dmg`
  - 免安装便携版：`CleanTone-AI-<version>-universal-mac.zip`

---

## 打包 Android 与 iOS 原生应用

同步前端产物到 Android 与 iOS 工程：

```bash
npm run mobile:sync
```

- **Android**：使用 Android Studio 打开 `android/` 目录，即可构建调试版或签名发布版 APK / AAB。
- **iOS**：在 macOS 上使用 Xcode 打开 `ios/App/App.xcworkspace`（若提示缺少 Pods，请先在 `ios/App/` 目录执行 `pod install`），配置开发者证书后即可构建签名 IPA。

---

## GitHub Actions 自动打包发布

仓库已内置 `.github/workflows/deploy.yml`：

1. 将代码推送至 GitHub 仓库的 `main` 或 `master` 分支（或打上 `v*` 标签）。
2. 在仓库 **Settings → Pages** 中将 **Source** 设置为 **GitHub Actions**。
3. 工作流会自动完成并在 **GitHub Releases** 与 **Actions Artifacts** 中生成全部平台安装包：
   - **Web / PWA**：自动发布至 **GitHub Pages**。
   - **Windows**：自动打包安装版 `.exe` 与免安装便携版 `.exe`。
   - **macOS**：自动打包通用版 `.dmg` 与免安装 `.zip`。
   - **Android**：自动编译 `android.apk`。

---

## 隐私与安全说明

- 默认使用**本地模型**模式，视频与音频全程在用户设备本机处理，不会上传至任何服务器。
- Electron 桌面端采用沙箱隔离（`contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`）并禁止任意外部页面跳转。
- 切换到**服务端加速**模式时，每个上传任务均绑定随机访问凭证且不对外公开，限制单文件最大 150 MB、最长 10 分钟，并在重新处理或超时后自动清理临时文件。
