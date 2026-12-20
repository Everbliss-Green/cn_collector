# RFTag tools (web)

Browser tools for RFTag, served by GitHub Pages: firmware update and the GNSS
C/N0 collector. Chrome or Edge on a computer (Web Serial). English and
Traditional Chinese (繁體中文); `?lang=zh` / `?lang=en` picks a language from a link.

- `index.html`: home page
- `update.html`: firmware update. Choose a firmware from `firmware/catalog.json`,
  one port pick per RFTag, PASS/FAIL, several RFTags at once, a log (CSV).
  `update.html?fw=gnss-test&lang=zh` shows only that firmware (the factory link).
- `collector.html`: GNSS C/N0 collector (live charts, CSV). Needs the `-collect` firmware.
- `guide.html`: step-by-step guide for the collector
- `i18n.js`: all UI text, English and Traditional Chinese
- `serial.js`: Web Serial port and mcumgr client used by `update.html`
- `smp.js`: mcumgr/SMP, CBOR, MCUboot image hash, shell output parsing, CSV
- `firmware/`: the published firmware and `catalog.json` (name, version, SHA-256 of the
  file, MCUboot image hash). Written by `publish_firmware.sh` in rftag_firmware.

| Firmware id | Version label | What it is |
|---|---|---|
| `gnss-test` | `-gnsstest` | Production firmware plus the GNSS commands (`rftag gnss sats`, `watch`, `restart`), for the factory GNSS test |
| `collect` | `-collect` | Same commands, labelled for the C/N0 collector tool |
| `production` | `-rel` | Normal production firmware (not published yet) |

## Run locally

Web Serial needs `https` or `localhost`, not `file://`:

```sh
python3 -m http.server 8000
# open http://localhost:8000/ in Chrome or Edge
```

## Publish a firmware

Firmware is built in `rftag_firmware` and copied here with its catalog entry:

```sh
cd ../rftag_firmware
./build.sh --release --extraversion gnsstest       # or collect; ./build.sh --release for production
tools/gnss_cn0_collector/publish_firmware.sh gnsstest   # or collect / rel
cd ../rftag_cn0_collector
git add firmware && git commit -m "firmware: 2.2.2-gnsstest+N" && git push
```

The update page checks each download against the SHA-256 in `catalog.json`,
and after the restart shows PASS only if the RFTag runs exactly that image.

## Deploy (GitHub Pages)

`.github/workflows/pages.yml` checks every file in `firmware/` against
`catalog.json`, then deploys the repo root on every push to `main`.
One-time setup: Settings → Pages → Build and deployment → Source: GitHub Actions.
A Pages site is public (unless the org has private Pages), so every firmware in
`firmware/` is downloadable by anyone with the URL.

## Firmware update (`update.html`)

It talks only to the RFTag's update (mcumgr) port, so it works on any firmware
with mcumgr over USB, including production builds.

1. Choose the firmware (or open a link with `?fw=<id>`, which shows only that one).
2. Click **Update an RFTag** and pick the port with the highest number.
3. The page uploads to slot 1, marks it permanent and restarts the RFTag
   (about 3 minutes, then about 1 minute), then reads the running image's hash
   and shows **PASS** only if it matches. An RFTag that already runs it passes at once.

The log is kept in the browser (localStorage) until cleared; download it as CSV.
The update port can't report the MAC, so the log numbers units instead.

## Changing a .js file

Browsers keep the scripts for 10 minutes, so every page imports them as `./i18n.js?v=YYYYMMDD`.
When you change `i18n.js`, `smp.js` or `serial.js`, change that `?v=` number in **every** page and in `serial.js`
(`grep -rn '?v=' *.html *.js`), or users get the new page with old scripts (labels show as `up.title` etc.).
