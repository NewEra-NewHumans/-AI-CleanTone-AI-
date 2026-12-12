# 清音 AI（CleanTone AI）

**让每一段声音都清晰自然** — 面向普通用户的手机端与网页端 AI 视频人声降噪工具，参考 Adobe Podcast 的人声增强理念：上传或选择视频后，一键消除风声、空调声、电流声与环境杂音，保留自然清晰的人声并导出音画同步的 MP4 视频。

---

## 核心特点

- **极简三步流程**：选择视频 → 点击「开始 AI 降噪」 → 对比原声与降噪效果并保存 MP4，无需调节复杂参数。
- **端侧本地神经网络（默认）**：内置 **RNNoise WASM** 神经网络模型与浏览器端 **FFmpeg WebAssembly** 内核，直接在手机或电脑本机完成音频提取、低频风噪过滤、逐帧降噪与 MP4 封装，视频无需上传到服务器。
- **可选服务端加速**：针对较大视频或特殊编码，可切换至服务端 Express + FFmpeg 自适应声学降噪引擎（并预留了 `backend_fastapi/` Python FastAPI + DeepFilterNet 神经网络微服务模板）。
- **7 国语言支持**：支持 **简体中文、English、Filipino、Tiếng Việt、မြန်မာ（缅甸语）、नेपाली（尼泊尔语）、हिन्दी（印地语）** 一键切换。
- **Android / iOS 移动端支持**：
  - 支持离线 **PWA**（可在 Android Chrome 与 iPhone Safari 一键添加到手机桌面全屏离线使用）。
  - 内置 **Capacitor** 原生 `android/` 与 `ios/` 工程，支持打包原生 Android APK 与 iOS IPA。

---

## 技术栈

- **前端**：React 19、TypeScript、Tailwind CSS v4、Motion、Lucide Icons、Vite + `vite-plugin-pwa`
- **端侧 AI 与音视频**：`@shiguredo/rnnoise-wasm`、`@ffmpeg/ffmpeg`、`@ffmpeg/core`
- **后端（可选加速）**：Node.js + Express + Multer + FFmpeg（另附 `backend_fastapi/` FastAPI + DeepFilterNet 示例）
- **跨平台原生壳**：Capacitor (`@capacitor/core`、`@capacitor/android`、`@capacitor/ios`)

---

## 本地运行

### 1. 安装依赖

```bash
npm install --legacy-peer-deps
```

### 2. 启动开发服务

> 如需使用“服务端加速”模式，请确保本机已安装 `ffmpeg` 与 `ffprobe`；仅使用默认的“本地模型”模式时浏览器端即可直接运行。

```bash
npm run dev
```

启动后访问 `http://localhost:3000`。

### 3. 生产构建与启动

```bash
npm run build
npm start
```

---

## 打包 Android 与 iOS 原生应用

同步前端产物到 Android 与 iOS 工程：

```bash
npm run mobile:sync
```

- **Android**：使用 Android Studio 打开 `android/` 目录，即可构建调试版或签名发布版 APK / AAB。
- **iOS**：在 macOS 上使用 Xcode 打开 `ios/App/App.xcworkspace`（若提示缺少 Pods，请先在 `ios/App/` 目录执行 `pod install`），配置开发者证书后即可构建签名 IPA。

---

## GitHub Actions 自动部署

仓库已内置 `.github/workflows/deploy.yml`：

1. 将代码推送至 GitHub 仓库的 `main` 或 `master` 分支。
2. 在仓库 **Settings → Pages** 中将 **Source** 设置为 **GitHub Actions**。
3. 工作流会自动完成：
   - 构建并发布纯前端离线 PWA 版本到 **GitHub Pages**。
   - 自动编译并上传可下载的 `CleanTone-AI-Android-Debug-APK`（可在仓库 **Actions** 构建详情页的 Artifacts 中下载）。

---

## 隐私与安全说明

- 默认使用**本地模型**模式，视频与音频全程在用户设备本地处理，不会上传至任何服务器。
- 切换到**服务端加速**模式时，每个上传任务均绑定随机访问凭证且不对外公开，限制单文件最大 150 MB、最长 10 分钟，并在用户重新处理或超时后自动清理临时文件。
