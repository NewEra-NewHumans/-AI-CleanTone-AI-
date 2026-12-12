# Security Summary

**Reviewed Files**: 23  
**Issues Resolved**: 11  

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Public Diagnostic Screenshots | `public/assets/aistudio/` | - | User-uploaded diagnostic screenshots were copied into `dist/` and Capacitor Android/iOS asset bundles. | High | Fixed | Removed `public/assets/aistudio/` and re-synced Android/iOS assets (`npm run mobile:sync`). |
| Outbound Request Redirect & Response Validation | `server.ts` | 67-96, 333-387 | `AI_DENOISE_SERVICE_URL` allowed cloud metadata hostnames and `fetch()` followed HTTP redirects without bounding response size or validating WAV headers. | Medium | Fixed | Blocked cloud metadata hosts (`169.254.169.254`, `metadata.google.internal`, `169.254.*`, `fe80:*`), disabled HTTP redirects (`redirect: 'error'`), enforced a 200 MB cap, and verified `RIFF`/`WAVE` headers. |
| Missing Security Headers & Tech Banner | `server.ts` | 614-621 | Express exposed `X-Powered-By` and served API/media responses without `X-Content-Type-Options: nosniff` or `Referrer-Policy`. | Medium | Fixed | Disabled `x-powered-by`, added `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer`, and capped JSON body parsing at `16kb`. |
| Unbounded Jobs & FFmpeg Hang / DoS | `server.ts` | 29-34, 241-331, 691-715, 796-800 | No limits existed on concurrent FFmpeg pipelines, active jobs in memory/disk, or FFmpeg execution duration. | Medium | Fixed | Added `MAX_ACTIVE_JOBS = 30` with auto-eviction, `MAX_CONCURRENT_PIPELINES = 4`, 5-minute/30-second FFmpeg timeouts, and strict temp file cleanup on write errors. |
| Shared Host Temp Dir Permissions | `server.ts` | 48-55, 706 | Temporary job directories under `os.tmpdir()` used default umask permissions and `/original` relied on guessed file MIME types. | Low | Fixed | Restricted `JOBS_ROOT`, `INCOMING_DIR`, and per-job folders to `0o700`, explicitly mapped safe video `Content-Type` headers, and added JSON `404` for unknown `/api/*` routes. |
| Unbounded Upload & Missing Auth Hook | `backend_fastapi/main.py` | 15-94 | `await audio.read()` buffered arbitrarily large uploads into memory without WAV header checks, model caching, or optional shared-token verification. | High | Fixed | Replaced with chunked streaming capped at 200 MB, verified `RIFF`/`WAVE` headers, cached model initialization safely, masked raw tracebacks, and added optional `INTERNAL_AUTH_TOKEN` verification. |
| Android Backup Data Exposure | `android/app/src/main/AndroidManifest.xml` | 5 | `android:allowBackup="true"` permitted ADB/cloud extraction of app-private WebView cache and local storage. | Medium | Fixed | Set `android:allowBackup="false"`. |
| Overbroad CI Token Permissions | `.github/workflows/deploy.yml` | 10-55 | Workflow granted `contents: write`, `pages: write`, and `id-token: write` globally across all jobs. | Medium | Fixed | Scoped `permissions` per job (`deploy-pages` limited to `contents: read`, `pages: write`, `id-token: write`; `build-android-apk` limited to `contents: write`). |
| CI Shell Context Interpolation | `.github/workflows/deploy.yml` | 104-119 | Release step interpolated `${{ github.ref }}` and `${{ github.ref_name }}` directly inside bash `run:` script. | Medium | Fixed | Moved GitHub context expressions into `env:` variables and referenced double-quoted shell variables. |
| Client Download URL & Filename Sanitization | `src/components/ResultPage.tsx` | 80-97 | Client export constructed `<a download>` filename directly from original file name without stripping leading dots or unexpected path characters. | Low | Fixed | Restricted download URLs to `blob:` or `/api/jobs/` prefixes and sanitized exported filenames. |
| Local Dev SW Artifact Tracking | `.gitignore` | 4 | Generated `dev-dist/` directory from Vite PWA dev mode was not listed in `.gitignore`. | Low | Fixed | Added `dev-dist/` to `.gitignore`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Subprocess Execution | `server.ts` | Uses `execFile` and `spawn(..., { shell: false })` with static binary names (`ffprobe`, `ffmpeg`) and fixed argument arrays. |
| Path Confinement | `server.ts` | Validates `jobId` against strict UUID format and enforces `resolved.startsWith(JOBS_ROOT + path.sep)` before accessing or deleting job folders. |
| Job Access Control | `server.ts` | Generates 192-bit random hex `accessToken` per job and verifies caller tokens with `crypto.timingSafeEqual`. |
| Client Rendering | `src/` | Uses React JSX text bindings throughout without `dangerouslySetInnerHTML`, `innerHTML`, or dynamic script evaluation. |
| Secrets Hygiene | `.env.example`, `.gitignore` | No hardcoded credentials or `.env` files exist in the repository; `.env*` is ignored by Git. |
| Capacitor Mobile Core | `package.json`, `bun.lock` | `@capacitor/core`, `@capacitor/android`, and `@capacitor/ios` are pinned to `7.6.11`, which includes the WebView proxy path validation fix (`>= 7.6.9`). |

---

## PoC Verification

