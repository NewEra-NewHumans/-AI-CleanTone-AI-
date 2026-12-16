export type LangCode = 'zh' | 'en' | 'fil' | 'vi' | 'my' | 'ne' | 'hi';

export interface LanguageOption {
  code: LangCode;
  nativeLabel: string;
  shortLabel: string;
  htmlLang: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'zh', nativeLabel: '简体中文', shortLabel: '中文', htmlLang: 'zh-CN' },
  { code: 'en', nativeLabel: 'English', shortLabel: 'EN', htmlLang: 'en' },
  { code: 'fil', nativeLabel: 'Filipino', shortLabel: 'FIL', htmlLang: 'fil' },
  { code: 'vi', nativeLabel: 'Tiếng Việt', shortLabel: 'VI', htmlLang: 'vi' },
  { code: 'my', nativeLabel: 'မြန်မာ', shortLabel: 'MY', htmlLang: 'my' },
  { code: 'ne', nativeLabel: 'नेपाली', shortLabel: 'NE', htmlLang: 'ne' },
  { code: 'hi', nativeLabel: 'हिन्दी', shortLabel: 'HI', htmlLang: 'hi' },
];

export interface Translations {
  brandName: string;
  docTitle: string;
  stepNavLabel: string;
  stepsShort: [string, string, string];
  stepOfTotal: (step: number, total: number) => string;
  footerText: string;

  // Home page
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  feature1Title: string;
  feature1Desc: string;
  feature2Title: string;
  feature2Desc: string;
  feature3Title: string;
  feature3Desc: string;
  uploadTitle: string;
  uploadSubtitle: string;
  chooseVideoCta: string;
  localBadgeText: string;
  maxSizeLabel: (mb: number) => string;
  maxDurationLabel: string;
  durationLabel: string;
  sizeLabel: string;
  reselectVideo: string;
  enterDenoiseCta: string;
  cancelBtn: string;

  // Processing page
  backReselect: string;
  processTitle: string;
  processDesc: string;
  modeLocalBtn: string;
  modeServerBtn: string;
  modeLocalNote: string;
  modeServerNote: string;
  elapsedLabel: (sec: number) => string;
  keepPageOpen: string;
  processErrorTitle: string;
  processErrorFallback: string;
  pipelineSteps: [string, string, string, string];
  startDenoiseCta: string;
  retryDenoiseCta: string;
  processingBtn: string;
  currentEnginePrefix: string;
  localEngineName: string;
  serverEngineName: string;
  externalEngineName: string;

  // Stage messages
  stageReadyLocal: string;
  stageLoadingModel: string;
  stageLoadingWasm: string;
  stageReadingVideo: string;
  stageExtractingAudio: string;
  stageFilteringLowEnd: string;
  stageRunningRnnoise: string;
  stageDenoisingFrames: string;
  stageMuxingAudio: string;
  stageMuxingMp4: string;
  stageDoneLocal: string;
  stageFailedLocal: string;
  stageUploadingServer: (pct: number) => string;

  // Result page
  resultDoneBanner: string;
  resultTitle: string;
  resultDesc: string;
  tabDenoised: string;
  tabOriginal: string;
  playCompare: string;
  pausePlayback: string;
  nowPlayingLabel: string;
  modeLabelDenoised: string;
  modeLabelOriginal: string;
  specFormat: string;
  specVideoSync: string;
  specVideoCopied: string;
  specVideoReencoded: string;
  specOutputSize: string;
  specDuration: string;
  secondsUnit: string;
  saveVideoBtn: string;
  savingVideoBtn: string;
  reprocessBtn: string;
  saveSuccessLocal: string;
  saveSuccessFallback: string;
  engineFooterPrefix: string;
  downloadSuffix: string;

  // Errors
  errEmptyFile: string;
  errFileTooLarge: (mb: number) => string;
  errInvalidFormat: string;
  errDurationTooLong: string;
  errNoAudioTrack: string;
  errNoValidAudio: string;
  errLocalExtractFailed: string;
  errLocalMuxFailed: string;
  errLocalEmptyOutput: string;
  errLocalGeneric: string;
  errServerParse: string;
  errServerUpload: string;
  errNetwork: string;
  errServerStart: string;

  // Batch upload & AI-video preset
  chooseFolderCta: string;
  addMoreVideosCta: string;
  clearAllBtn: string;
  batchSelectedSummary: (count: number, sizeText: string) => string;
  batchSkippedNotice: (count: number) => string;
  startBatchCta: (count: number) => string;
  removeItemLabel: string;
  presetLabel: string;
  presetStandardTitle: string;
  presetStandardDesc: string;
  presetAiVideoTitle: string;
  presetAiVideoDesc: string;
  batchProgressTitle: (done: number, total: number) => string;
  stopQueueBtn: string;
  itemStatusPending: string;
  itemStatusProcessing: (pct: number) => string;
  itemStatusDone: string;
  itemStatusFailed: string;
  batchResultTitle: (done: number, total: number) => string;
  batchResultDesc: string;
  downloadAllBtn: (count: number) => string;
  downloadingAllBtn: (current: number, total: number) => string;
  retryFailedBtn: string;
  batchItemDownload: string;
  batchItemPreview: string;
  batchSaveSuccess: (count: number) => string;
  batchPartialFailedNotice: (failedCount: number) => string;
}

