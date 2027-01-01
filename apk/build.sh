#!/bin/bash
# builds ../out/wahda-w-nos.apk from ../game with the plain SDK tools (no Gradle)
# the signing key (key.jks) and its password (key.pass) stay out of the repository
set -e; cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar; export _JAVA_OPTIONS= JAVA_TOOL_OPTIONS=
KP=${KEYPASS:-$(cat key.pass)}; rm -rf bin gen assets; mkdir -p bin/classes gen ../out; cp -r ../game assets; rm -f assets/t_*.html
aapt package -f -m -J gen -M AndroidManifest.xml -S res -I $J
javac -nowarn -source 8 -target 8 -bootclasspath $J -d bin/classes gen/eg/wahda/wnos/R.java src/eg/wahda/wnos/*.java -Xlint:-options
dalvik-exchange --dex --min-sdk-version=23 --output=bin/classes.dex bin/classes
aapt package -f -M AndroidManifest.xml -S res -A assets -I $J -0 mp3 -0 webp -0 woff2 -F bin/un.apk
(cd bin && aapt add un.apk classes.dex > /dev/null)
zipalign -f -p 4 bin/un.apk bin/al.apk
[ -f key.jks ] || [ -n "$NOKEY" ] || keytool -genkeypair -keystore key.jks -storepass "$KP" -keypass "$KP" -alias wahda -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Wahda W Nos" 2>/dev/null
apksigner sign --ks key.jks --ks-pass pass:$KP --key-pass pass:$KP --min-sdk-version 23 --out ../out/wahda-w-nos.apk bin/al.apk
apksigner verify --verbose ../out/wahda-w-nos.apk | head -5; ls -la ../out
