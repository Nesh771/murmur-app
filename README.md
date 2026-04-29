# Murmur App — Capacitor iOS Prototype

把原本的 HTML demo 包成可以裝到自己 iPhone 的 iOS App。
技術路線：**Capacitor**（保留 HTML/CSS/JS，包成原生殼）+ **Firebase Auth**（Google 登入）。

---

## 專案結構

```
murmur-app/
├─ package.json              # npm 依賴：Capacitor + Firebase
├─ capacitor.config.json     # Capacitor 設定（appId、plugins）
├─ www/                      # 真正執行的 web 內容
│  ├─ index.html             # 入口（含登入畫面 + 主畫面）
│  ├─ css/style.css          # 拿掉 phone frame，改用 safe-area 全螢幕
│  └─ js/
│     ├─ firebase-config.js  # ★ 你需要填入 Firebase 設定
│     ├─ auth.js             # Google 登入流程（native + web 雙路）
│     └─ app.js              # 原本的 feed/write/topics/profile 邏輯
└─ ios/                      # 跑 `npx cap add ios` 後會產生
```

---

## 一次性環境設定

```bash
# 1. 安裝 Xcode（Mac App Store 搜尋 "Xcode"，免費，~10GB）
# 2. 安裝 CocoaPods
sudo gem install cocoapods
# 3. 確認 Node 版本 >=18
node -v
```

---

## 步驟 A：Firebase 專案設定（5 分鐘）

1. 開 https://console.firebase.google.com → 建立專案。
2. **Authentication → Sign-in method** → 啟用 **Google**。
3. **Project Settings → 你的應用程式 → 加入應用程式 → Web (</>)** → 註冊一個 web app，把它給你的 `firebaseConfig` 物件複製進 `www/js/firebase-config.js`。
4. **再加一個 iOS app**（Bundle ID 用 `com.murmur.app`，跟 `capacitor.config.json` 對齊）→ 下載 `GoogleService-Info.plist`（後面會用到）。

---

## 步驟 B：本機 build（在你的 Mac 上跑）

```bash
cd ~/Downloads/murmur-app
npm install
npx cap add ios
npx cap sync ios
```

把剛剛下載的 `GoogleService-Info.plist` **拖進 Xcode 專案**（在 `ios/App/App/` 底下，要勾 "Copy items if needed"）。

```bash
npx cap open ios
```

---

## 步驟 C：用免費 Apple ID 裝到自己 iPhone

1. Xcode 左側選 `App` 專案 → **Signing & Capabilities** → Team 下拉選 **"Add an Account"**，登入你的 Apple ID（免費 Personal Team 即可）。
2. Bundle Identifier 改成獨一無二的，例如 `com.nash.murmur`（同步改 `capacitor.config.json` 的 `appId`，再 `npx cap sync`）。
3. iPhone 用線接到 Mac，**Settings → Privacy & Security → Developer Mode → ON**（iOS 16+ 必開），重啟。
4. Xcode 上方裝置選你的 iPhone → 按 ▶︎ Run。
5. 第一次裝會被當作不信任的開發者：**iPhone → Settings → General → VPN & Device Management → 你的 Apple ID → Trust**。

⚠️ 免費 Apple ID 簽出來的 App **只能用 7 天**，過了要重 build 一次。要更久得加入 Apple Developer Program ($99/年)，順便能用 TestFlight 給朋友裝。

---

## 步驟 D：測試流程

1. App 一打開 → 看到 Murmur 登入畫面。
2. 點「使用 Google 帳號登入」→ 跳出 Google 原生登入畫面。
3. 登入完自動進入 Feed → 大頭貼會換成 Google 頭像。
4. 寫貼文 → AI 主題預測會跑（目前是本地 mock）→ 發布。
5. Profile 頁有「登出」按鈕。

---

## 已知限制 / 下一步

- **AI 主題分析目前是本地 mock**。原 HTML 直接打 Anthropic API 從 client 是不行的（CORS + API key 暴露）。建議下一步：開個小後端（Cloud Run / Vercel Functions），由後端代呼 Anthropic，App 只跟你的後端講話。
- **貼文資料目前只在記憶體**。重開 App 就沒了。要持久化建議用 **Firestore**（同 Firebase 專案，加幾行 code 就好）。
- **App icon / Splash 還是 Capacitor 預設**。下一步要換成自己的（用 `@capacitor/assets` 工具一鍵生成）。
- 沒有 Apple Developer 帳號之前無法上 App Store、無法用 TestFlight 給別人裝。

---

## 常見錯誤排查

| 症狀 | 解法 |
|---|---|
| `pod install` 卡住 | `cd ios/App && pod repo update && pod install` |
| Google 登入卡白畫面 | 沒把 `GoogleService-Info.plist` 拖進 Xcode；或 Bundle ID 跟 Firebase 對不上 |
| 真機 Run 報 "Untrusted Developer" | iPhone 設定裡去信任你的 Apple ID（步驟 C 第 5 點） |
| 改了 web 程式碼沒生效 | 要跑 `npx cap sync ios` 再 Build |
