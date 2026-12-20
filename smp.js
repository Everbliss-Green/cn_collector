// Pure helpers for the RFTag C/N0 collector page: no DOM, no Web Serial, so
// they can be tested in Node.
//
//  - CBOR encode/decode (the subset SMP uses)
//  - SMP (mcumgr) packets and the Zephyr serial framing around them
//  - MCUboot image header version
//  - Parsers for the `rftag gnss get` / `rftag gnss sats` shell output
//
// Mirrors tools/gnss_cn0_collector/collect_cn0.py; keep the two in step.

// ---------------------------------------------------------------- CBOR

function cborHead(major, n) {
  const m = major << 5;
  if (n < 24) return [m | n];
  if (n < 0x100) return [m | 24, n];
  if (n < 0x10000) return [m | 25, n >> 8, n & 0xff];
  return [m | 26, (n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
}

export function cborEncode(v) {
  const out = [];
  const enc = (x) => {
    if (x === false) out.push(0xf4);
    else if (x === true) out.push(0xf5);
    else if (x === null || x === undefined) out.push(0xf6);
    else if (typeof x === "number") {
      if (!Number.isInteger(x)) throw new Error("CBOR: floats not supported");
      if (x >= 0) out.push(...cborHead(0, x));
      else out.push(...cborHead(1, -1 - x));
    } else if (x instanceof Uint8Array) {
      out.push(...cborHead(2, x.length));
      for (const b of x) out.push(b);
    } else if (typeof x === "string") {
      const b = new TextEncoder().encode(x);
      out.push(...cborHead(3, b.length));
      for (const c of b) out.push(c);
    } else if (Array.isArray(x)) {
      out.push(...cborHead(4, x.length));
      x.forEach(enc);
    } else if (typeof x === "object") {
      const keys = Object.keys(x).filter((k) => x[k] !== undefined);
      out.push(...cborHead(5, keys.length));
      for (const k of keys) { enc(k); enc(x[k]); }
    } else throw new Error(`CBOR: cannot encode ${typeof x}`);
  };
  enc(v);
  return Uint8Array.from(out);
}

export function cborDecode(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let p = 0;
  const arg = (ai) => {
    if (ai < 24) return ai;
    if (ai === 24) return bytes[p++];
    if (ai === 25) { const v = dv.getUint16(p); p += 2; return v; }
    if (ai === 26) { const v = dv.getUint32(p); p += 4; return v; }
    if (ai === 27) { const v = Number(dv.getBigUint64(p)); p += 8; return v; }
    if (ai === 31) return -1; // indefinite length
    throw new Error(`CBOR: bad additional info ${ai}`);
  };
  const item = () => {
    if (p >= bytes.length) throw new Error("CBOR: truncated");
    const ib = bytes[p++];
    const major = ib >> 5, ai = ib & 0x1f;
    if (major === 7) {
      if (ai === 20) return false;
      if (ai === 21) return true;
      if (ai === 22 || ai === 23) return null;
      if (ai === 25) { p += 2; return NaN; } // half floats: never sent by SMP
      if (ai === 26) { const v = dv.getFloat32(p); p += 4; return v; }
      if (ai === 27) { const v = dv.getFloat64(p); p += 8; return v; }
      if (ai === 31) return BREAK;
      throw new Error(`CBOR: bad simple value ${ai}`);
    }
    const n = arg(ai);
    switch (major) {
      case 0: return n;
      case 1: return -1 - n;
      case 2: case 3: {
        let chunk;
        if (n < 0) { // indefinite: concatenation of definite chunks
          const parts = [];
          for (let c; (c = item()) !== BREAK;) parts.push(c);
          return major === 3 ? parts.join("")
            : Uint8Array.from(parts.flatMap((u) => [...u]));
        }
        chunk = bytes.subarray(p, p + n); p += n;
        return major === 3 ? new TextDecoder().decode(chunk) : Uint8Array.from(chunk);
      }
      case 4: {
        const a = [];
        if (n < 0) { for (let v; (v = item()) !== BREAK;) a.push(v); }
        else for (let i = 0; i < n; i++) a.push(item());
        return a;
      }
      case 5: {
        const o = {};
        if (n < 0) { for (let k; (k = item()) !== BREAK;) o[k] = item(); }
        else for (let i = 0; i < n; i++) { const k = item(); o[k] = item(); }
        return o;
      }
      case 6: return item(); // tag: ignore, return the tagged item
      default: throw new Error(`CBOR: bad major ${major}`);
    }
  };
  const BREAK = Symbol("break");
  return item();
}

// ---------------------------------------------------------------- SMP

export const SMP_OP = { READ: 0, READ_RSP: 1, WRITE: 2, WRITE_RSP: 3 };
export const SMP_GROUP = { OS: 0, IMAGE: 1 };
export const SMP_ID = { OS_ECHO: 0, OS_RESET: 5, IMG_STATE: 0, IMG_UPLOAD: 1 };

/** SMP v1 packet: 8 byte header + CBOR payload. */
export function smpPacket(op, group, id, seq, payload) {
  const body = cborEncode(payload || {});
  const pkt = new Uint8Array(8 + body.length);
  pkt[0] = op; pkt[1] = 0;
  pkt[2] = body.length >> 8; pkt[3] = body.length & 0xff;
  pkt[4] = group >> 8; pkt[5] = group & 0xff;
  pkt[6] = seq & 0xff; pkt[7] = id;
  pkt.set(body, 8);
  return pkt;
}

export function smpParse(pkt) {
  if (pkt.length < 8) throw new Error("SMP: short packet");
  const len = (pkt[2] << 8) | pkt[3];
  return {
    op: pkt[0], group: (pkt[4] << 8) | pkt[5], seq: pkt[6], id: pkt[7],
    payload: len ? cborDecode(pkt.subarray(8, 8 + len)) : {},
  };
}

/** CRC16 ITU-T (XMODEM): poly 0x1021, init 0, no reflection. Matches Zephyr crc16_itu_t(0, ...). */
export function crc16(data) {
  let crc = 0;
  for (const b of data) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc;
}

const b64enc = (u8) => {
  let s = "";
  for (const b of u8) s += String.fromCharCode(b);
  return btoa(s);
};
const b64dec = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));

