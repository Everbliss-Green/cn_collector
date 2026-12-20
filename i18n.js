// UI strings for the C/N0 collector and its guide: English and Traditional
// Chinese (Taiwan). Keys used in HTML via data-i18n (text) or data-i18n-html
// (trusted markup), and in JS via t(key, vars). {name} placeholders are
// filled from vars.

const STRINGS = {
  en: {
    "lang.switch": "繁體中文",
    "title": "RFTag GNSS C/N0 Collector",
    "subtitle": "Logs per-satellite C/N0 from each tag until its first GNSS fix, with live graphs. Same CSV format as collect_cn0.py.",
    "guide.link": "How to use this page",
    "nosupport": "This browser can't talk to USB serial devices. Open this page in <b>Chrome</b> or <b>Edge</b> on a computer (not a phone or tablet).",

    "s1.title": "1 · Tags",
    "s1.add": "Add RFTag…",
    "s1.startAll": "Start all",
    "s1.stopAll": "Stop all",
    "s1.hint": "Each tag shows up as 3 ports. Pick the <b>lowest number</b>: that's the command port. The page tells you if you picked another one. Close PuTTY and the Python script first.",
    "s2.title": "2 · Save folder",
    "s2.pick": "Choose folder…",
    "s2.none": "Not chosen: files are offered as downloads",
    "s2.saving": "Saving to: {name}/",
    "s2.hint": "Pick <span class=\"mono\">cn0_data</span>. CSVs are saved there live, and <span class=\"mono\">runs_summary.csv</span> gets one new row per run.",
    "s3.title": "3 · Firmware for auto-update",
    "s3.pick": "Choose .bin…",
    "s3.loading": "loading…",
    "s3.hint": "Tags not running the collection firmware (version <span class=\"mono\">2.2.2-collect+N</span>) get this image first (about 3–4 minutes), then reboot and continue.",
    "s3.none": "none: choose the .bin",
    "s3.failed": "{err}: choose the .bin",
    "s3.notSigned": "{name}: not a signed MCUboot image",
    "s3.noLabel": "no label",
    "s3.wrongLabel": "⚠ not a -{label} build",
    "s3.dlFailed": "firmware download failed ({status})",
    "s3.corrupt": "firmware download is corrupt (SHA-256 mismatch), reload the page",
    "s4.title": "4 · Options",
    "s4.cold": "GNSS cold start",
    "s4.coldAlways": "Always (fair comparison)",
    "s4.coldIfFix": "Only if tag has a fix",
    "s4.coldNever": "Never",
    "s4.after": "Keep collecting after fix",
    "s4.timeout": "Give up without fix after",
    "s4.older": "Update even if command exists but older",
    "unit.s": "s",
    "unit.min": "min",

    "tags.empty": "No tags yet. Plug one in and click <b>Add RFTag…</b>",
    "runs.title": "Runs this session",
    "runs.download": "Download runs_summary.csv",
    "runs.tag": "Tag", "runs.result": "Result", "runs.ttff": "Time to fix (s)", "runs.max": "Max with signal",
    "runs.mean": "Mean C/N0 (last 10 s)", "runs.readings": "Readings", "runs.fw": "Firmware", "runs.csv": "CSV",
    "runs.notSaved": "{name} (not saved: download it)",
    "result.fix": "fix", "result.timeout": "timeout", "result.stopped": "stopped", "result.error": "error", "result.disconnected": "disconnected",

    "card.fw": "firmware",
    "card.start": "Start", "card.stop": "Stop", "card.dl": "Download CSV",
    "card.updport": "Select update port…", "card.remove": "Remove",
    "stat.elapsed": "Elapsed", "stat.ttff": "Time to fix", "stat.trk": "With signal / in view",
    "stat.mean": "Mean C/N0", "stat.max": "Best C/N0",
    "chart.sats": "Satellites over time", "chart.cn0": "C/N0 over time (dB-Hz)", "chart.now": "C/N0 per satellite now (dB-Hz)",
    "chart.withSignal": "With signal", "chart.inView": "In view", "chart.mean": "Mean", "chart.best": "Best",
    "chart.stub": "Gray stub = in view, not tracked",
    "chart.fix": "Fix", "chart.noData": "no data", "chart.noSats": "No satellites in view yet",
    "chart.notTracked": "not tracked", "chart.elev": "Elevation {e}° · azimuth {a}°",
    "card.log": "Console log",

    "state.ready": "Ready", "state.checking": "Checking firmware", "state.updating": "Updating firmware",
    "state.rebooting": "Rebooting", "state.cold": "Cold start", "state.collecting": "Collecting · no fix",
    "state.fix": "Fix", "state.timeout": "No fix (timed out)", "state.stopped": "Stopped", "state.error": "Error",
    "state.reconnecting": "Reconnecting", "state.waiting": "Needs update port",
    "state.left": "~{s}s left",

    "msg.stopping": "Stopping after the current reading…",
    "msg.pickUpdPort": "Click “Select update port…” and pick this tag's port with the HIGHEST number (the firmware-update port).",
    "msg.portInUse": "That port is in use (it's a command port). Pick the highest-numbered one.",
    "msg.cantOpen": "Can't open that port: {err}",
    "msg.notUpdPort": "That isn't the update port. Try the highest-numbered port of this tag.",
    "msg.uploading": "Uploading {ver}. Keep the tag plugged in.",
    "msg.uploaded": "Upload done and confirmed. Rebooting the tag; this takes about a minute.",
    "msg.stopped": "Stopped.",
    "msg.updNeeded": "Update needed: {why}.",
    "msg.updated": "Updated to {fw}.",
    "msg.cold": "Cold start: wiping the GNSS satellite data so the capture starts from zero.",
    "msg.alreadyFix": "Tag already has a fix and cold start is off, so it will stop right away.",
    "msg.collecting": "Collecting. The compass LED stays yellow until the capture ends (test mode).",
    "msg.noFix": "No fix after {min} min.",
    "msg.lostUsb": "Lost USB. Waiting for the tag to come back…",
    "msg.reconnected": "Reconnected, collecting again.",
    "msg.fixMore": "Fix! Collecting {s} s more.",
    "msg.fix": "Fix! The compass LED turns white once test mode ends.",
    "msg.saveFailed": "Could not save to the folder: {err}. Use Download CSV.",
    "why.noCmd": "firmware lacks rftag gnss sats / restart",
    "why.label": "{fw} is not a -{label} build",
    "why.older": "firmware older than {ver}",

    "err.noImage": "no firmware image loaded (choose the .bin in step 3)",
    "err.wrongImage": "Update needed ({why}), but the firmware in step 3 is labelled “{got}”, not “{want}”.",
    "err.noSlot1": "uploaded image not found in slot 1",
    "err.notBack": "the tag did not come back after the update",
    "err.notConnected": "tag not connected",
    "err.updFailed": "update didn't take: running {fw}",
    "err.coldFailed": "cold start failed: {out}",
    "err.stillFix": "still had a fix 30 s after the cold start",
    "err.gone": "the tag did not come back",
    "err.usb": "USB connection lost",
    "err.uploadRc": "upload refused (rc={rc})",
    "err.noAnswer": "no answer from update port",
    "err.noResponse": "no response",

    "alert.portOpen": "That port is already open on this page.",
    "alert.wrongPort": "That port {what}. Click “Add RFTag…” again and pick another of the tag's 3 ports (usually the lowest number).",
    "alert.what.prompt": "doesn't show the command prompt",
    "alert.what.update": "is the tag's firmware-update port",
    "alert.what.open": "can't be opened ({err}). Close PuTTY, the Python script or anything else using it",
    "alert.noMac": "Connected, but couldn't read the tag's MAC address.",
    "alert.noFolder": "This browser can't save into a folder. Use the Download buttons instead.",

    "guide.title": "How to use the RFTag C/N0 Collector",
    "guide.back": "← Back to the collector",
  },

  zh: {
    "lang.switch": "English",
    "title": "RFTag GNSS 載噪比 (C/N0) 記錄工具",
    "subtitle": "記錄每個裝置每顆衛星的 C/N0，直到第一次 GNSS 定位，並即時顯示圖表。CSV 格式與 collect_cn0.py 相同。",
    "guide.link": "使用說明",
    "nosupport": "此瀏覽器無法連接 USB 序列裝置。請在電腦（非手機或平板）上用 <b>Chrome</b> 或 <b>Edge</b> 開啟此頁面。",

    "s1.title": "1 · 裝置",
    "s1.add": "新增 RFTag…",
    "s1.startAll": "全部開始",
    "s1.stopAll": "全部停止",
    "s1.hint": "每個裝置會出現 3 個序列埠。請選<b>號碼最小</b>的那個，那是指令埠。選錯時頁面會提示你。請先關閉 PuTTY 和 Python 腳本。",
    "s2.title": "2 · 儲存資料夾",
    "s2.pick": "選擇資料夾…",
    "s2.none": "尚未選擇：檔案會改用下載方式提供",
    "s2.saving": "儲存到：{name}/",
    "s2.hint": "請選 <span class=\"mono\">cn0_data</span>。CSV 會即時存到這裡，每次記錄會在 <span class=\"mono\">runs_summary.csv</span> 新增一列。",
    "s3.title": "3 · 自動更新用的韌體",
    "s3.pick": "選擇 .bin…",
    "s3.loading": "載入中…",
    "s3.hint": "沒有執行記錄用韌體（版本 <span class=\"mono\">2.2.2-collect+N</span>）的裝置會先更新此韌體（約 3–4 分鐘），重新開機後繼續。",
    "s3.none": "無：請選擇 .bin",
    "s3.failed": "{err}：請選擇 .bin",
    "s3.notSigned": "{name}：不是已簽章的 MCUboot 韌體",
    "s3.noLabel": "無標籤",
    "s3.wrongLabel": "⚠ 不是 -{label} 版本",
    "s3.dlFailed": "韌體下載失敗（{status}）",
    "s3.corrupt": "下載的韌體已損毀（SHA-256 不符），請重新整理頁面",
    "s4.title": "4 · 選項",
    "s4.cold": "GNSS 冷啟動",
    "s4.coldAlways": "每次（公平比較）",
    "s4.coldIfFix": "僅在裝置已定位時",
    "s4.coldNever": "不要",
    "s4.after": "定位後繼續記錄",
    "s4.timeout": "未定位時放棄於",
    "s4.older": "指令已存在但版本較舊時也更新",
    "unit.s": "秒",
    "unit.min": "分鐘",

    "tags.empty": "還沒有裝置。插上一個裝置並按 <b>新增 RFTag…</b>",
    "runs.title": "本次記錄",
    "runs.download": "下載 runs_summary.csv",
    "runs.tag": "裝置", "runs.result": "結果", "runs.ttff": "定位時間（秒）", "runs.max": "最多有訊號衛星",
    "runs.mean": "平均 C/N0（最後 10 秒）", "runs.readings": "讀數", "runs.fw": "韌體", "runs.csv": "CSV",
    "runs.notSaved": "{name}（未儲存：請下載）",
    "result.fix": "已定位", "result.timeout": "逾時", "result.stopped": "已停止", "result.error": "錯誤", "result.disconnected": "已斷線",

    "card.fw": "韌體",
    "card.start": "開始", "card.stop": "停止", "card.dl": "下載 CSV",
    "card.updport": "選擇更新埠…", "card.remove": "移除",
    "stat.elapsed": "經過時間", "stat.ttff": "定位時間", "stat.trk": "有訊號 / 可見",
    "stat.mean": "平均 C/N0", "stat.max": "最佳 C/N0",
    "chart.sats": "衛星數量變化", "chart.cn0": "C/N0 變化（dB-Hz）", "chart.now": "目前每顆衛星的 C/N0（dB-Hz）",
    "chart.withSignal": "有訊號", "chart.inView": "可見", "chart.mean": "平均", "chart.best": "最佳",
    "chart.stub": "灰色短條 = 可見但未追蹤",
    "chart.fix": "定位", "chart.noData": "無資料", "chart.noSats": "尚未看到衛星",
    "chart.notTracked": "未追蹤", "chart.elev": "仰角 {e}° · 方位角 {a}°",
    "card.log": "主控台紀錄",

    "state.ready": "就緒", "state.checking": "檢查韌體", "state.updating": "更新韌體中",
    "state.rebooting": "重新開機中", "state.cold": "冷啟動", "state.collecting": "記錄中 · 未定位",
    "state.fix": "已定位", "state.timeout": "未定位（逾時）", "state.stopped": "已停止", "state.error": "錯誤",
    "state.reconnecting": "重新連線中", "state.waiting": "需要選擇更新埠",
    "state.left": "約剩 {s} 秒",

    "msg.stopping": "讀完目前這筆後停止…",
    "msg.pickUpdPort": "請按「選擇更新埠…」，選這個裝置號碼最大的序列埠（韌體更新埠）。",
    "msg.portInUse": "這個序列埠正在使用中（它是指令埠）。請選號碼最大的那個。",
    "msg.cantOpen": "無法開啟這個序列埠：{err}",
    "msg.notUpdPort": "這不是更新埠。請試這個裝置號碼最大的序列埠。",
    "msg.uploading": "正在上傳 {ver}。請保持裝置連接。",
    "msg.uploaded": "上傳完成並已確認。裝置重新開機中，約需一分鐘。",
    "msg.stopped": "已停止。",
    "msg.updNeeded": "需要更新：{why}。",
    "msg.updated": "已更新為 {fw}。",
    "msg.cold": "冷啟動：清除 GNSS 衛星資料，讓記錄從零開始。",
    "msg.alreadyFix": "裝置已經定位且冷啟動已關閉，所以會立刻結束。",
    "msg.collecting": "記錄中。記錄結束前指北 LED 會維持黃色（測試模式）。",
    "msg.noFix": "{min} 分鐘後仍未定位。",
    "msg.lostUsb": "USB 斷線。等待裝置重新連接…",
    "msg.reconnected": "已重新連線，繼續記錄。",
    "msg.fixMore": "已定位！再記錄 {s} 秒。",
    "msg.fix": "已定位！測試模式結束後指北 LED 會變白色。",
    "msg.saveFailed": "無法存到資料夾：{err}。請用「下載 CSV」。",
    "why.noCmd": "韌體沒有 rftag gnss sats / restart 指令",
    "why.label": "{fw} 不是 -{label} 版本",
    "why.older": "韌體比 {ver} 舊",

    "err.noImage": "沒有載入韌體（請在步驟 3 選擇 .bin）",
    "err.wrongImage": "需要更新（{why}），但步驟 3 的韌體標籤是「{got}」，不是「{want}」。",
    "err.noSlot1": "在 slot 1 找不到上傳的韌體",
    "err.notBack": "更新後裝置沒有重新出現",
    "err.notConnected": "裝置未連接",
    "err.updFailed": "更新沒有成功：目前執行 {fw}",
    "err.coldFailed": "冷啟動失敗：{out}",
    "err.stillFix": "冷啟動 30 秒後仍然定位",
    "err.gone": "裝置沒有重新出現",
    "err.usb": "USB 連線中斷",
    "err.uploadRc": "上傳被拒（rc={rc}）",
    "err.noAnswer": "更新埠沒有回應",
    "err.noResponse": "沒有回應",

    "alert.portOpen": "這個序列埠已在此頁面開啟。",
    "alert.wrongPort": "這個序列埠{what}。請再按「新增 RFTag…」並選這個裝置的另一個序列埠（通常是號碼最小的）。",
    "alert.what.prompt": "沒有出現指令提示字元",
    "alert.what.update": "是裝置的韌體更新埠",
    "alert.what.open": "無法開啟（{err}）。請關閉 PuTTY、Python 腳本或其他正在使用它的程式",
    "alert.noMac": "已連線，但無法讀取裝置的 MAC 位址。",
    "alert.noFolder": "此瀏覽器無法存到資料夾。請改用下載按鈕。",

    "guide.title": "RFTag C/N0 記錄工具使用說明",
    "guide.back": "← 回到記錄工具",
  },
};

