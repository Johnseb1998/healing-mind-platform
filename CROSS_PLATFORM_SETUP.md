# Healing Mind — Running on Windows, macOS, Android & iOS

**Healing Mind** is now a **Cross-Platform Progressive Web App (PWA)** with a LAN-ready SQLite backend, notch/safe-area mobile CSS, offline shell caching, and an optional native Capacitor config (`capacitor.config.json`).

---

## 1. Start the Server Once (Windows PC or Mac)

```bash
npm start
```

The server binds to `0.0.0.0:8080` and prints both your local URL and your Wi-Fi LAN URL:

```text
Healing Mind Server (HTTP) running on 0.0.0.0:8080
  PC / Mac (Local): http://localhost:8080
  Android / iOS / Wi-Fi LAN: http://192.168.1.XX:8080
  SQLite DB: .../database/healing_mind.db (30 tables, ...)
```

> **Windows Firewall tip:** If your phone cannot reach `http://192.168.1.XX:8080`, allow Node.js on **Private networks** when prompted (or add an inbound TCP rule for port `8080` on Private networks).

---

## 2. Install as a Standalone App on Every Platform

| Platform | Browser | How to Install |
|---|---|---|
| **Windows PC (10/11)** | Chrome or Edge | Open `http://localhost:8080` → click the **`Install`** banner in the bottom-right corner (or address-bar install icon). Runs as a standalone desktop window with Start Menu / Taskbar shortcut. |
| **macOS** | Chrome / Edge | Open `http://localhost:8080` → click **`Install`**. |
| **macOS** | Safari (14+) | Open `http://localhost:8080` → **File → Add to Dock…** |
| **Android (Phone/Tablet)** | Chrome / Edge / Samsung Internet | Connect to the same Wi-Fi → open `http://<YOUR_PC_LAN_IP>:8080` → tap **`Install App on Android`** (or menu `⋮` → **Add to Home screen / Install app**). |
| **iOS / iPadOS (iPhone/iPad)** | Safari | Connect to the same Wi-Fi → open `http://<YOUR_PC_LAN_IP>:8080` → tap **Share** (`□↑`) → **Add to Home Screen** → **Add**. |

All portals (**Client**, **Therapist**, **Admin**) sync live to the **same SQLite database** (`database/healing_mind.db`) across PCs, Macs, Android phones, and iPhones!

---

## 3. Enabling HTTPS (Required for Camera & Mic on Smartphones)

Mobile browsers (Android Chrome & iOS Safari) allow `getUserMedia` camera/microphone access on `http://localhost` (PC/Mac), and require **HTTPS** when accessed over Wi-Fi (`https://192.168.1.XX:8080`) for the **Video Consultation** room and **Service Worker** offline caching.

The server automatically switches to HTTPS when `SSL_CERT` and `SSL_KEY` point to valid certificate files:

```powershell
# PowerShell (Windows)
$env:SSL_CERT="C:\path\to\cert.pem"
$env:SSL_KEY="C:\path\to\key.pem"
npm start
```

```bash
# macOS / Linux
SSL_CERT=/path/to/cert.pem SSL_KEY=/path/to/key.pem npm start
```

*(For local testing you can generate trusted LAN certificates with [`mkcert`](https://github.com/FiloSottile/mkcert); for public clinic deployment place the server behind HTTPS reverse proxy / cloud hosting such as Caddy, Nginx, Render, Railway, or Fly.io.)*

---

## 4. Optional: Build Native App Store Packages (`.apk`/`.aab` & `.ipa`)

A ready-to-use [`capacitor.config.json`](capacitor.config.json) is already included in the project root. To wrap **Healing Mind** as native Android Studio & Xcode projects (recommended only when publishing to Google Play / Apple App Store):

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap add android
npx cap add ios        # requires macOS + Xcode
npx cap sync
npx cap open android   # builds .apk / .aab in Android Studio
npx cap open ios       # builds .ipa in Xcode
```

> **Note for native builds:** Point `shared/db_client.js` `API_BASE` to your hosted HTTPS backend URL before shipping Play Store / App Store builds.

---

## 5. Cross-Platform Files Added

- [manifest.json](manifest.json) — Web App Manifest (`standalone`, shortcuts, icons, theme colors)
- [sw.js](sw.js) — Service Worker (offline shell caching; `/api/*` stays strictly live network-only)
- [shared/pwa.js](shared/pwa.js) — OS detection, Service Worker registration, install prompt, iOS Add-to-Home-Screen tip, offline toast
- [shared/responsive.css](shared/responsive.css) — Notch safe areas, iOS input-zoom prevention, touch feedback, print suppression
- `icons/` — `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon-32.png`, `icon.svg`
- [scripts/inject_pwa.js](scripts/inject_pwa.js) — Run `npm run pwa:inject` anytime you add a new HTML page
- [capacitor.config.json](capacitor.config.json) — Native Android / iOS wrapper configuration