### 1. External AI Service Redirect & Cloud Metadata Protection
#### Summary
| Field | Value |
|---|---|
| Issue Type | Outbound Request Validation & Redirect Restriction |
| Impact | Medium |
| Affected File | `server.ts:67-96, 333-387` |
| Test Scenario | Configuring `AI_DENOISE_SERVICE_URL=http://169.254.169.254/latest/meta-data/` or having an upstream return a `302` redirect or non-WAV payload |

#### How It Was Fixed
`isValidExternalServiceUrl` rejects link-local and cloud metadata hostnames as well as embedded URL credentials, and `denoiseWithExternalService` disables HTTP redirects (`redirect: 'error'`), caps response bodies at 200 MB, and validates `RIFF`/`WAVE` magic bytes before writing to disk.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `process.env.AI_DENOISE_SERVICE_URL` enters `isValidExternalServiceUrl` at startup (`server.ts:98`). | URL parsed with `new URL()` |
| 2 | `isBlockedMetadataHost(parsed.hostname)` at `server.ts:86` matches `169.254.169.254` / `169.254.*` / `metadata.google.internal`. | Returns `null`, external service disabled |
| 3 | For allowed service URLs, `fetch()` at `server.ts:346` enforces `redirect: 'error'` and checks `isValidWavBuffer(outBuf)` (`server.ts:378`). | Redirects or non-WAV bodies rejected and pipeline falls back safely |

#### Conclusion
**Fix Verified** - Metadata host URLs, HTTP redirects, oversized bodies, and non-WAV payloads cannot reach disk or corrupt audio output.

---

### 2. Job Capacity, Concurrency & FFmpeg Timeout Guards
#### Summary
| Field | Value |
|---|---|
| Issue Type | Resource Exhaustion & Unbounded Subprocess Execution |
| Impact | Medium |
| Affected File | `server.ts:241-331, 691-715, 796-800` |
| Test Scenario | Sending >30 upload requests, >4 concurrent `POST /api/jobs/:jobId/process` calls, or uploading a stalled media stream |

#### How It Was Fixed
Added `evictExpiredOrFinishedJobs()`, `MAX_ACTIVE_JOBS = 30`, `MAX_CONCURRENT_PIPELINES = 4`, and explicit timeouts (`5m` stage / `30s` level probe) that terminate hung child processes.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Upload reaches `/api/videos/upload` (`server.ts:691`) and calls `evictExpiredOrFinishedJobs()`. | Expired or oldest completed/failed jobs are cleaned |
| 2 | If `jobs.size >= 30`, temp upload is unlinked immediately (`server.ts:693`). | Returns HTTP `503` without growing disk usage |
| 3 | Starting processing when `activePipelines >= 4` (`server.ts:796`) returns HTTP `503`; running FFmpeg stages exceeding `5m` trigger `SIGTERM`/`SIGKILL` (`server.ts:251-260`). | **Handled Safely** |

#### Conclusion
**Fix Verified** - Concurrent uploads, simultaneous pipelines, and stalled FFmpeg processes are strictly bounded.

---

### 3. FastAPI Upload Size Limit & WAV Validation
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unbounded Memory Upload & Missing Header Validation |
| Impact | High |
| Affected File | `backend_fastapi/main.py:48-94` |
| Test Scenario | Sending a >200 MB file or non-WAV payload (`<html>...</html>`) to `POST /api/v1/denoise` |

#### How It Was Fixed
Reads upload in 1 MB chunks, aborts immediately with HTTP `413` above 200 MB, verifies `RIFF`/`WAVE` bytes, optionally enforces `INTERNAL_AUTH_TOKEN` via `hmac.compare_digest`, and caches model initialization.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request enters `denoise_audio` (`backend_fastapi/main.py:48`) and calls `_verify_service_token`. | Rejects unauthorized requests with HTTP `401` if token configured |
| 2 | Chunk loop reads 1 MB at a time (`backend_fastapi/main.py:62-70`); `total_bytes > 200 MB` raises HTTP `413`. | Prevents memory exhaustion before full payload buffering |
| 3 | Header check (`backend_fastapi/main.py:72-77`) verifies `RIFF` and `WAVE`. | Non-WAV input rejected with HTTP `400` |

#### Conclusion
**Fix Verified** - Oversized uploads, invalid payloads, and unauthorized requests (when token is configured) are blocked cleanly.

---

### 4. GitHub Actions Permission Scoping & Release Tag Sanitization
#### Summary
| Field | Value |
|---|---|
| Issue Type | CI/CD Token Over-Privilege & Shell Expression Interpolation |
| Impact | Medium |
| Affected File | `.github/workflows/deploy.yml:10-55, 104-119` |
| Test Scenario | Running `deploy-pages` or triggering `build-android-apk` with a tag name containing shell characters |

#### How It Was Fixed
Top-level `permissions` were set to `{}` and scoped minimally per job; `${{ github.ref }}`, `${{ github.ref_name }}`, and `${{ github.run_number }}` were moved into `env:` variables inside `Publish GitHub Release`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `deploy-pages` runs with `contents: read`, `pages: write`, `id-token: write` only (`.github/workflows/deploy.yml:20-23`). | Pages job cannot write repository contents or releases |
| 2 | `Publish GitHub Release` reads `GITHUB_REF_FULL` and `GITHUB_REF_SHORT` from `env:` (`.github/workflows/deploy.yml:101-109`). | Values are treated strictly as bash variable strings, never parsed as shell syntax |

#### Conclusion
**Fix Verified** - Workflow jobs run with least-privilege tokens and release tagging cannot inject shell commands.
