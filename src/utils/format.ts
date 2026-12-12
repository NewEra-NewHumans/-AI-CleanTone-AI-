export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) {
    return '--:--';
  }
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatSecondsDecimal(ms: number, unit = 's'): string {
  return `${(ms / 1000).toFixed(1)} ${unit}`;
}

export function readVideoFileMetadata(
  file: File
): Promise<{ previewUrl: string; durationSec: number | null; width: number | null; height: number | null }> {
  return new Promise((resolve) => {
    const previewUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    const cleanup = () => {
      video.removeAttribute('src');
      video.load();
    };

    const timer = window.setTimeout(() => {
      cleanup();
      resolve({ previewUrl, durationSec: null, width: null, height: null });
    }, 5000);

    video.onloadedmetadata = () => {
      window.clearTimeout(timer);
      const durationSec =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : null;
      const width = video.videoWidth > 0 ? video.videoWidth : null;
      const height = video.videoHeight > 0 ? video.videoHeight : null;
      cleanup();
      resolve({ previewUrl, durationSec, width, height });
    };

    video.onerror = () => {
      window.clearTimeout(timer);
      cleanup();
      resolve({ previewUrl, durationSec: null, width: null, height: null });
    };

    video.src = previewUrl;
  });
}
