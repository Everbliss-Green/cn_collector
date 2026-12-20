# RFTag GNSS C/N0 Collector (web)

A browser tool that logs per-satellite GNSS signal strength (C/N0) from RFTags,
from a cold start until the first fix, with live charts. It is the GUI version
of `tools/gnss_cn0_collector/collect_cn0.py` in `rftag_firmware` and writes the
same CSV format.

- `index.html`: the collector (Chrome or Edge, Web Serial)
- `guide.html`: step-by-step guide for testers, including the GUI firmware update
- `i18n.js`: all UI text, English and Traditional Chinese (繁體中文). `?lang=zh` / `?lang=en` picks a language from a link.
- `smp.js`: mcumgr/SMP (firmware update), CBOR, shell output parsing, CSV
- `firmware/`: the `-collect` firmware the page installs, plus `manifest.json` (version, SHA-256)

## Run locally

Web Serial needs `https` or `localhost`, not `file://`:

```sh
python3 -m http.server 8000
# open http://localhost:8000/ in Chrome or Edge
```

## Update the firmware

The image is built in `rftag_firmware` and copied here:

```sh
cd ../rftag_firmware
./build.sh --release --extraversion collect
tools/gnss_cn0_collector/publish_firmware.sh
cd ../rftag_cn0_collector
git add firmware && git commit -m "firmware: 2.2.2-collect+N"
```

The page only installs images whose version carries the `-collect` label, and
checks the download against the SHA-256 in `manifest.json`.

## Deploy (GitHub Pages)

`.github/workflows/pages.yml` deploys the repo root on every push to `main`.
One-time setup: Settings → Pages → Build and deployment → Source: GitHub Actions.
A Pages site is public (unless the org has private Pages), so the firmware in
`firmware/` is downloadable by anyone with the URL.
