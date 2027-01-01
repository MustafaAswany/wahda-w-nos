# واحدة ونص

لعبة بلاط ومزيكا مصرية. من غير إعلانات، وبتشتغل من غير نت.

**التحميل للأندرويد:** [wahda-w-nos.apk](https://github.com/MustafaAswany/wahda-w-nos/raw/dist/wahda-w-nos.apk)

اللعبة بتشوف `update.json` كل ما تتفتح. لو فيه نسخة أجدد بيطلع كارت «حدّث اللعبة»، وبتنزل وتتثبت من جوه اللعبة.

## إصدار نسخة جديدة
1. زوّد `versionCode` و`versionName` في `apk/AndroidManifest.xml`، و`G.VER` في `game/js/data.js` بنفس الأرقام، واكتب الجديد في `news`.
2. حط `key.jks` و`key.pass` في `apk/` (مش موجودين هنا عن قصد. من غيرهم التحديث مش هينزل فوق النسخ القديمة).
3. `bash apk/build.sh`، وبعدها ارفع الـ APK على فرع `dist` مرتين: `wahda-w-nos.apk` و`wahda-w-nos-<versionCode>.apk`.
4. آخر حاجة: حدّث `update.json` بالرقم واللينك والـ `sha256` والحجم.
