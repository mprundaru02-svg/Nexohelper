# Building NexoHelper as an Android APK

NexoHelper is built with React, Vite, TypeScript, Tailwind CSS, `chess.js`, and **Stockfish 19 Lite WASM** (`public/stockfish/stockfish-19-lite-single.js` + `.wasm`).

Because the AI Studio preview container runs Node.js without the Android SDK, Gradle, or Kotlin compiler, compile the APK locally on your computer using **either** Option A (fastest) or Option B (native Kotlin + Jetpack Compose shell).

---

## Option A — Package as an Android APK with Capacitor (Fastest)

1. Build the production web bundle:
   ```bash
   npm install
   npm run build
   ```
2. Install Capacitor and add the Android platform:
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap init NexoHelper com.nexohelper.chess --web-dir=dist
   npx cap add android
   ```
3. Sync web assets (including Stockfish WASM in `dist/stockfish/`):
   ```bash
   npx cap sync android
   ```
4. Open the Android project in Android Studio:
   ```bash
   npx cap open android
   ```
5. In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
   - Debug APK output: `android/app/build/outputs/apk/debug/app-debug.apk`.
   - For a Play Store release, configure a keystore under **Build → Generate Signed Bundle / APK**.

---

## Option B — Wrap Inside a Native Kotlin + Jetpack Compose WebView

1. Run `npm run build` and copy the entire `dist/` folder into `app/src/main/assets/www/`.
2. Add `androidx.webkit:webkit:1.12.1` to `app/build.gradle.kts`.
3. Serve `assets/www/` over `https://appassets.androidplatform.net/` using `WebViewAssetLoader` (required so Web Workers and `application/wasm` load cleanly without `file://` CORS restrictions).
4. Enable `javaScriptEnabled = true` and `domStorageEnabled = true` so `localStorage` saved games and settings persist across launches.
5. **Optional Pure-Native Stockfish Upgrade**: Replace the Web Worker bridge with a compiled Stockfish C++ ARM64 binary via Android NDK speaking UCI over stdin/stdout.