export const _STRINGS = STRINGS; // for tests
const KEY = "rftag_cn0_lang";
// ?lang=zh / ?lang=en in the URL wins (handy for links sent to testers),
// then the last choice, then the browser language.
const urlLang = new URLSearchParams(globalThis.location?.search || "").get("lang");
let lang = (urlLang === "zh" || urlLang === "en") ? urlLang
  : localStorage.getItem(KEY) || ((navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en");
if (urlLang === "zh" || urlLang === "en") localStorage.setItem(KEY, urlLang);
const listeners = new Set();

export const getLang = () => lang;

export function t(key, vars = {}) {
  const s = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

/** Fill every [data-i18n] / [data-i18n-html] element under root. */
export function applyI18n(root = document) {
  document.documentElement.lang = lang === "zh" ? "zh-Hant-TW" : "en";
  for (const el of root.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll("[data-i18n-html]")) el.innerHTML = t(el.dataset.i18nHtml);
  for (const el of root.querySelectorAll("[data-lang]")) el.hidden = el.dataset.lang !== lang;
}

export function setLang(l) {
  lang = l;
  localStorage.setItem(KEY, l);
  applyI18n();
  for (const f of listeners) f(l);
}

export const onLangChange = (f) => listeners.add(f);
export const toggleLang = () => setLang(lang === "zh" ? "en" : "zh");
