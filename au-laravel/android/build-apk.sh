#!/usr/bin/env bash
# Build APK moondelu (sideload) tanpa Gradle: aapt2 -> javac -> d8 -> zipalign -> apksigner.
# Pemakaian:  bash android/build-apk.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ROOTW="$(cygpath -m "$ROOT")"   # path gaya Windows utk program native (aapt2/javac/d8)
ANDROID_DIR="$ROOT/android"
SDK="${ANDROID_HOME:-C:/Users/nayla/android-tools/sdk}"
JDK="${JAVA_HOME:-C:/Users/nayla/android-tools/jdk17/jdk-17.0.21.1+2}"
BT="$SDK/build-tools/35.0.0"
PLATFORM="$SDK/platforms/android-35/android.jar"
OUT="$ANDROID_DIR/build"
KEYSTORE="$ANDROID_DIR/keystore/moondelu.jks"
KS_PASS="${KS_PASS:-moondelu2026}"

echo "[1/6] build web (vite) -> public/build"
(cd "$ROOT" && npm run build >/dev/null)

echo "[2/6] salin web app ke assets/web"
WEB="$ANDROID_DIR/app/src/main/assets/web"
rm -rf "$WEB" && mkdir -p "$WEB/assets"
cp "$ROOT/public/build/assets/"*.js "$WEB/assets/"
cp "$ROOT/public/build/assets/"*.css "$WEB/assets/"
JS=$(ls "$ROOT/public/build/assets/"*.js | head -1)
JS=$(basename "$JS")
CSS=$(node -e "const m=require('$(cygpath -m "$ROOT")/public/build/manifest.json');const e=m['resources/js/app.tsx'];console.log(e.css&&e.css.length?require('path').basename(e.css[0]):'')")
if [ -z "$CSS" ]; then CSS=$(ls "$ROOT/public/build/assets/"*.css | head -1); CSS=$(basename "$CSS"); fi
cat > "$WEB/index.html" <<HTML
<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="csrf-token" content="">
<title>moondelu</title>
<link rel="stylesheet" href="assets/$CSS">
</head>
<body>
<div id="root"></div>
<script defer src="assets/$JS"></script>
</body>
</html>
HTML

echo "[3/6] aapt2 compile + link"
rm -rf "$OUT" && mkdir -p "$OUT/compiled" "$OUT/gen" "$OUT/classes" "$OUT/dex"
W_OUT="$ROOTW/android/build"
W_ANDROID="$ROOTW/android"
"$BT/aapt2.exe" compile --dir "$W_ANDROID/app/src/main/res" -o "$W_OUT/compiled/res.zip"
"$BT/aapt2.exe" link -o "$W_OUT/app-unaligned.apk" \
  -I "$PLATFORM" \
  --manifest "$W_ANDROID/app/src/main/AndroidManifest.xml" \
  --java "$W_OUT/gen" \
  -A "$W_ANDROID/app/src/main/assets" \
  "$W_OUT/compiled/res.zip"

echo "[4/6] javac + d8"
find "$W_ANDROID/app/src/main/java" "$W_OUT/gen" -name '*.java' > "$OUT/sources.txt"
"$JDK/bin/javac.exe" -source 8 -target 8 -encoding UTF-8 -bootclasspath "$PLATFORM" -classpath "$PLATFORM" -d "$W_OUT/classes" @"$W_OUT/sources.txt" 2>&1 | grep -v "warning:" || true
find "$W_OUT/classes" -name '*.class' > "$OUT/classes.txt"
"$JDK/bin/java.exe" -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 --release --lib "$PLATFORM" --min-api 24 --output "$W_OUT/dex" @"$W_OUT/classes.txt"
python - "$(cygpath -m "$OUT/app-unaligned.apk")" "$(cygpath -m "$OUT/dex/classes.dex")" <<'PY'
import sys, zipfile, shutil
apk, dex = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(apk, 'a', zipfile.ZIP_DEFLATED) as z:
    z.write(dex, 'classes.dex')
print('classes.dex ditambahkan ke apk')
PY

echo "[5/6] zipalign"
"$BT/zipalign.exe" -f 4 "$W_OUT/app-unaligned.apk" "$W_OUT/app-aligned.apk"

echo "[6/6] sign"
if [ ! -f "$KEYSTORE" ]; then
  mkdir -p "$(dirname "$KEYSTORE")"
  "$JDK/bin/keytool.exe" -genkeypair -v -keystore "$KEYSTORE" -alias moondelu -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$KS_PASS" -keypass "$KS_PASS" -dname "CN=moondelu, OU=Studio, O=moondelu, L=Jakarta, C=ID" >/dev/null 2>&1
fi
"$BT/apksigner.bat" sign --ks "$(cygpath -m "$KEYSTORE")" --ks-key-alias moondelu --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" \
  --out "$W_OUT/moondelu-1.0.0.apk" "$W_OUT/app-aligned.apk"
"$BT/apksigner.bat" verify --verbose "$W_OUT/moondelu-1.0.0.apk" | head -4
mkdir -p "$ROOT/storage/app/apk"
cp "$OUT/moondelu-1.0.0.apk" "$ROOT/storage/app/apk/au-studio.apk"
ls -la "$OUT/moondelu-1.0.0.apk"
echo "SELESAI: $OUT/moondelu-1.0.0.apk"
