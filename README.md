# ارقص يا سلطان

لعبة بلاط ومزيكا مصرية. من غير إعلانات، وبتشتغل من غير نت.

**التحميل للأندرويد:** [wahda-w-nos.apk](https://github.com/MustafaAswany/wahda-w-nos/raw/dist/wahda-w-nos.apk)

اللعبة بتشوف `update.json` كل ما تتفتح. لو فيه نسخة أجدد بيطلع كارت «حدّث اللعبة»، وبتنزل وتتثبت من جوه اللعبة.

## إصدار نسخة جديدة
زوّد `versionCode` و`versionName` في `apk/AndroidManifest.xml`، و`G.VER` في `game/js/data.js` بنفس الأرقام، واكتب الجديد في `news`، وارفع على `main`.
GitHub Actions هيبني الـ APK ويوقّعه وينزّله، واللعبة عند الناس هتطلّع كارت التحديث.

التوقيع في الـ Secrets: `KEYSTORE_B64` و`KEYSTORE_PASSWORD`. متحطش ملفات المفتاح جوه الريبو.
