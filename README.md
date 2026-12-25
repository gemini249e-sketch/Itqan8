# Itqan English, Stage 1 test app (23 Dec 2026)

What it holds: home screen with the four stages (Stage 1 Starters open; Explorers, Communicators and Achievers marked coming), Stage 1 path S1-01 to S1-10 with Checkpoints 1 and 2, placement test, review station and review button (spaced repetition 1, 3, 7 passages), XP, streak, hearts, crowns, progress code for the teacher, and teacher.html (teacher dashboard).

Content: data.js is generated from itqan-content/stage1-reading/scripts/passages.py by export_app.py. Do not edit data.js by hand.

## Put it on your GitHub Pages site (repo Itqan)
1. On github.com open the repo Itqan, then Add file > Upload files.
2. Drag in all files of this folder, the audio folder too: index.html, style.css, app.js, data.js, audio.js, audio/, teacher.html, teacher.js, sw.js, manifest.webmanifest, icon-192.png, icon-512.png. They replace the old files of the same names.
3. Commit changes. After a minute open the site on the phone. If the old Unit 1 screen still shows, close the app and open it again (the new offline cache, v5, replaces the old one).

## Android package (APK)
No APK could be built here: the Android build tools download from Google's servers, which this workspace cannot reach.
To make one from the site:
1. On a computer open https://www.pwabuilder.com and enter the site address.
2. Choose Package for stores > Android > Generate. Download the zip.
3. Inside is a test .apk. Copy it to the phone and open it (allow installing from this source once).

## Celebration and sounds
- Correct answer: golden stars fall and drift right or left, gold pieces burst from the answer bar, a gold shine crosses it, and a short bell sounds.
- Wrong answer: the bar shakes a little with a soft low tone.
- Between questions: a short two-note sound. End of a lesson or a passed checkpoint: a bigger star shower and a short tune.
- The bell button at the top of each lesson mutes and unmutes these sounds. Phones set to reduce motion get no animation.
- All sounds are made by the app itself; there are no sound files to upload.

## Limits of this test build
- Speech: passage 1 (S1-01) has natural American voice files in audio/ (Kokoro-82M, Apache-2.0): Robbie, Ahmed, Nada, Hani, Itqan and a narrator each have their own voice. Other passages still use the phone's own voice, which is also the backup if a file is missing. The microphone is not scored; the student taps "قلتها".
- Progress lives on the phone. The student sends a progress code; the teacher pastes it in teacher.html. A shared online database is the next step (the teacher dashboard v2 backend in itqan-teacher-dashboard).
- No pictures yet for the look-and-guess step.