// Zephyr include/zephyr/mgmt/mcumgr/transport/serial.h
const MAX_FRAME = 127;
// Raw bytes per frame: each frame is base64-decoded on its own, so it must
// hold whole 3-byte groups. Same formula as mcumgr_serial_tx_pkt().
const FRAME_RAW = ((MAX_FRAME - 3) >> 2) * 3; // 93

/**
 * Wrap one SMP packet in Zephyr's serial framing:
 *   [len BE16 (= packet + 2 CRC bytes)] [packet] [CRC16 BE]
 * split into FRAME_RAW chunks, each base64-encoded on one line, the first
 * prefixed 0x06 0x09 and the rest 0x04 0x14.
 */
export function smpFrame(pkt) {
  const crc = crc16(pkt);
  const raw = new Uint8Array(2 + pkt.length + 2);
  raw[0] = (pkt.length + 2) >> 8; raw[1] = (pkt.length + 2) & 0xff;
  raw.set(pkt, 2);
  raw[raw.length - 2] = crc >> 8; raw[raw.length - 1] = crc & 0xff;
  const out = [];
  for (let off = 0; off < raw.length; off += FRAME_RAW) {
    out.push(off === 0 ? 0x06 : 0x04, off === 0 ? 0x09 : 0x14);
    for (const c of b64enc(raw.subarray(off, off + FRAME_RAW))) out.push(c.charCodeAt(0));
    out.push(0x0a);
  }
  return Uint8Array.from(out);
}

/**
 * Incremental decoder for frames coming back from the tag. push() bytes as
 * they arrive; it returns the complete SMP packets (CRC checked and
 * stripped) found so far. Bytes outside frames are ignored.
 */
export class SmpDeframer {
  constructor() { this.line = []; this.buf = null; this.need = 0; }
  push(bytes) {
    const done = [];
    for (const b of bytes) {
      if (b !== 0x0a) { this.line.push(b); continue; }
      const line = this.line; this.line = [];
      if (line.length < 2) continue;
      const start = line[0] === 0x06 && line[1] === 0x09;
      const cont = line[0] === 0x04 && line[1] === 0x14;
      if (!start && !cont) continue;
      let dec;
      try { dec = b64dec(String.fromCharCode(...line.slice(2)).trim()); } catch { this.buf = null; continue; }
      if (start) {
        if (dec.length < 2) continue;
        this.need = (dec[0] << 8) | dec[1];
        this.buf = Array.from(dec.subarray(2));
      } else if (this.buf) {
        this.buf.push(...dec);
      } else continue;
      if (this.buf.length < this.need) continue;
      const data = Uint8Array.from(this.buf); this.buf = null;
      if (data.length !== this.need || crc16(data) !== 0) continue; // corrupt
      done.push(data.subarray(0, data.length - 2));
    }
    return done;
  }
}

// ---------------------------------------------------------------- image

/** [major, minor, patch, tweak] from an MCUboot image header, or null. */
export function imageVersion(u8) {
  if (u8.length < 28) return null;
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  if (dv.getUint32(0, true) !== 0x96f3b83d) return null;
  return [u8[20], u8[21], dv.getUint16(22, true), dv.getUint32(24, true)];
}

/** "2.2.2-rel+142" -> [2,2,2,142] */
export function parseFwVersion(text) {
  const m = /(\d+)\.(\d+)\.(\d+)[^\s+]*(?:\+(\d+))?/.exec(text || "");
  return m ? [+m[1], +m[2], +m[3], +(m[4] || 0)] : null;
}

