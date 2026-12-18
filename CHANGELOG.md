# Changelog

## v1.0.0 (2026-12-18)

- Android app (Android 8.0 and newer), built with Capacitor: the whole app ships inside the APK and opens with no internet.
- Province presets: Balkh (Mazar-i-Sharif), Herat, Kandahar, Nangarhar, Badakhshan and Bamyan, each with its sources; Kabul stays the default.
- Share button (native share sheet on Android, Web Share in browsers) next to Copy.
- Vazirmatn font bundled with the app instead of loading from Google Fonts.
- Privacy page; version number in the footer.
- Unit math moved to `units.js` with tests; CI runs lint, tests, the web build and a debug APK build on every pull request.
- Each GitHub release gets `paymana-vX.Y.Z.apk` and `paymana.apk` attached automatically.
- GitHub Pages now serves only the built site (`www/`).
- Wording: «فارسی» instead of «دری»; license section points to LCRUL.