export const TRANSLATIONS: Record<LangCode, Translations> = {
  zh: {
    brandName: '清音 AI',
    docTitle: '清音 AI（CleanTone AI）— 让每一段声音都清晰自然',
    stepNavLabel: '处理流程',
    stepsShort: ['1 选择', '2 降噪', '3 保存'],
    stepOfTotal: (step, total) => `第 ${step} 步 / 共 ${total} 步`,
    footerText: '清音 AI（CleanTone AI）· 让每一段声音都清晰自然 · 支持本机神经网络降噪，视频不公开',

    heroEyebrow: '清音 AI · CleanTone AI',
    heroTitle: '让每一段声音都清晰自然',
    heroSubtitle:
      '选择手机录制的视频，内置本地神经网络语音降噪模型，自动消除风声、空调声、电流声与环境杂音，让人物说话清晰自然。',
    feature1Title: 'AI 智能降噪',
    feature1Desc: '内置 RNNoise 神经网络模型，直接在本机削弱风噪、电扇与街道杂音。',
    feature2Title: '人声清晰增强',
    feature2Desc: '保留原本音色与自然语调，不产生刺耳或发闷的机械音。',
    feature3Title: '一键导出视频',
    feature3Desc: '原画质无损重封装或高清导出，严格保持音画同步。',
    uploadTitle: '选择手机视频，本地 AI 降噪',
    uploadSubtitle: '支持从手机相册或本地文件选择，兼容 MP4、MOV、WebM 等常见格式',
    chooseVideoCta: '选择视频，开始降噪',
    localBadgeText: '本地模型直接处理',
    maxSizeLabel: (mb) => `最大 ${mb} MB`,
    maxDurationLabel: '最长 10 分钟',
    durationLabel: '时长',
    sizeLabel: '大小',
    reselectVideo: '重新选择',
    enterDenoiseCta: '进入 AI 降噪',
    cancelBtn: '取消',

    backReselect: '返回重新选择',
    processTitle: 'AI 智能人声降噪',
    processDesc: '无需手动调节复杂参数，点击下方按钮后将自动完成提取、降噪、人声清晰增强与高清重合成。',
    modeLocalBtn: '本地模型 · 不上传视频',
    modeServerBtn: '服务端加速 · 适合大视频',
    modeLocalNote: '使用本地 RNNoise 神经网络模型，在手机/电脑浏览器本机完成降噪。',
    modeServerNote: '视频将上传至私有临时空间处理，导出或重来后立即销毁。',
    elapsedLabel: (sec) => `已用时 ${sec} 秒`,
    keepPageOpen: '请勿关闭当前页面',
    processErrorTitle: '处理未完成',
    processErrorFallback: '处理过程中遇到问题，请重试或切换处理方式。',
    pipelineSteps: [
      '提取视频中的原始音频轨道',
      '滤除风声、空调与低频环境底噪',
      '运行降噪模型消除杂音并增强人声',
      '将清晰人声重新合成到原视频画面',
    ],
    startDenoiseCta: '开始 AI 降噪',
    retryDenoiseCta: '重新尝试 AI 降噪',
    processingBtn: '正在 AI 降噪处理中...',
    currentEnginePrefix: '当前引擎：',
    localEngineName: 'RNNoise 本地神经网络 + 端侧音视频引擎',
    serverEngineName: 'FFmpeg 自适应声学降噪引擎',
    externalEngineName: 'DeepFilterNet 神经网络模型',

    stageReadyLocal: '已就绪，点击「开始 AI 降噪」即可在本地运行降噪模型',
    stageLoadingModel: '正在加载本地 RNNoise 神经网络降噪模型',
    stageLoadingWasm: '正在初始化手机端本地音视频处理内核（首次约 30 MB）',
    stageReadingVideo: '正在读取视频并提取 48kHz 音频轨道',
    stageExtractingAudio: '正在从本地视频提取原始音频',
    stageFilteringLowEnd: '正在滤除低频风声与底噪干扰',
    stageRunningRnnoise: '正在运行本地 RNNoise 神经网络消除背景噪音并增强人声',
    stageDenoisingFrames: '正在运行本地 RNNoise 神经网络逐帧降噪',
    stageMuxingAudio: '正在将降噪后的清晰人声重新合成到视频中',
    stageMuxingMp4: '正在封装输出高清 MP4 视频并对齐音画同步',
    stageDoneLocal: '本地神经网络降噪已完成',
    stageFailedLocal: '本地降噪处理未完成',
    stageUploadingServer: (pct) => `正在安全上传视频至服务端（${pct}%）`,

    resultDoneBanner: 'AI 降噪处理已完成',
    resultTitle: '人声已清晰还原',
    resultDesc: '你可以点击左侧开关实时对比「降噪后人声」与「原始视频声音」，确认效果后即可保存导出。',
    tabDenoised: '降噪后人声',
    tabOriginal: '原始视频声音',
    playCompare: '播放对比效果',
    pausePlayback: '暂停播放',
    nowPlayingLabel: '当前播放：',
    modeLabelDenoised: '降噪增强版',
    modeLabelOriginal: '原始音频',
    specFormat: '输出格式',
    specVideoSync: '画面与同步',
    specVideoCopied: '原视频流无损直出 · 音画同步',
    specVideoReencoded: '高清重编码 · 音画同步',
    specOutputSize: '导出文件大小',
    specDuration: '处理耗时',
    secondsUnit: '秒',
    saveVideoBtn: '保存视频',
    savingVideoBtn: '正在导出 MP4...',
    reprocessBtn: '重新处理',
    saveSuccessLocal: '视频已成功导出保存！如使用 iPhone Safari，可在「下载」图标或「文件」App 中查看并存入相册。',
    saveSuccessFallback: '已开始下载处理后的 MP4 视频，请留意浏览器下载提示。',
    engineFooterPrefix: '引擎：',
    downloadSuffix: '降噪',

    errEmptyFile: '所选文件为空，请重新选择有效视频。',
    errFileTooLarge: (mb) => `视频文件超过 ${mb} MB 限制，请压缩或裁剪后再上传。`,
    errInvalidFormat: '请选择 MP4、MOV、WebM 等常见格式的视频文件。',
    errDurationTooLong: '视频时长超过 10 分钟限制，请裁剪后重新上传。',
    errNoAudioTrack: '该视频未检测到音轨，无法进行人声降噪处理。',
    errNoValidAudio: '未检测到有效音频内容，无法进行降噪处理。',
    errLocalExtractFailed: '本地视频音频提取失败，可切换为「服务端加速」或更换视频。',
    errLocalMuxFailed: '视频封装合成失败，请重试或切换为「服务端加速」。',
    errLocalEmptyOutput: '生成的视频文件为空，请重试。',
    errLocalGeneric: '本地处理遇到兼容性或内存限制，可切换至「服务端加速」或更换视频重试。',
    errServerParse: '解析服务器响应失败，请重试。',
    errServerUpload: '视频上传失败，请检查格式后重试。',
    errNetwork: '网络连接异常，请检查网络后重试。',
    errServerStart: '启动服务端降噪任务失败，请重试。',

    chooseFolderCta: '批量选择文件夹',
    addMoreVideosCta: '继续添加视频',
    clearAllBtn: '清空列表',
    batchSelectedSummary: (count, sizeText) => `已加入 ${count} 个视频 · 共 ${sizeText}`,
    batchSkippedNotice: (count) => `已自动跳过 ${count} 个无效、超长或超过限制的文件。`,
    startBatchCta: (count) => `进入 AI 批量降噪（${count} 个视频）`,
    removeItemLabel: '移除该视频',
    presetLabel: '降噪场景预设',
    presetStandardTitle: '日常人声降噪',
    presetStandardDesc: '适合手机实拍人声，消除风声、空调与环境杂音',
    presetAiVideoTitle: 'AI 视频去底噪（Flow Lite 等）',
    presetAiVideoDesc: '针对 AI 生成视频的高频电流声、金属杂音与静音底噪深度消除',
    batchProgressTitle: (done, total) => `批量队列进度：${done} / ${total}`,
    stopQueueBtn: '停止后续队列',
    itemStatusPending: '等待处理',
    itemStatusProcessing: (pct) => `处理中 ${pct}%`,
    itemStatusDone: '已完成',
    itemStatusFailed: '处理失败',
    batchResultTitle: (done, total) => `已完成 ${done} / ${total} 个视频降噪`,
    batchResultDesc: '点击右侧任意已完成视频即可在左侧实时对比原声与降噪效果，或一键批量导出全部 MP4。',
    downloadAllBtn: (count) => `一键全部下载（${count} 个 MP4）`,
    downloadingAllBtn: (current, total) => `正在依次导出（${current}/${total}）...`,
    retryFailedBtn: '重试失败视频',
    batchItemDownload: '下载',
    batchItemPreview: '试听对比',
    batchSaveSuccess: (count) => `已依次发起 ${count} 个降噪 MP4 视频下载，请查看浏览器的下载文件夹。`,
    batchPartialFailedNotice: (failedCount) => `有 ${failedCount} 个视频处理未成功，可点击下方按钮重试或先下载已完成视频。`,
  },

  en: {
    brandName: 'CleanTone AI',
    docTitle: 'CleanTone AI — Clear Every Voice Naturally',
    stepNavLabel: 'Workflow steps',
    stepsShort: ['1 Select', '2 Denoise', '3 Save'],
    stepOfTotal: (step, total) => `Step ${step} of ${total}`,
    footerText: 'CleanTone AI · Clear every voice naturally · On-device neural noise reduction, never public',

    heroEyebrow: 'CleanTone AI · On-Device Neural Audio',
    heroTitle: 'Make every voice crisp and natural',
    heroSubtitle:
      'Pick a phone video and let the built-in neural voice model remove wind, AC hum, static, and crowd noise while keeping speech clear and natural.',
    feature1Title: 'AI Noise Removal',
    feature1Desc: 'Built-in RNNoise neural model suppresses wind, fan, and street noise right on your device.',
    feature2Title: 'Natural Voice Clarity',
    feature2Desc: 'Preserves your original vocal tone and warmth without harsh or robotic artifacts.',
    feature3Title: 'One-Tap MP4 Export',
    feature3Desc: 'Keeps original video resolution and tight audio-video sync ready to save.',
    uploadTitle: 'Choose a video for local AI denoising',
    uploadSubtitle: 'Select from your phone gallery or files — supports MP4, MOV, WebM, and more',
    chooseVideoCta: 'Choose Video & Denoise',
    localBadgeText: 'Processed locally on device',
    maxSizeLabel: (mb) => `Max ${mb} MB`,
    maxDurationLabel: 'Up to 10 min',
    durationLabel: 'Duration',
    sizeLabel: 'Size',
    reselectVideo: 'Change video',
    enterDenoiseCta: 'Continue to AI Denoise',
    cancelBtn: 'Cancel',

    backReselect: 'Back & Reselect',
    processTitle: 'AI Voice Enhancement',
    processDesc:
      'No complex knobs needed. Tap below to automatically extract audio, remove noise, enhance speech clarity, and export synced MP4.',
    modeLocalBtn: 'On-Device · No Upload',
    modeServerBtn: 'Server Mode · Large Files',
    modeLocalNote: 'Runs the RNNoise neural network directly inside your browser—your video never leaves your device.',
    modeServerNote: 'Uploads to a private temporary workspace and deletes immediately after export or reset.',
    elapsedLabel: (sec) => `Elapsed ${sec}s`,
    keepPageOpen: 'Please keep this page open',
    processErrorTitle: 'Processing Incomplete',
    processErrorFallback: 'Something went wrong. Please retry or switch processing mode.',
    pipelineSteps: [
      'Extract original audio track from video',
      'Filter out wind rumble, AC hum, and low-end noise',
      'Run neural denoising and enhance speech clarity',
      'Remux clean voice back with original video frames',
    ],
    startDenoiseCta: 'Start AI Denoise',
    retryDenoiseCta: 'Retry AI Denoise',
    processingBtn: 'Denoising with AI...',
    currentEnginePrefix: 'Engine: ',
    localEngineName: 'RNNoise Neural Model + On-Device Media Engine',
    serverEngineName: 'FFmpeg Adaptive Acoustic Engine',
    externalEngineName: 'DeepFilterNet Neural Model',

    stageReadyLocal: 'Ready — tap "Start AI Denoise" to process locally',
    stageLoadingModel: 'Loading local RNNoise neural denoising model',
    stageLoadingWasm: 'Initializing on-device media core (~30 MB first load)',
    stageReadingVideo: 'Reading video and extracting 48kHz audio track',
    stageExtractingAudio: 'Extracting original audio from video',
    stageFilteringLowEnd: 'Filtering low-frequency wind and hum noise',
    stageRunningRnnoise: 'Running local RNNoise neural model to enhance voice',
    stageDenoisingFrames: 'Denoising audio frames with local RNNoise neural net',
    stageMuxingAudio: 'Muxing enhanced voice back into video stream',
    stageMuxingMp4: 'Packaging synced HD MP4 video output',
    stageDoneLocal: 'On-device neural denoising complete',
    stageFailedLocal: 'On-device processing did not complete',
    stageUploadingServer: (pct) => `Uploading video securely (${pct}%)`,

    resultDoneBanner: 'AI Denoising Complete',
    resultTitle: 'Voice Restored Clearly',
    resultDesc: 'Toggle between "Denoised Voice" and "Original Video" to hear the difference, then save your MP4.',
    tabDenoised: 'Denoised Voice',
    tabOriginal: 'Original Video',
    playCompare: 'Play Comparison',
    pausePlayback: 'Pause',
    nowPlayingLabel: 'Playing: ',
    modeLabelDenoised: 'Denoised',
    modeLabelOriginal: 'Original',
    specFormat: 'Output Format',
    specVideoSync: 'Video & Sync',
    specVideoCopied: 'Lossless video stream · A/V synced',
    specVideoReencoded: 'HD re-encoded · A/V synced',
    specOutputSize: 'Output Size',
    specDuration: 'Time Taken',
    secondsUnit: 's',
    saveVideoBtn: 'Save Video',
    savingVideoBtn: 'Exporting MP4...',
    reprocessBtn: 'Process Another',
    saveSuccessLocal: 'Video saved! On iPhone Safari, check the Downloads icon or the Files app to save to Photos.',
    saveSuccessFallback: 'MP4 download started. Check your browser downloads.',
    engineFooterPrefix: 'Engine: ',
    downloadSuffix: 'denoised',

    errEmptyFile: 'The selected file is empty. Please choose a valid video.',
    errFileTooLarge: (mb) => `Video exceeds the ${mb} MB limit. Please trim or compress it first.`,
    errInvalidFormat: 'Please select a valid video file (MP4, MOV, WebM, etc.).',
    errDurationTooLong: 'Video exceeds the 10-minute limit. Please trim it first.',
    errNoAudioTrack: 'No audio track detected in this video.',
    errNoValidAudio: 'No valid audio samples found in this video.',
    errLocalExtractFailed: 'Could not extract audio locally. Try switching to Server Mode.',
    errLocalMuxFailed: 'Could not package MP4 locally. Try retrying or Server Mode.',
    errLocalEmptyOutput: 'Generated video output was empty. Please retry.',
    errLocalGeneric: 'Device memory or codec limit reached. Try Server Mode or another video.',
    errServerParse: 'Could not parse server response. Please retry.',
    errServerUpload: 'Upload failed. Please check the video format and retry.',
    errNetwork: 'Network error. Please check your connection and retry.',
    errServerStart: 'Could not start server processing. Please retry.',

    chooseFolderCta: 'Import Folder',
    addMoreVideosCta: 'Add More Videos',
    clearAllBtn: 'Clear All',
    batchSelectedSummary: (count, sizeText) => `${count} videos queued · Total ${sizeText}`,
    batchSkippedNotice: (count) => `Skipped ${count} unsupported, oversized, or over-length file(s).`,
    startBatchCta: (count) => `Batch AI Denoise (${count} videos)`,
    removeItemLabel: 'Remove video',
    presetLabel: 'Denoising Preset',
    presetStandardTitle: 'Standard Speech',
    presetStandardDesc: 'Best for camera & phone clips: removes wind, fan, and room noise',
    presetAiVideoTitle: 'AI Video Anti-Static (Flow Lite)',
    presetAiVideoDesc: 'Deep removal of synthetic hiss, metallic buzz, and silent-gap static from AI videos',
    batchProgressTitle: (done, total) => `Batch Queue: ${done} / ${total}`,
    stopQueueBtn: 'Stop Queue',
    itemStatusPending: 'Queued',
    itemStatusProcessing: (pct) => `Processing ${pct}%`,
    itemStatusDone: 'Completed',
    itemStatusFailed: 'Failed',
    batchResultTitle: (done, total) => `Completed ${done} of ${total} Videos`,
    batchResultDesc: 'Click any completed clip on the right to A/B preview on the left, or export all MP4s together.',
    downloadAllBtn: (count) => `Download All (${count} MP4s)`,
    downloadingAllBtn: (current, total) => `Exporting ${current}/${total}...`,
    retryFailedBtn: 'Retry Failed Clips',
    batchItemDownload: 'Save',
    batchItemPreview: 'Compare',
    batchSaveSuccess: (count) => `Started downloads for ${count} denoised MP4 files. Check your Downloads folder.`,
    batchPartialFailedNotice: (failedCount) => `${failedCount} clip(s) did not complete. You can retry failed items or download the completed ones.`,
  },

  fil: {
    brandName: 'CleanTone AI',
    docTitle: 'CleanTone AI — Malinaw at Natural na Boses sa Bawat Video',
    stepNavLabel: 'Mga Hakbang',
    stepsShort: ['1 Pili', '2 Linis', '3 I-save'],
    stepOfTotal: (step, total) => `Hakbang ${step} ng ${total}`,
    footerText: 'CleanTone AI · Malinaw at natural na boses · Lokal na pagproseso, pribado ang video',

    heroEyebrow: 'CleanTone AI · Lokal na Neural Audio',
    heroTitle: 'Gawing malinaw at natural ang bawat boses',
    heroSubtitle:
      'Pumili ng video mula sa iyong telepono. Awtomatikong tinatanggal ng lokal na AI model ang hangin, tunog ng aircon, at ingay sa paligid para lumutang ang boses.',
    feature1Title: 'AI Pagbawas ng Ingay',
    feature1Desc: 'May built-in na RNNoise neural model na nagtatanggal ng hangin at ingay direkta sa device.',
    feature2Title: 'Malinaw na Boses',
    feature2Desc: 'Pinananatili ang natural na tono ng boses nang walang tunog-robot.',
    feature3Title: 'Isang Pindot sa Pag-export',
    feature3Desc: 'Pinananatili ang orihinal na kalidad ng video at sabay ang audio at video.',
    uploadTitle: 'Pumili ng video para sa lokal na AI denoise',
    uploadSubtitle: 'Puwedeng pumili mula sa gallery o files — suportado ang MP4, MOV, WebM',
    chooseVideoCta: 'Pumili ng Video at Mag-denoise',
    localBadgeText: 'Pinoproseso nang lokal sa device',
    maxSizeLabel: (mb) => `Hanggang ${mb} MB`,
    maxDurationLabel: 'Hanggang 10 min',
    durationLabel: 'Haba',
    sizeLabel: 'Laki',
    reselectVideo: 'Palitan',
    enterDenoiseCta: 'Magpatuloy sa AI Denoise',
    cancelBtn: 'Kanselahin',

    backReselect: 'Bumalik at Pumili Uli',
    processTitle: 'AI Pagpapalinaw ng Boses',
    processDesc:
      'Walang kumplikadong setting. Pindutin ang button sa ibaba para awtomatikong linisin ang ingay at i-sync sa video.',
    modeLocalBtn: 'Lokal na Model · Walang Upload',
    modeServerBtn: 'Server Mode · Malalaking Video',
    modeLocalNote: 'Gumagamit ng lokal na RNNoise neural network sa browser—hindi ina-upload ang video mo.',
    modeServerNote: 'Ia-upload sa pribadong pansamantalang espasyo at buburahin agad pagkatapos.',
    elapsedLabel: (sec) => `Oras: ${sec}s`,
    keepPageOpen: 'Huwag isara ang pahinang ito',
    processErrorTitle: 'Hindi Natapos ang Pagproseso',
    processErrorFallback: 'May nangyaring problema. Pakisubukan muli o lumipat sa Server Mode.',
    pipelineSteps: [
      'Kunin ang orihinal na audio mula sa video',
      'Salain ang ingay ng hangin at mababang ugong',
      'Patakbuhin ang neural model upang linisin ang boses',
      'Isama muli ang malinaw na boses sa video',
    ],
    startDenoiseCta: 'Simulan ang AI Denoise',
    retryDenoiseCta: 'Subukan Muli ang AI Denoise',
    processingBtn: 'Nililinis ang boses gamit ang AI...',
    currentEnginePrefix: 'Engine: ',
    localEngineName: 'RNNoise Lokal na Neural Model',
    serverEngineName: 'FFmpeg Adaptive Acoustic Engine',
    externalEngineName: 'DeepFilterNet Neural Model',

    stageReadyLocal: 'Handa na — pindutin ang "Simulan ang AI Denoise"',
    stageLoadingModel: 'Nilo-load ang lokal na RNNoise neural model',
    stageLoadingWasm: 'Inihahanda ang media engine sa device (~30 MB sa unang gamit)',
    stageReadingVideo: 'Binabasa ang video at kinukuha ang 48kHz audio',
    stageExtractingAudio: 'Kinukuha ang orihinal na audio mula sa video',
    stageFilteringLowEnd: 'Tinatanggal ang ugong ng hangin at low-end noise',
    stageRunningRnnoise: 'Pinapalinaw ang boses gamit ang lokal na RNNoise neural net',
    stageDenoisingFrames: 'Nililinis ang bawat audio frame gamit ang RNNoise',
    stageMuxingAudio: 'Ibinabalik ang malinaw na boses sa video',
    stageMuxingMp4: 'Inihahanda ang naka-sync na HD MP4 video',
    stageDoneLocal: 'Tapos na ang lokal na AI denoising',
    stageFailedLocal: 'Hindi natapos ang lokal na pagproseso',
    stageUploadingServer: (pct) => `Ina-upload nang ligtas ang video (${pct}%)`,

    resultDoneBanner: 'Tapos na ang AI Denoising',
    resultTitle: 'Malinaw na ang Boses',
    resultDesc: 'I-switch ang "Malinis na Boses" at "Orihinal na Video" para marinig ang pagkakaiba bago i-save.',
    tabDenoised: 'Malinis na Boses',
    tabOriginal: 'Orihinal na Video',
    playCompare: 'I-play ang Paghahambing',
    pausePlayback: 'I-pause',
    nowPlayingLabel: 'Tumutugtog: ',
    modeLabelDenoised: 'Nalinis ng AI',
    modeLabelOriginal: 'Orihinal',
    specFormat: 'Format ng Output',
    specVideoSync: 'Video at Sync',
    specVideoCopied: 'Orihinal na video stream · Naka-sync',
    specVideoReencoded: 'HD re-encoded · Naka-sync',
    specOutputSize: 'Laki ng File',
    specDuration: 'Tagal ng Proseso',
    secondsUnit: 's',
    saveVideoBtn: 'I-save ang Video',
    savingVideoBtn: 'Inihahanda ang MP4...',
    reprocessBtn: 'Magproseso Uli',
    saveSuccessLocal: 'Na-export na ang video! Sa iPhone Safari, tingnan ang Downloads o Files app para i-save sa Photos.',
    saveSuccessFallback: 'Nagsimula na ang pag-download ng MP4 video.',
    engineFooterPrefix: 'Engine: ',
    downloadSuffix: 'malinis',

    errEmptyFile: 'Walang laman ang napiling file. Pumili ng wastong video.',
    errFileTooLarge: (mb) => `Lumagpas sa ${mb} MB ang video. Paki-trim muna ito.`,
    errInvalidFormat: 'Pumili ng wastong video file (MP4, MOV, WebM).',
    errDurationTooLong: 'Lumagpas sa 10 minuto ang haba ng video.',
    errNoAudioTrack: 'Walang nakitang audio track sa video na ito.',
    errNoValidAudio: 'Walang wastong tunog na nakita sa video.',
    errLocalExtractFailed: 'Hindi makuha ang audio sa device. Subukan ang Server Mode.',
    errLocalMuxFailed: 'Hindi mabuo ang MP4 sa device. Subukan uli o gamitin ang Server Mode.',
    errLocalEmptyOutput: 'Walang laman ang nagawang video. Pakisubukan uli.',
    errLocalGeneric: 'May limitasyon sa memory o codec ng device. Subukan ang Server Mode.',
    errServerParse: 'Hindi mabasa ang sagot ng server. Pakisubukan uli.',
    errServerUpload: 'Nabigo ang pag-upload. Tingnan ang format ng video.',
    errNetwork: 'May problema sa koneksyon. Pakisubukan uli.',
    errServerStart: 'Hindi masimulan ang pagproseso sa server.',

    chooseFolderCta: 'Mag-import ng Folder',
    addMoreVideosCta: 'Magdagdag ng Video',
    clearAllBtn: 'I-clear Lahat',
    batchSelectedSummary: (count, sizeText) => `${count} video ang napili · Kabuuan ${sizeText}`,
    batchSkippedNotice: (count) => `Nilaktawan ang ${count} hindi suportado o sobrang laking file.`,
    startBatchCta: (count) => `Batch AI Denoise (${count} video)`,
    removeItemLabel: 'Alisin ang video',
    presetLabel: 'Preset ng Paglinis',
    presetStandardTitle: 'Karaniwang Boses',
    presetStandardDesc: 'Para sa tunog ng hangin, electric fan, at ingay sa paligid',
    presetAiVideoTitle: 'AI Video Anti-Static (Flow Lite)',
    presetAiVideoDesc: 'Malalim na pagtanggal ng high-frequency hiss at static ng AI-generated video',
    batchProgressTitle: (done, total) => `Queue: ${done} / ${total}`,
    stopQueueBtn: 'Ihinto ang Queue',
    itemStatusPending: 'Naghihintay',
    itemStatusProcessing: (pct) => `Pinoproseso ${pct}%`,
    itemStatusDone: 'Tapos na',
    itemStatusFailed: 'Nabigo',
    batchResultTitle: (done, total) => `Tapos ang ${done} sa ${total} Video`,
    batchResultDesc: 'Pumili ng video sa kanan para marinig ang paghahambing, o i-download lahat ng MP4.',
    downloadAllBtn: (count) => `I-download Lahat (${count} MP4)`,
    downloadingAllBtn: (current, total) => `Nag-e-export ${current}/${total}...`,
    retryFailedBtn: 'Ulitin ang Mga Nabigo',
    batchItemDownload: 'I-save',
    batchItemPreview: 'Ihambing',
    batchSaveSuccess: (count) => `Sinimulan ang pag-download ng ${count} MP4 file.`,
    batchPartialFailedNotice: (failedCount) => `${failedCount} video ang hindi natapos. Maaaring subukan muli.`,
  },

  vi: {
    brandName: 'CleanTone AI',
    docTitle: 'CleanTone AI — Lọc Ồn Giọng Nói Tự Nhiên Cho Video',
    stepNavLabel: 'Quy trình xử lý',
    stepsShort: ['1 Chọn', '2 Lọc ồn', '3 Lưu'],
    stepOfTotal: (step, total) => `Bước ${step} / ${total}`,
    footerText: 'CleanTone AI · Âm thanh trong trẻo tự nhiên · Xử lý mô hình cục bộ, bảo mật tuyệt đối',

    heroEyebrow: 'CleanTone AI · Mô hình Neural Cục bộ',
    heroTitle: 'Giúp mọi giọng nói đều trong trẻo, tự nhiên',
    heroSubtitle:
      'Chọn video từ điện thoại, mô hình mạng nơ-ron tích hợp sẽ tự động khử tiếng gió, điều hòa, tiếng rè và tạp âm môi trường, giữ nguyên chất giọng tự nhiên.',
    feature1Title: 'AI Khử Ồn Thông Minh',
    feature1Desc: 'Mô hình RNNoise tích hợp xử lý trực tiếp trên máy, loại bỏ tiếng gió và tạp âm.',
    feature2Title: 'Tăng Độ Rõ Giọng Nói',
    feature2Desc: 'Giữ nguyên âm sắc tự nhiên của người nói, không gây méo tiếng hay giọng máy.',
    feature3Title: 'Xuất Video Một Chạm',
    feature3Desc: 'Giữ nguyên độ phân giải gốc và đồng bộ hình tiếng chuẩn xác sang MP4.',
    uploadTitle: 'Chọn video để lọc ồn AI ngay trên máy',
    uploadSubtitle: 'Chọn từ thư viện ảnh hoặc tệp — hỗ trợ MP4, MOV, WebM và nhiều định dạng phổ biến',
    chooseVideoCta: 'Chọn Video & Khử Ồn',
    localBadgeText: 'Xử lý trực tiếp trên thiết bị',
    maxSizeLabel: (mb) => `Tối đa ${mb} MB`,
    maxDurationLabel: 'Tối đa 10 phút',
    durationLabel: 'Thời lượng',
    sizeLabel: 'Dung lượng',
    reselectVideo: 'Chọn lại',
    enterDenoiseCta: 'Tiếp tục Lọc Ồn AI',
    cancelBtn: 'Hủy',

    backReselect: 'Quay lại chọn video khác',
    processTitle: 'Lọc Ồn & Làm Rõ Giọng Nói',
    processDesc:
      'Không cần chỉnh thông số phức tạp. Nhấn nút bên dưới để tự động tách âm thanh, lọc ồn, làm rõ giọng và xuất video MP4.',
    modeLocalBtn: 'Mô hình cục bộ · Không tải lên',
    modeServerBtn: 'Xử lý máy chủ · Video lớn',
    modeLocalNote: 'Chạy mạng nơ-ron RNNoise trực tiếp trên trình duyệt—video không rời khỏi máy bạn.',
    modeServerNote: 'Tải lên không gian tạm riêng tư và tự động xóa ngay sau khi hoàn tất.',
    elapsedLabel: (sec) => `Đã chạy ${sec} giây`,
    keepPageOpen: 'Vui lòng giữ nguyên trang này',
    processErrorTitle: 'Xử lý chưa hoàn tất',
    processErrorFallback: 'Đã xảy ra sự cố. Vui lòng thử lại hoặc chuyển sang chế độ máy chủ.',
    pipelineSteps: [
      'Tách rãnh âm thanh gốc từ video',
      'Lọc tiếng gió, điều hòa và nhiễu tần số thấp',
      'Chạy mô hình khử ồn và làm rõ giọng nói',
      'Ghép lại âm thanh sạch vào khung hình gốc',
    ],
    startDenoiseCta: 'Bắt đầu AI Khử Ồn',
    retryDenoiseCta: 'Thử lại AI Khử Ồn',
    processingBtn: 'Đang xử lý khử ồn AI...',
    currentEnginePrefix: 'Bộ xử lý: ',
    localEngineName: 'Mô hình Neural RNNoise Cục bộ',
    serverEngineName: 'Bộ lọc âm thích ứng FFmpeg',
    externalEngineName: 'Mô hình Neural DeepFilterNet',

    stageReadyLocal: 'Sẵn sàng — nhấn "Bắt đầu AI Khử Ồn" để xử lý ngay trên máy',
    stageLoadingModel: 'Đang tải mô hình mạng nơ-ron RNNoise cục bộ',
    stageLoadingWasm: 'Đang khởi tạo lõi xử lý trên thiết bị (~30 MB lần đầu)',
    stageReadingVideo: 'Đang đọc video và tách âm thanh 48kHz',
    stageExtractingAudio: 'Đang tách âm thanh gốc từ video',
    stageFilteringLowEnd: 'Đang lọc tiếng gió và nhiễu nền tần số thấp',
    stageRunningRnnoise: 'Đang chạy mạng nơ-ron RNNoise lọc tạp âm và tăng độ rõ giọng',
    stageDenoisingFrames: 'Đang lọc ồn từng khung âm thanh bằng RNNoise',
    stageMuxingAudio: 'Đang ghép giọng nói sạch trở lại video',
    stageMuxingMp4: 'Đang đóng gói video MP4 HD đồng bộ hình tiếng',
    stageDoneLocal: 'Đã hoàn tất khử ồn bằng mô hình cục bộ',
    stageFailedLocal: 'Xử lý cục bộ chưa hoàn tất',
    stageUploadingServer: (pct) => `Đang tải video an toàn lên máy chủ (${pct}%)`,

    resultDoneBanner: 'Đã hoàn tất lọc ồn AI',
    resultTitle: 'Giọng nói đã rõ nét trở lại',
    resultDesc: 'Chuyển đổi giữa "Giọng đã lọc ồn" và "Video gốc" để nghe so sánh trực tiếp trước khi lưu.',
    tabDenoised: 'Giọng đã lọc ồn',
    tabOriginal: 'Video gốc',
    playCompare: 'Phát so sánh',
    pausePlayback: 'Tạm dừng',
    nowPlayingLabel: 'Đang phát: ',
    modeLabelDenoised: 'Đã lọc ồn AI',
    modeLabelOriginal: 'Âm thanh gốc',
    specFormat: 'Định dạng xuất',
    specVideoSync: 'Hình ảnh & Đồng bộ',
    specVideoCopied: 'Giữ nguyên luồng video gốc · Đồng bộ chuẩn',
    specVideoReencoded: 'Mã hóa lại HD · Đồng bộ chuẩn',
    specOutputSize: 'Dung lượng tệp',
    specDuration: 'Thời gian xử lý',
    secondsUnit: 'giây',
    saveVideoBtn: 'Lưu Video',
    savingVideoBtn: 'Đang xuất MP4...',
    reprocessBtn: 'Xử lý video khác',
    saveSuccessLocal: 'Đã xuất video thành công! Trên iPhone Safari, hãy mở mục Tải về hoặc ứng dụng Tệp để lưu vào Ảnh.',
    saveSuccessFallback: 'Đã bắt đầu tải xuống video MP4.',
    engineFooterPrefix: 'Bộ xử lý: ',
    downloadSuffix: 'loc_on',

    errEmptyFile: 'Tệp đã chọn bị rỗng. Vui lòng chọn video hợp lệ.',
    errFileTooLarge: (mb) => `Video vượt quá giới hạn ${mb} MB. Vui lòng cắt bớt trước khi chọn.`,
    errInvalidFormat: 'Vui lòng chọn tệp video hợp lệ (MP4, MOV, WebM).',
    errDurationTooLong: 'Video vượt quá thời lượng tối đa 10 phút.',
    errNoAudioTrack: 'Video này không có rãnh âm thanh để khử ồn.',
    errNoValidAudio: 'Không tìm thấy dữ liệu âm thanh hợp lệ trong video.',
    errLocalExtractFailed: 'Không thể tách âm thanh trên trình duyệt. Hãy thử chế độ Máy chủ.',
    errLocalMuxFailed: 'Không thể đóng gói MP4 cục bộ. Hãy thử lại hoặc dùng chế độ Máy chủ.',
    errLocalEmptyOutput: 'Tệp video xuất ra bị rỗng. Vui lòng thử lại.',
    errLocalGeneric: 'Thiết bị gặp giới hạn bộ nhớ hoặc codec. Hãy chuyển sang chế độ Máy chủ.',
    errServerParse: 'Không thể đọc phản hồi từ máy chủ. Vui lòng thử lại.',
    errServerUpload: 'Tải lên thất bại. Vui lòng kiểm tra định dạng video.',
    errNetwork: 'Lỗi kết nối mạng. Vui lòng thử lại.',
    errServerStart: 'Không thể khởi chạy tác vụ trên máy chủ.',

    chooseFolderCta: 'Chọn Thư Mục',
    addMoreVideosCta: 'Thêm Video',
    clearAllBtn: 'Xóa Tất Cả',
    batchSelectedSummary: (count, sizeText) => `Đã chọn ${count} video · Tổng ${sizeText}`,
    batchSkippedNotice: (count) => `Đã bỏ qua ${count} tệp không hợp lệ hoặc vượt giới hạn.`,
    startBatchCta: (count) => `Lọc Ồn Hàng Loạt (${count} video)`,
    removeItemLabel: 'Xóa video',
    presetLabel: 'Chế độ lọc nhiễu',
    presetStandardTitle: 'Giọng Nói Tiêu Chuẩn',
    presetStandardDesc: 'Khử tiếng gió, điều hòa và tạp âm môi trường tự nhiên',
    presetAiVideoTitle: 'Khử Nhiễu Video AI (Flow Lite)',
    presetAiVideoDesc: 'Loại bỏ sâu tiếng rè tần số cao, tiếng xì và tạp âm nền của video AI',
    batchProgressTitle: (done, total) => `Tiến độ hàng đợi: ${done} / ${total}`,
    stopQueueBtn: 'Dừng Hàng Đợi',
    itemStatusPending: 'Đang chờ',
    itemStatusProcessing: (pct) => `Đang xử lý ${pct}%`,
    itemStatusDone: 'Hoàn tất',
    itemStatusFailed: 'Thất bại',
    batchResultTitle: (done, total) => `Đã xong ${done} / ${total} Video`,
    batchResultDesc: 'Chọn một video ở bên phải để nghe so sánh A/B hoặc tải xuống toàn bộ MP4.',
    downloadAllBtn: (count) => `Tải Tất Cả (${count} MP4)`,
    downloadingAllBtn: (current, total) => `Đang tải ${current}/${total}...`,
    retryFailedBtn: 'Thử Lại Video Lỗi',
    batchItemDownload: 'Tải về',
    batchItemPreview: 'So sánh',
    batchSaveSuccess: (count) => `Đã bắt đầu tải xuống ${count} tệp MP4 đã lọc ồn.`,
    batchPartialFailedNotice: (failedCount) => `Có ${failedCount} video xử lý chưa thành công.`,
  },

  my: {
    brandName: 'CleanTone AI',
    docTitle: 'CleanTone AI — အသံတိုင်းကို ကြည်လင်သဘာဝကျစေမည်',
    stepNavLabel: 'လုပ်ဆောင်မှု အဆင့်များ',
    stepsShort: ['၁ ရွေးရန်', '၂ သန့်စင်', '၃ သိမ်းရန်'],
    stepOfTotal: (step, total) => `အဆင့် ${step} / ${total}`,
    footerText: 'CleanTone AI · ကြည်လင်သော အသံ · စက်တွင်း မော်ဒယ်ဖြင့် ကိုယ်ပိုင်စီမံခြင်း',

    heroEyebrow: 'CleanTone AI · စက်တွင်း Neural Audio',
    heroTitle: 'ဗီဒီယိုထဲက စကားသံတိုင်းကို ကြည်လင်သဘာဝကျစေပါ',
    heroSubtitle:
      'ဖုန်းဖြင့်ရိုက်ထားသော ဗီဒီယိုကို ရွေးချယ်လိုက်ရုံဖြင့် လေတိုးသံ၊ အဲကွန်းသံနှင့် ပတ်ဝန်းကျင်ဆူညံသံများကို စက်တွင်း AI မော်ဒယ်ဖြင့် ဖယ်ရှားပေးပါသည်။',
    feature1Title: 'AI ဆူညံသံဖယ်ရှားမှု',
    feature1Desc: 'စက်တွင်း RNNoise မော်ဒယ်ဖြင့် လေသံနှင့် ပတ်ဝန်းကျင်ဆူညံသံများကို လျှော့ချပေးသည်။',
    feature2Title: 'စကားသံ ကြည်လင်မှု',
    feature2Desc: 'စက်သံမပေါက်စေဘဲ မူရင်းလူ့အသံ သဘာဝကို ထိန်းသိမ်းပေးသည်။',
    feature3Title: 'တစ်ချက်နှိပ် MP4 သိမ်းဆည်းမှု',
    feature3Desc: 'မူရင်းရုပ်ထွက်နှင့် အသံရုပ် ကိုက်ညီမှုကို ထိန်းသိမ်း၍ ထုတ်ပေးသည်။',
    uploadTitle: 'စက်တွင်း AI ဖြင့် ဆူညံသံဖယ်ရှားရန် ဗီဒီယိုရွေးပါ',
    uploadSubtitle: 'ဖုန်း Gallery သို့မဟုတ် ဖိုင်များမှ MP4, MOV, WebM များ ရွေးချယ်နိုင်သည်',
    chooseVideoCta: 'ဗီဒီယိုရွေးပြီး စတင်မည်',
    localBadgeText: 'စက်တွင်း၌သာ စီမံသည်',
    maxSizeLabel: (mb) => `အများဆုံး ${mb} MB`,
    maxDurationLabel: 'အများဆုံး ၁၀ မိနစ်',
    durationLabel: 'ကြာချိန်',
    sizeLabel: 'အရွယ်',
    reselectVideo: 'ပြန်ရွေးရန်',
    enterDenoiseCta: 'AI ဆူညံသံဖယ်ရှားမှုသို့',
    cancelBtn: 'ပယ်ဖျက်ရန်',

    backReselect: 'နောက်သို့ ပြန်ရွေးရန်',
    processTitle: 'AI အသံသန့်စင်မှု',
    processDesc:
      'ရှုပ်ထွေးသော ဆက်တင်များ မလိုပါ။ အောက်ပါခလုတ်ကို နှိပ်ရုံဖြင့် အလိုအလျောက် အသံသန့်စင်ပြီး ဗီဒီယိုပြန်ပေါင်းပေးပါမည်။',
    modeLocalBtn: 'စက်တွင်းမော်ဒယ် · Upload မလို',
    modeServerBtn: 'ဆာဗာမုဒ် · ဖိုင်ကြီးများအတွက်',
    modeLocalNote: 'RNNoise မော်ဒယ်ကို ဖုန်း/ဘရောက်ဆာအတွင်း တိုက်ရိုက်အသုံးပြုပြီး ဗီဒီယိုကို ပြင်ပသို့ မပို့ပါ။',
    modeServerNote: 'သီးသန့်ယာယီနေရာသို့ ပို့ဆောင်စီမံပြီး ပြီးဆုံးပါက ချက်ချင်းဖျက်သိမ်းပေးသည်။',
    elapsedLabel: (sec) => `ကြာမြင့်ချိန် ${sec} စက္ကန့်`,
    keepPageOpen: 'ဤစာမျက်နှာကို မပိတ်ပါနှင့်',
    processErrorTitle: 'လုပ်ဆောင်မှု မပြီးဆုံးပါ',
    processErrorFallback: 'အမှားတစ်ခု ဖြစ်ပွားခဲ့သည်။ ထပ်မံကြိုးစားပါ သို့မဟုတ် ဆာဗာမုဒ်သို့ ပြောင်းပါ။',
    pipelineSteps: [
      'ဗီဒီယိုမှ မူရင်းအသံလမ်းကြောင်းကို ထုတ်ယူခြင်း',
      'လေသံနှင့် အနိမ့်ပိုင်းဆူညံသံများကို စစ်ထုတ်ခြင်း',
      'Neural မော်ဒယ်ဖြင့် ဆူညံသံဖယ်ရှားပြီး စကားသံကြည်လင်စေခြင်း',
      'သန့်စင်ပြီးအသံကို မူရင်းဗီဒီယိုနှင့် ပြန်လည်ပေါင်းစည်းခြင်း',
    ],
    startDenoiseCta: 'AI ဆူညံသံဖယ်ရှားမှု စတင်ရန်',
    retryDenoiseCta: 'ထပ်မံကြိုးစားရန်',
    processingBtn: 'AI ဖြင့် အသံသန့်စင်နေသည်...',
    currentEnginePrefix: 'အင်ဂျင်: ',
    localEngineName: 'RNNoise စက်တွင်း Neural မော်ဒယ်',
    serverEngineName: 'FFmpeg အသံသန့်စင်အင်ဂျင်',
    externalEngineName: 'DeepFilterNet Neural မော်ဒယ်',

    stageReadyLocal: 'အသင့်ဖြစ်ပါပြီ — စတင်ရန် ခလုတ်ကို နှိပ်ပါ',
    stageLoadingModel: 'စက်တွင်း RNNoise Neural မော်ဒယ်ကို ဖွင့်နေသည်',
    stageLoadingWasm: 'စက်တွင်း ဗီဒီယို/အသံအင်ဂျင်ကို ပြင်ဆင်နေသည် (~30 MB)',
    stageReadingVideo: 'ဗီဒီယိုဖတ်ပြီး 48kHz အသံကို ထုတ်ယူနေသည်',
    stageExtractingAudio: 'မူရင်းအသံကို ထုတ်ယူနေသည်',
    stageFilteringLowEnd: 'လေသံနှင့် အခြေခံဆူညံသံများကို စစ်ထုတ်နေသည်',
    stageRunningRnnoise: 'RNNoise မော်ဒယ်ဖြင့် ဆူညံသံဖယ်ရှားနေသည်',
    stageDenoisingFrames: 'အသံဖရိန်တစ်ခုချင်းစီကို RNNoise ဖြင့် သန့်စင်နေသည်',
    stageMuxingAudio: 'သန့်စင်ပြီးအသံကို ဗီဒီယိုထဲ ပြန်ပေါင်းနေသည်',
    stageMuxingMp4: 'အသံရုပ်ကိုက်ညီသော HD MP4 ဗီဒီယို ထုတ်လုပ်နေသည်',
    stageDoneLocal: 'စက်တွင်း AI အသံသန့်စင်မှု ပြီးဆုံးပါပြီ',
    stageFailedLocal: 'စက်တွင်း လုပ်ဆောင်မှု မအောင်မြင်ပါ',
    stageUploadingServer: (pct) => `ဆာဗာသို့ လုံခြုံစွာ ပို့ဆောင်နေသည် (${pct}%)`,

    resultDoneBanner: 'AI အသံသန့်စင်မှု ပြီးဆုံးပါပြီ',
    resultTitle: 'စကားသံ ကြည်လင်သွားပါပြီ',
    resultDesc: 'သိမ်းဆည်းမီ "သန့်စင်ပြီးအသံ" နှင့် "မူရင်းဗီဒီယို" တို့ကို ပြောင်းလဲနားထောင် နှိုင်းယှဉ်နိုင်ပါသည်။',
    tabDenoised: 'သန့်စင်ပြီးအသံ',
    tabOriginal: 'မူရင်းဗီဒီယို',
    playCompare: 'နှိုင်းယှဉ်ဖွင့်ကြည့်ရန်',
    pausePlayback: 'ခဏရပ်ရန်',
    nowPlayingLabel: 'ဖွင့်နေသည်: ',
    modeLabelDenoised: 'AI သန့်စင်ပြီး',
    modeLabelOriginal: 'မူရင်းအသံ',
    specFormat: 'ထုတ်ပေးသည့် ဖော်မတ်',
    specVideoSync: 'ရုပ်ထွက်နှင့် ကိုက်ညီမှု',
    specVideoCopied: 'မူရင်းရုပ်ထွက်အတိုင်း · အသံရုပ်ကိုက်ညီ',
    specVideoReencoded: 'HD ပြန်လည်ပြောင်းလဲ · အသံရုပ်ကိုက်ညီ',
    specOutputSize: 'ဖိုင်အရွယ်အစား',
    specDuration: 'ကြာမြင့်ချိန်',
    secondsUnit: 'စက္ကန့်',
    saveVideoBtn: 'ဗီဒီယို သိမ်းဆည်းရန်',
    savingVideoBtn: 'MP4 ထုတ်နေသည်...',
    reprocessBtn: 'နောက်ထပ်လုပ်ဆောင်ရန်',
    saveSuccessLocal: 'ဗီဒီယို သိမ်းဆည်းပြီးပါပြီ။ iPhone Safari တွင် Downloads သို့မဟုတ် Files အက်ပ်မှတစ်ဆင့် ကြည့်ရှုသိမ်းဆည်းနိုင်ပါသည်။',
    saveSuccessFallback: 'MP4 ဒေါင်းလုဒ် စတင်နေပါပြီ။',
    engineFooterPrefix: 'အင်ဂျင်: ',
    downloadSuffix: 'cleaned',

    errEmptyFile: 'ရွေးချယ်ထားသော ဖိုင်မှာ အလွတ်ဖြစ်နေသည်။ မှန်ကန်သော ဗီဒီယိုရွေးပါ။',
    errFileTooLarge: (mb) => `ဗီဒီယိုဖိုင်သည် ${mb} MB ထက် ကျော်လွန်နေပါသည်။`,
    errInvalidFormat: 'MP4, MOV, WebM ကဲ့သို့ ဗီဒီယိုဖိုင်ကိုသာ ရွေးချယ်ပါ။',
    errDurationTooLong: 'ဗီဒီယိုကြာချိန် ၁၀ မိနစ်ထက် ကျော်လွန်နေပါသည်။',
    errNoAudioTrack: 'ဤဗီဒီယိုတွင် အသံလမ်းကြောင်း မတွေ့ရှိပါ။',
    errNoValidAudio: 'အသုံးပြုနိုင်သော အသံအချက်အလက် မတွေ့ရှိပါ။',
    errLocalExtractFailed: 'စက်တွင်း၌ အသံထုတ်ယူမရပါ။ ဆာဗာမုဒ်သို့ ပြောင်းသုံးကြည့်ပါ။',
    errLocalMuxFailed: 'MP4 ဖိုင် ပြန်ပေါင်းမရပါ။ ထပ်ကြိုးစားပါ သို့မဟုတ် ဆာဗာမုဒ်သုံးပါ။',
    errLocalEmptyOutput: 'ထွက်လာသော ဗီဒီယိုဖိုင် အလွတ်ဖြစ်နေသည်။',
    errLocalGeneric: 'စက်တွင်းမှတ်ဉာဏ် သို့မဟုတ် codec ကန့်သတ်ချက်ရှိသည်။ ဆာဗာမုဒ်သုံးကြည့်ပါ။',
    errServerParse: 'ဆာဗာတုံ့ပြန်မှု ဖတ်မရပါ။ ထပ်မံကြိုးစားပါ။',
    errServerUpload: 'Upload မအောင်မြင်ပါ။ ဗီဒီယိုဖော်မတ်ကို စစ်ဆေးပါ။',
    errNetwork: 'အင်တာနက်ချိတ်ဆက်မှု အမှားရှိနေသည်။',
    errServerStart: 'ဆာဗာလုပ်ဆောင်မှု စတင်မရပါ။',

    chooseFolderCta: 'ဖိုင်တွဲရွေးမည်',
    addMoreVideosCta: 'ဗီဒီယိုထပ်ထည့်မည်',
    clearAllBtn: 'အားလုံးရှင်းမည်',
    batchSelectedSummary: (count, sizeText) => `ဗီဒီယို ${count} ခု · စုစုပေါင်း ${sizeText}`,
    batchSkippedNotice: (count) => `ကန့်သတ်ချက်ကျော်နေသော ဖိုင် ${count} ခုကို ကျော်လိုက်ပါသည်။`,
    startBatchCta: (count) => `AI ဖြင့် အစုလိုက်သန့်စင်မည် (${count})`,
    removeItemLabel: 'ဖယ်ရှားရန်',
    presetLabel: 'ဆူညံသံဖယ်ရှားမှု ပုံစံ',
    presetStandardTitle: 'ပုံမှန် စကားသံ',
    presetStandardDesc: 'လေသံ၊ ပန်ကာသံနှင့် ပတ်ဝန်းကျင်ဆူညံသံများအတွက်',
    presetAiVideoTitle: 'AI ဗီဒီယို ဆူညံသံဖယ်ရှားမှု (Flow Lite)',
    presetAiVideoDesc: 'AI ဖန်တီးဗီဒီယိုများ၏ အသံတိုးတိုးဆူညံသံနှင့် လျှပ်စစ်သံများကို ဖယ်ရှားသည်',
    batchProgressTitle: (done, total) => `စီစဉ်မှု အခြေအနေ: ${done} / ${total}`,
    stopQueueBtn: 'တန်းစီမှု ရပ်မည်',
    itemStatusPending: 'စောင့်ဆိုင်းနေ',
    itemStatusProcessing: (pct) => `စီမံနေသည် ${pct}%`,
    itemStatusDone: 'ပြီးစီးပြီ',
    itemStatusFailed: 'မအောင်မြင်ပါ',
    batchResultTitle: (done, total) => `ဗီဒီယို ${done} / ${total} ခု ပြီးစီးပါပြီ`,
    batchResultDesc: 'ညာဘက်မှ ဗီဒီယိုကို ရွေးချယ်နားထောင်ပြီး MP4 ဖိုင်များကို ဒေါင်းလုဒ်ဆွဲနိုင်ပါသည်။',
    downloadAllBtn: (count) => `အားလုံးဒေါင်းလုဒ်ဆွဲမည် (${count} MP4)`,
    downloadingAllBtn: (current, total) => `ထုတ်ယူနေသည် ${current}/${total}...`,
    retryFailedBtn: 'မအောင်မြင်သည်များ ထပ်ကြိုးစားမည်',
    batchItemDownload: 'သိမ်းမည်',
    batchItemPreview: 'နှိုင်းယှဉ်မည်',
    batchSaveSuccess: (count) => `MP4 ဖိုင် ${count} ခုကို စတင်ဒေါင်းလုဒ်ဆွဲနေပါပြီ။`,
    batchPartialFailedNotice: (failedCount) => `ဗီဒီယို ${failedCount} ခု မပြီးဆုံးသေးပါ။`,
  },

  ne: {
    brandName: 'CleanTone AI',
    docTitle: 'CleanTone AI — हरेक आवाजलाई स्पष्ट र प्राकृतिक बनाउनुहोस्',
    stepNavLabel: 'प्रक्रियाका चरणहरू',
    stepsShort: ['१ छान्नुहोस्', '२ सफा गर्नुहोस्', '३ सेभ'],
    stepOfTotal: (step, total) => `चरण ${step} / ${total}`,
    footerText: 'CleanTone AI · स्पष्ट र प्राकृतिक आवाज · उपकरणमै चल्ने न्युरल मोडेल, पूर्ण गोपनीयता',

    heroEyebrow: 'CleanTone AI · लोकल न्युरल अडियो',
    heroTitle: 'हरेक आवाजलाई स्पष्ट र प्राकृतिक बनाउनुहोस्',
    heroSubtitle:
      'फोनबाट खिचिएको भिडियो छान्नुहोस्। भित्रै रहेको न्युरल आवाज मोडेलले हावा, एसी, करेन्ट र वरपरको हल्ला हटाएर मान्छेको बोली सफा र प्राकृतिक बनाउँछ।',
    feature1Title: 'AI आवाज सफाइ',
    feature1Desc: 'उपकरणमै चल्ने RNNoise मोडेलले हावा, पंखा र बाहिरी हल्ला तुरुन्तै घटाउँछ।',
    feature2Title: 'स्पष्ट र प्राकृतिक स्वर',
    feature2Desc: 'बोलीको वास्तविक लय र स्वाभाविकता जोगाउँदै रोबोट जस्तो आवाज आउन दिँदैन।',
    feature3Title: 'एक क्लिकमै MP4 सेभ',
    feature3Desc: 'भिडियोको गुणस्तर र अडियो-भिडियो सिंक जस्ताको तस्तै राखेर निर्यात गर्छ।',
    uploadTitle: 'लोकल AI बाट आवाज सफा गर्न भिडियो छान्नुहोस्',
    uploadSubtitle: 'फोन ग्यालेरी वा फाइलबाट MP4, MOV, WebM भिडियो छान्न मिल्छ',
    chooseVideoCta: 'भिडियो छान्नुहोस् र सफा गर्नुहोस्',
    localBadgeText: 'यही उपकरणमा प्रोसेस हुन्छ',
    maxSizeLabel: (mb) => `अधिकतम ${mb} MB`,
    maxDurationLabel: 'अधिकतम १० मिनेट',
    durationLabel: 'अवधि',
    sizeLabel: 'आकार',
    reselectVideo: 'अर्को छान्नुहोस्',
    enterDenoiseCta: 'AI सफाइमा जानुहोस्',
    cancelBtn: 'रद्द गर्नुहोस्',

    backReselect: 'पछाडि गई अर्को छान्नुहोस्',
    processTitle: 'AI आवाज सुधार र सफाइ',
    processDesc:
      'जटिल सेटिङ मिलाउनु पर्दैन। तलको बटन थिचेपछि अडियो निकाल्ने, हल्ला हटाउने र भिडियो जोड्ने काम स्वतः हुन्छ।',
    modeLocalBtn: 'लोकल मोडेल · अपलोड नहुने',
    modeServerBtn: 'सर्भर मोड · ठूला भिडियोका लागि',
    modeLocalNote: 'ब्राउजरभित्रै RNNoise न्युरल नेटवर्क चल्छ—तपाईंको भिडियो कतै अपलोड हुँदैन।',
    modeServerNote: 'निजी अस्थायी स्पेसमा प्रोसेस भएर काम सकिएलगत्तै स्वतः मेटिन्छ।',
    elapsedLabel: (sec) => `लागेको समय ${sec} सेकेन्ड`,
    keepPageOpen: 'कृपया यो पेज बन्द नगर्नुहोस्',
    processErrorTitle: 'प्रोसेसिङ पूरा भएन',
    processErrorFallback: 'समस्या देखियो। कृपया फेरि प्रयास गर्नुहोस् वा सर्भर मोड छान्नुहोस्।',
    pipelineSteps: [
      'भिडियोबाट मूल अडियो ट्र्याक निकाल्ने',
      'हावा र कम फ्रिक्वेन्सीको हल्ला छान्ने',
      'न्युरल मोडेलले हल्ला हटाई बोली स्पष्ट पार्ने',
      'सफा अडियोलाई मूल भिडियोसँग सिंक गरेर जोड्ने',
    ],
    startDenoiseCta: 'AI सफाइ सुरु गर्नुहोस्',
    retryDenoiseCta: 'फेरि प्रयास गर्नुहोस्',
    processingBtn: 'AI ले आवाज सफा गर्दैछ...',
    currentEnginePrefix: 'इन्जिन: ',
    localEngineName: 'RNNoise लोकल न्युरल मोडेल',
    serverEngineName: 'FFmpeg अनुकूली अडियो इन्जिन',
    externalEngineName: 'DeepFilterNet न्युरल मोडेल',

    stageReadyLocal: 'तयार छ — सुरु गर्न तलको बटन थिच्नुहोस्',
    stageLoadingModel: 'लोकल RNNoise न्युरल मोडेल लोड हुँदैछ',
    stageLoadingWasm: 'उपकरणको मिडिया इन्जिन तयार हुँदैछ (~30 MB पहिलो पटक)',
    stageReadingVideo: 'भिडियो पढेर 48kHz अडियो निकालिँदैछ',
    stageExtractingAudio: 'भिडियोबाट मूल अडियो निकालिँदैछ',
    stageFilteringLowEnd: 'हावा र भुइँ-हल्ला फिल्टर गरिँदैछ',
    stageRunningRnnoise: 'लोकल RNNoise मोडेलले आवाज सफा पार्दैछ',
    stageDenoisingFrames: 'RNNoise ले अडियो फ्रेम सफा गर्दैछ',
    stageMuxingAudio: 'सफा आवाजलाई भिडियोमा जोडिँदैछ',
    stageMuxingMp4: 'सिंक भएको HD MP4 भिडियो तयार हुँदैछ',
    stageDoneLocal: 'लोकल न्युरल सफाइ पूरा भयो',
    stageFailedLocal: 'लोकल प्रोसेसिङ पूरा हुन सकेन',
    stageUploadingServer: (pct) => `सर्भरमा सुरक्षित अपलोड हुँदैछ (${pct}%)`,

    resultDoneBanner: 'AI आवाज सफाइ पूरा भयो',
    resultTitle: 'आवाज स्पष्ट र सफा बन्यो',
    resultDesc: 'सेभ गर्नुअघि "सफा गरिएको आवाज" र "मूल भिडियो" बीच स्विच गरेर फरक सुन्नुहोस्।',
    tabDenoised: 'सफा गरिएको आवाज',
    tabOriginal: 'मूल भिडियो',
    playCompare: 'तुलना सुन्नुहोस्',
    pausePlayback: 'रोक्नुहोस्',
    nowPlayingLabel: 'बजिरहेको: ',
    modeLabelDenoised: 'AI बाट सफा गरिएको',
    modeLabelOriginal: 'मूल आवाज',
    specFormat: 'आउटपुट फर्म्याट',
    specVideoSync: 'भिडियो र सिंक',
    specVideoCopied: 'मूल भिडियो स्ट्रीम · पूर्ण सिंक',
    specVideoReencoded: 'HD पुनः इन्कोड · पूर्ण सिंक',
    specOutputSize: 'फाइल आकार',
    specDuration: 'लागेको समय',
    secondsUnit: 'सेकेन्ड',
    saveVideoBtn: 'भिडियो सेभ गर्नुहोस्',
    savingVideoBtn: 'MP4 तयार हुँदैछ...',
    reprocessBtn: 'अर्को भिडियो सफा गर्नुहोस्',
    saveSuccessLocal: 'भिडियो निर्यात भयो! iPhone Safari मा Downloads वा Files एपबाट Photos मा सेभ गर्न सकिन्छ।',
    saveSuccessFallback: 'MP4 डाउनलोड सुरु भयो।',
    engineFooterPrefix: 'इन्जिन: ',
    downloadSuffix: 'cleaned',

    errEmptyFile: 'छानिएको फाइल खाली छ। मान्य भिडियो छान्नुहोस्।',
    errFileTooLarge: (mb) => `भिडियो ${mb} MB भन्दा ठूलो छ। कृपया छोटो पार्नुहोस्।`,
    errInvalidFormat: 'कृपया MP4, MOV, WebM जस्ता मान्य भिडियो छान्नुहोस्।',
    errDurationTooLong: 'भिडियो १० मिनेटभन्दा लामो हुनु हुँदैन।',
    errNoAudioTrack: 'यो भिडियोमा अडियो ट्र्याक भेटिएन।',
    errNoValidAudio: 'भिडियोमा मान्य अडियो भेटिएन।',
    errLocalExtractFailed: 'उपकरणमा अडियो निकाल्न सकिएन। सर्भर मोड प्रयास गर्नुहोस्।',
    errLocalMuxFailed: 'MP4 तयार पार्न सकिएन। फेरि वा सर्भर मोडबाट प्रयास गर्नुहोस्।',
    errLocalEmptyOutput: 'निर्यात भएको भिडियो खाली छ।',
    errLocalGeneric: 'उपकरणको मेमोरी वा कोडेक सीमा देखियो। सर्भर मोड प्रयास गर्नुहोस्।',
    errServerParse: 'सर्भरको जवाफ पढ्न सकिएन।',
    errServerUpload: 'अपलोड असफल भयो। भिडियो फर्म्याट जाँच गर्नुहोस्।',
    errNetwork: 'नेटवर्क समस्या देखियो। फेरि प्रयास गर्नुहोस्।',
    errServerStart: 'सर्भर प्रोसेसिङ सुरु गर्न सकिएन।',
    chooseFolderCta: 'फोल्डर छान्नुहोस्',
    addMoreVideosCta: 'थप भिडियो जोड्नुहोस्',
    clearAllBtn: 'सबै हटाउनुहोस्',
    batchSelectedSummary: (count, sizeText) => `${count} भिडियो छानियो · जम्मा ${sizeText}`,
    batchSkippedNotice: (count) => `${count} अमान्य वा सीमा नाघेको फाइल छोडियो।`,
    startBatchCta: (count) => `एकसाथ AI सफाइ सुरु गर्नुहोस् (${count})`,
    removeItemLabel: 'भिडियो हटाउनुहोस्',
    presetLabel: 'सफाइ प्रिसेट',
    presetStandardTitle: 'सामान्य बोली सफाइ',
    presetStandardDesc: 'हावा, पंखा र कोठाको हल्ला हटाउन उपयुक्त',
    presetAiVideoTitle: 'AI भिडियो सफाइ (Flow Lite)',
    presetAiVideoDesc: 'AI बाट बनेका भिडियोको हाई-फ्रिक्वेन्सी hiss र स्थिर आवाज गहिराइमा हटाउँछ',
    batchProgressTitle: (done, total) => `क्यु प्रगति: ${done} / ${total}`,
    stopQueueBtn: 'क्यु रोक्नुहोस्',
    itemStatusPending: 'पर्खाइमा',
    itemStatusProcessing: (pct) => `सफाइ हुँदै ${pct}%`,
    itemStatusDone: 'पूरा भयो',
    itemStatusFailed: 'असफल',
    batchResultTitle: (done, total) => `${done} / ${total} भिडियो पूरा भयो`,
    batchResultDesc: 'दायाँपट्टिको भिडियो छानेर तुलना सुन्नुहोस् वा सबै MP4 एकसाथ डाउनलोड गर्नुहोस्।',
    downloadAllBtn: (count) => `सबै डाउनलोड (${count} MP4)`,
    downloadingAllBtn: (current, total) => `डाउनलोड हुँदै ${current}/${total}...`,
    retryFailedBtn: 'असफल भिडियो पुनः प्रयास',
    batchItemDownload: 'सेभ',
    batchItemPreview: 'तुलना',
    batchSaveSuccess: (count) => `${count} सफा MP4 फाइल डाउनलोड सुरु भयो।`,
    batchPartialFailedNotice: (failedCount) => `${failedCount} भिडियो पूरा हुन सकेन।`,
  },

  hi: {
    brandName: 'CleanTone AI',
    docTitle: 'CleanTone AI — हर आवाज़ को बनाएं साफ़ और स्वाभाविक',
    stepNavLabel: 'प्रक्रिया के चरण',
    stepsShort: ['१ चुनें', '२ साफ़ करें', '३ सेव'],
    stepOfTotal: (step, total) => `चरण ${step} / ${total}`,
    footerText: 'CleanTone AI · साफ़ और स्वाभाविक आवाज़ · डिवाइस पर चलने वाला न्यूरल मॉडल, पूरी गोपनीयता',

    heroEyebrow: 'CleanTone AI · लोकल न्यूरल ऑडियो',
    heroTitle: 'हर आवाज़ को बनाएं साफ़ और स्वाभाविक',
    heroSubtitle:
      'अपने फ़ोन से वीडियो चुनें। इनबिल्ट न्यूरल वॉइस मॉडल हवा, एसी, करंट और आसपास के शोर को हटाकर इंसान की आवाज़ को साफ़ और प्राकृतिक बनाता है।',
    feature1Title: 'AI शोर हटाना',
    feature1Desc: 'डिवाइस पर चलने वाला RNNoise मॉडल हवा, पंखे और सड़क के शोर को तुरंत कम करता है।',
    feature2Title: 'साफ़ और नेचुरल आवाज़',
    feature2Desc: 'आवाज़ का असली टोन सुरक्षित रखता है और रोबोटिक आवाज़ नहीं बनने देता।',
    feature3Title: 'एक टैप में MP4 सेव',
    feature3Desc: 'मूल वीडियो क्वालिटी और परफेक्ट ऑडियो-वीडियो सिंक के साथ एक्सपोर्ट करता है।',
    uploadTitle: 'लोकल AI से शोर हटाने के लिए वीडियो चुनें',
    uploadSubtitle: 'फ़ोन गैलरी या फ़ाइलों से चुनें — MP4, MOV, WebM आदि समर्थित हैं',
    chooseVideoCta: 'वीडियो चुनें और शोर हटाएं',
    localBadgeText: 'सीधे आपके डिवाइस पर प्रोसेस',
    maxSizeLabel: (mb) => `अधिकतम ${mb} MB`,
    maxDurationLabel: 'अधिकतम 10 मिनट',
    durationLabel: 'अवधि',
    sizeLabel: 'आकार',
    reselectVideo: 'बदलें',
    enterDenoiseCta: 'AI नॉइज़ रिमूवल पर जाएं',
    cancelBtn: 'रद्द करें',

    backReselect: 'वापस जाकर दूसरा वीडियो चुनें',
    processTitle: 'AI वॉइस क्लैरिटी और नॉइज़ रिमूवल',
    processDesc:
      'कोई जटिल सेटिंग नहीं। नीचे बटन दबाएं और सिस्टम अपने आप ऑडियो निकालकर शोर हटाएगा और वीडियो तैयार करेगा।',
    modeLocalBtn: 'लोकल मॉडल · बिना अपलोड',
    modeServerBtn: 'सर्वर मोड · बड़े वीडियो',
    modeLocalNote: 'ब्राउज़र में सीधे RNNoise न्यूरल नेटवर्क चलता है—आपका वीडियो कहीं अपलोड नहीं होता।',
    modeServerNote: 'निजी अस्थायी स्पेस में प्रोसेस होकर काम पूरा होते ही तुरंत हटा दिया जाता है।',
    elapsedLabel: (sec) => `बीता समय ${sec} सेकंड`,
    keepPageOpen: 'कृपया यह पेज खुला रखें',
    processErrorTitle: 'प्रोसेसिंग पूरी नहीं हुई',
    processErrorFallback: 'कुछ गड़बड़ हुई। कृपया दोबारा कोशिश करें या सर्वर मोड चुनें।',
    pipelineSteps: [
      'वीडियो से मूल ऑडियो ट्रैक निकालना',
      'हवा और कम-फ़्रीक्वेंसी का शोर फ़िल्टर करना',
      'न्यूरल मॉडल से शोर हटाकर आवाज़ निखारना',
      'साफ़ आवाज़ को मूल वीडियो के साथ सिंक कर जोड़ना',
    ],
    startDenoiseCta: 'AI नॉइज़ रिमूवल शुरू करें',
    retryDenoiseCta: 'दोबारा कोशिश करें',
    processingBtn: 'AI से आवाज़ साफ़ हो रही है...',
    currentEnginePrefix: 'इंजन: ',
    localEngineName: 'RNNoise लोकल न्यूरल मॉडल',
    serverEngineName: 'FFmpeg एडाप्टिव ऑडियो इंजन',
    externalEngineName: 'DeepFilterNet न्यूरल मॉडल',

    stageReadyLocal: 'तैयार है — शुरू करने के लिए बटन दबाएं',
    stageLoadingModel: 'लोकल RNNoise न्यूरल मॉडल लोड हो रहा है',
    stageLoadingWasm: 'डिवाइस का मीडिया इंजन तैयार हो रहा है (~30 MB पहली बार)',
    stageReadingVideo: 'वीडियो पढ़कर 48kHz ऑडियो निकाला जा रहा है',
    stageExtractingAudio: 'वीडियो से मूल ऑडियो निकाला जा रहा है',
    stageFilteringLowEnd: 'हवा और बेस शोर फ़िल्टर किया जा रहा है',
    stageRunningRnnoise: 'लोकल RNNoise मॉडल से शोर हटाकर आवाज़ साफ़ की जा रही है',
    stageDenoisingFrames: 'RNNoise से ऑडियो फ्रेम साफ़ किए जा रहे हैं',
    stageMuxingAudio: 'साफ़ आवाज़ को वीडियो में वापस जोड़ा जा रहा है',
    stageMuxingMp4: 'सिंक किया हुआ HD MP4 वीडियो तैयार हो रहा है',
    stageDoneLocal: 'लोकल न्यूरल प्रोसेसिंग पूरी हुई',
    stageFailedLocal: 'लोकल प्रोसेसिंग पूरी नहीं हो सकी',
    stageUploadingServer: (pct) => `सर्वर पर सुरक्षित अपलोड हो रहा है (${pct}%)`,

    resultDoneBanner: 'AI शोर हटाने का काम पूरा हुआ',
    resultTitle: 'आवाज़ अब साफ़ और स्पष्ट है',
    resultDesc: 'सेव करने से पहले "साफ़ की गई आवाज़" और "मूल वीडियो" के बीच स्विच करके फ़र्क सुनें।',
    tabDenoised: 'साफ़ की गई आवाज़',
    tabOriginal: 'मूल वीडियो',
    playCompare: 'तुलना चलाएं',
    pausePlayback: 'रोकें',
    nowPlayingLabel: 'अभी चल रहा है: ',
    modeLabelDenoised: 'AI द्वारा साफ़',
    modeLabelOriginal: 'मूल आवाज़',
    specFormat: 'आउटपुट फ़ॉर्मैट',
    specVideoSync: 'वीडियो और सिंक',
    specVideoCopied: 'मूल वीडियो स्ट्रीम · परफेक्ट सिंक',
    specVideoReencoded: 'HD री-एनकोडेड · परफेक्ट सिंक',
    specOutputSize: 'फ़ाइल का आकार',
    specDuration: 'कुल समय',
    secondsUnit: 'सेकंड',
    saveVideoBtn: 'वीडियो सेव करें',
    savingVideoBtn: 'MP4 एक्सपोर्ट हो रहा है...',
    reprocessBtn: 'दूसरा वीडियो साफ़ करें',
    saveSuccessLocal: 'वीडियो एक्सपोर्ट हो गया! iPhone Safari पर Downloads या Files ऐप से Photos में सेव करें।',
    saveSuccessFallback: 'MP4 डाउनलोड शुरू हो गया है।',
    engineFooterPrefix: 'इंजन: ',
    downloadSuffix: 'cleaned',

    errEmptyFile: 'चुनी गई फ़ाइल खाली है। कृपया सही वीडियो चुनें।',
    errFileTooLarge: (mb) => `वीडियो ${mb} MB सीमा से बड़ा है। कृपया छोटा करें।`,
    errInvalidFormat: 'कृपया MP4, MOV, WebM जैसा मान्य वीडियो चुनें।',
    errDurationTooLong: 'वीडियो 10 मिनट से अधिक लंबा नहीं होना चाहिए।',
    errNoAudioTrack: 'इस वीडियो में कोई ऑडियो ट्रैक नहीं मिला।',
    errNoValidAudio: 'वीडियो में मान्य ऑडियो डेटा नहीं मिला।',
    errLocalExtractFailed: 'डिवाइस पर ऑडियो नहीं निकल सका। सर्वर मोड आज़माएं।',
    errLocalMuxFailed: 'MP4 तैयार नहीं हो सका। दोबारा या सर्वर मोड से कोशिश करें।',
    errLocalEmptyOutput: 'तैयार वीडियो फ़ाइल खाली थी। कृपया दोबारा कोशिश करें।',
    errLocalGeneric: 'डिवाइस मेमोरी या कोडेक सीमा आई है। सर्वर मोड आज़माएं।',
    errServerParse: 'सर्वर का जवाब पढ़ा नहीं जा सका।',
    errServerUpload: 'अपलोड विफल रहा। वीडियो फ़ॉर्मैट जांचें।',
    errNetwork: 'नेटवर्क त्रुटि। कृपया कनेक्शन जांच कर दोबारा कोशिश करें।',
    errServerStart: 'सर्वर प्रोसेसिंग शुरू नहीं हो सकी।',

    chooseFolderCta: 'फ़ोल्डर चुनें',
    addMoreVideosCta: 'और वीडियो जोड़ें',
    clearAllBtn: 'सभी हटाएं',
    batchSelectedSummary: (count, sizeText) => `${count} वीडियो चुने गए · कुल ${sizeText}`,
    batchSkippedNotice: (count) => `${count} अमान्य या सीमा से बड़ी फ़ाइलें छोड़ दी गईं।`,
    startBatchCta: (count) => `बैच AI प्रोसेसिंग (${count} वीडियो)`,
    removeItemLabel: 'वीडियो हटाएं',
    presetLabel: 'नॉइज़ रिमूवल प्रीसेट',
    presetStandardTitle: 'सामान्य आवाज़ सफ़ाई',
    presetStandardDesc: 'हवा, पंखे और आसपास के शोर को हटाने के लिए',
    presetAiVideoTitle: 'AI वीडियो सफ़ाई (Flow Lite)',
    presetAiVideoDesc: 'AI वीडियो के हाई-फ़्रीक्वेंसी हिस्स, मेटैलिक बज़ और बैकग्राउंड स्टैटिक को हटाता है',
    batchProgressTitle: (done, total) => `कतार प्रगति: ${done} / ${total}`,
    stopQueueBtn: 'कतार रोकें',
    itemStatusPending: 'प्रतीक्षा में',
    itemStatusProcessing: (pct) => `प्रोसेसिंग ${pct}%`,
    itemStatusDone: 'पूर्ण',
    itemStatusFailed: 'विफल',
    batchResultTitle: (done, total) => `${done} / ${total} वीडियो तैयार`,
    batchResultDesc: 'दाईं ओर किसी भी वीडियो पर क्लिक करके तुलना सुनें या सभी MP4 एक साथ डाउनलोड करें।',
    downloadAllBtn: (count) => `सभी डाउनलोड करें (${count} MP4)`,
    downloadingAllBtn: (current, total) => `डाउनलोड हो रहा है ${current}/${total}...`,
    retryFailedBtn: 'विफल वीडियो पुनः प्रयास करें',
    batchItemDownload: 'सेव',
    batchItemPreview: 'तुलना',
    batchSaveSuccess: (count) => `${count} साफ़ किए गए MP4 वीडियो डाउनलोड होने शुरू हो गए हैं।`,
    batchPartialFailedNotice: (failedCount) => `${failedCount} वीडियो पूरे नहीं हो सके।`,
  },
};

export function detectDefaultLanguage(): LangCode {
  try {
    const saved = window.localStorage.getItem('voxpure_lang') as LangCode | null;
    if (saved && saved in TRANSLATIONS) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }

  const nav = (navigator.language || '').toLowerCase();
  if (nav.startsWith('zh')) return 'zh';
  if (nav.startsWith('vi')) return 'vi';
  if (nav.startsWith('fil') || nav.startsWith('tl')) return 'fil';
  if (nav.startsWith('my')) return 'my';
  if (nav.startsWith('ne')) return 'ne';
  if (nav.startsWith('hi')) return 'hi';
  if (nav.startsWith('en')) return 'en';
  return 'zh';
}