/** Firmware label required for collection: 2.2.2-collect+N. Keep in step with FW_LABEL in collect_cn0.py. */
export const FW_LABEL = "collect";

/** "2.2.2-collect+144" -> "collect" ("" if none). */
export function fwLabel(text) {
  const m = /\d+\.\d+\.\d+-([A-Za-z0-9]+)/.exec(text || "");
  return m ? m[1] : "";
}

/** Label baked into an image's version string, found by scanning its bytes. */
export function imageLabel(u8) {
  let s = "";
  for (let i = 0; i < u8.length; i++) s += u8[i] >= 0x20 && u8[i] < 0x7f ? String.fromCharCode(u8[i]) : "\n";
  const m = /\d+\.\d+\.\d+-([A-Za-z0-9]+)\+\d+/.exec(s);
  return m ? m[1] : "";
}

/**
 * The image's SHA-256 as MCUboot and `mcumgr image list` report it: the value
 * of the SHA256 TLV (type 0x10) after the image. Returns a hex string or null.
 */
export function imageHash(u8) {
  if (u8.length < 32) return null;
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  if (dv.getUint32(0, true) !== 0x96f3b83d) return null;
  const hdrSize = dv.getUint16(8, true), protSize = dv.getUint16(10, true), imgSize = dv.getUint32(12, true);
  let off = hdrSize + imgSize + protSize; // protected TLVs (if any) come first
  if (off + 4 > u8.length || dv.getUint16(off, true) !== 0x6907) return null;
  const end = off + dv.getUint16(off + 2, true);
  off += 4;
  while (off + 4 <= end && off + 4 <= u8.length) {
    const type = dv.getUint8(off), len = dv.getUint16(off + 2, true);
    if (type === 0x10 && len === 32) return [...u8.subarray(off + 4, off + 36)].map((b) => b.toString(16).padStart(2, "0")).join("");
    off += 4 + len;
  }
  return null;
}

/** Hash as hex, from a CBOR byte string or hex text. */
export const hexOf = (h) => (h instanceof Uint8Array ? [...h].map((b) => b.toString(16).padStart(2, "0")).join("") : String(h || "").toLowerCase());

export const fmtVer = (v) => (v ? `${v[0]}.${v[1]}.${v[2]}+${v[3]}` : "?");

export function cmpVer(a, b) {
  for (let i = 0; i < 4; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

// ---------------------------------------------------------------- shell

export const PROMPT = "uart:~$";
export const stripAnsi = (s) => s.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "");
export const MISSING_CMD_RE = /command not found|wrong parameter|unknown (?:\w+ )?command/i;

export function parseGet(out) {
  out = stripAnsi(out);
  const g = (re) => (re.exec(out) || [])[1] ?? "";
  const ok = out.includes("GNSS Fix Status");
  return {
    ok,
    fix: out.includes("Fix Status: FIX"),
    sats: g(/Satellites:\s*(\d+)/),
    lat: g(/Latitude:\s*(-?[\d.]+)/),
    lon: g(/Longitude:\s*(-?[\d.]+)/),
    error: ok ? "" : (out.trim().split("\n")[0] || "no response"),
  };
}

export function parseSats(out) {
  out = stripAnsi(out);
  const age = /Satellites in view:\s*\d+\s*\(age\s*([\d.]+)\s*s\)/.exec(out);
  const sats = [];
  const re = /^\s*(\d+)\s+([A-Z?]+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(yes|no)\s*$/gm;
  for (let m; (m = re.exec(out));) {
    sats.push({ prn: +m[1], system: m[2], cn0: +m[3], elev: +m[4], azim: +m[5], tracked: m[6] === "yes" });
  }
  return { age: age ? parseFloat(age[1]) : null, sats };
}

// ---------------------------------------------------------------- CSV

export const CSV_FIELDS = ["wall_time", "elapsed_s", "tag", "fw", "epoch", "event", "fix",
  "fix_sats", "lat", "lon", "system", "prn", "cn0", "elevation", "azimuth", "tracked", "gsv_age_s"];

export const SUMMARY_FIELDS = ["tag", "usb_serial", "fw", "start", "end", "duration_s",
  "time_to_fix_s", "result", "epochs", "reconnects", "max_tracked", "mean_cn0_last10",
  "top4_cn0_last10", "csv"];

const csvCell = (v) => {
  const s = v === undefined || v === null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const csvLine = (fields, row) => fields.map((f) => csvCell(row[f])).join(",") + "\n";

/** Local time like Python's datetime.isoformat(timespec="milliseconds"). */
export function isoLocal(d = new Date(), ms = true) {
  const p = (n, w = 2) => String(n).padStart(w, "0");
  const s = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  return ms ? `${s}.${p(d.getMilliseconds(), 3)}` : s;
}

export function stamp(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
