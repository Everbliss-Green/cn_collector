// Web Serial transport and mcumgr (SMP) client for RFTag pages.
// Used by update.html (factory firmware update). index.html still carries
// its own copy of these classes.

import * as S from "./smp.js?v=20261220b";

export const RFTAG = { usbVendorId: 0x1915, usbProductId: 0x520f };
export const isRftag = (p) => {
  const i = p.getInfo();
  return i.usbVendorId === RFTAG.usbVendorId && i.usbProductId === RFTAG.usbProductId;
};
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Ports opened by this page, so two cards never fight over one. */
export const portsInUse = new Set();

/** Raw byte stream on a SerialPort, fanned out to listeners. */
export class PortIO {
  constructor(port) { this.port = port; this.listeners = new Set(); this.closed = false; }
  async open() {
    await this.port.open({ baudRate: 115200, bufferSize: 16384 });
    portsInUse.add(this.port);
    try { await this.port.setSignals({ dataTerminalReady: true }); } catch {}
    this.writer = this.port.writable.getWriter();
    this.reader = this.port.readable.getReader();
    this.loop();
  }
  async loop() {
    try {
      for (;;) {
        const { value, done } = await this.reader.read();
        if (done) break;
        for (const l of this.listeners) l(value);
      }
    } catch {}
    this.closed = true;
    for (const l of this.listeners) l(null);
  }
  write(u8) { return this.writer.write(u8); }
  async close() {
    this.closed = true;
    try { await this.reader.cancel(); } catch {}
    try { this.reader.releaseLock(); } catch {}
    try { this.writer.releaseLock(); } catch {}
    try { await this.port.close(); } catch {}
    portsInUse.delete(this.port);
  }
}

export class SmpTimeout extends Error {}
export class UsbGone extends Error {}

/** mcumgr (SMP) client on the update port. */
export class Smp {
  constructor(io) {
    this.io = io; this.seq = 0; this.def = new S.SmpDeframer(); this.waiters = new Map();
    io.listeners.add((b) => {
      if (b === null) {
        for (const w of this.waiters.values()) w.reject(new UsbGone("USB disconnected"));
        this.waiters.clear();
        return;
      }
      for (const p of this.def.push(b)) {
        let r; try { r = S.smpParse(p); } catch { continue; }
        const w = this.waiters.get(r.seq);
        if (w) { this.waiters.delete(r.seq); w.resolve(r.payload); }
      }
    });
  }
  request(op, group, id, payload, ms = 5000) {
    if (this.io.closed) return Promise.reject(new UsbGone("USB disconnected"));
    const seq = (this.seq = (this.seq + 1) & 0xff);
    return new Promise((resolve, reject) => {
      const tm = setTimeout(() => { this.waiters.delete(seq); reject(new SmpTimeout("no answer")); }, ms);
      this.waiters.set(seq, { resolve: (v) => { clearTimeout(tm); resolve(v); }, reject: (e) => { clearTimeout(tm); reject(e); } });
      this.io.write(S.smpFrame(S.smpPacket(op, group, id, seq, payload))).catch((e) => { clearTimeout(tm); reject(e); });
    });
  }
  echo(ms = 1500) { return this.request(S.SMP_OP.WRITE, S.SMP_GROUP.OS, S.SMP_ID.OS_ECHO, { d: "rftag" }, ms).then((r) => r.r === "rftag"); }
  /** [{slot, version, hash (hex), active, confirmed, pending}] */
  async list() {
    const r = await this.request(S.SMP_OP.READ, S.SMP_GROUP.IMAGE, S.SMP_ID.IMG_STATE, {});
    return (r.images || []).map((i) => ({ ...i, hash: S.hexOf(i.hash) }));
  }
  confirm(hashHex) {
    const hash = new Uint8Array(hashHex.match(/../g).map((h) => parseInt(h, 16)));
    return this.request(S.SMP_OP.WRITE, S.SMP_GROUP.IMAGE, S.SMP_ID.IMG_STATE, { hash, confirm: true }, 10000);
  }
  reset() { return this.request(S.SMP_OP.WRITE, S.SMP_GROUP.OS, S.SMP_ID.OS_RESET, {}, 3000).catch(() => {}); }
  async upload(img, onProgress, isCancelled) {
    const CHUNK = 384; // SMP packet stays under the 512 byte UART MTU
    let off = 0;
    while (off < img.length) {
      if (isCancelled()) throw new Error("stopped");
      const data = img.subarray(off, off + CHUNK);
      const req = { off, data };
      if (off === 0) { req.image = 0; req.len = img.length; }
      let r;
      for (let tries = 0; ; tries++) {
        try {
          // The first chunk may wait for the slot erase.
          r = await this.request(S.SMP_OP.WRITE, S.SMP_GROUP.IMAGE, S.SMP_ID.IMG_UPLOAD, req, off === 0 ? 30000 : 5000);
          break;
        } catch (e) {
          if (tries >= 3 || e instanceof UsbGone) throw e;
        }
      }
      if (r.rc) throw new Error(`upload refused (rc=${r.rc})`);
      off = typeof r.off === "number" ? r.off : off + data.length;
      onProgress(off / img.length);
    }
  }
}

/** Open a port and check it answers mcumgr. Returns {io, smp} or null. */
export async function openSmp(port, tries = 1) {
  if (portsInUse.has(port)) return null;
  const io = new PortIO(port);
  try { await io.open(); } catch (e) { return { error: e }; }
  const smp = new Smp(io);
  for (let i = 0; i < tries; i++) {
    if (await smp.echo().catch(() => false)) return { io, smp };
    await sleep(300);
  }
  await io.close();
  return null;
}
