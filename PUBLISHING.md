# How to publish Lumina

Lumina is ready to become an Android app and an iPhone app. The website stays where it is. This page is the path from this project to the stores.

The apps are published under the **Load Link, Inc.** accounts on Google Play Console and App Store Connect. The package name and the Apple bundle id are both `com.loadlink.lumina`. The first version is 1.0.0, build 1.

You do not need to write code for the first upload. The store words are in `STORE_LISTING.md`. The pictures are in `store-assets`.

## 1. Get permission on the accounts

You need permission to create a new app before the rest of these steps will work.

1. Google Play Console: you need the permission named **Create and publish apps**, or an admin role on the Load Link, Inc. account.
2. App Store Connect: you need the **Admin** role or the **App Manager** role on the Load Link, Inc. account.

If a button is missing, or a page says you cannot create an app, stop and ask the account owner to grant that access. Send them this paragraph so they know what to turn on.

## 2. Put a real email in the privacy policy

1. Open `www/privacy.html`.
2. Find the line `[contact email]`.
3. Replace it with an email address that Load Link, Inc. will answer. Leave the rest of the page as it is. The page already says the publisher is Load Link, Inc.
4. Save the file and get that change onto the `main` branch (a normal merge is enough).
5. Wait a minute, then open https://cowboyjoe33.github.io/Lumina/privacy.html and check that the real email is there.

The stores will ask for that same link:

https://cowboyjoe33.github.io/Lumina/privacy.html

Do this before you submit the app for review. Reviewers open the link.

## 3. Make the Android upload key

Google Play will not take an unsigned file. You make one key on your computer, store it as GitHub secrets, and GitHub signs the file. This key is called the upload key. Google keeps a second key, the app signing key, and uses that for the copy players install. You still must not lose the upload key. Keep the keystore file and the passwords in a password manager.

You need Java installed so you have the `keytool` command. On a Mac, installing Android Studio also installs it.

1. Open a terminal.
2. Go to a private folder, not this project. For example your Documents folder.
3. Run this. It will ask for a store password, a key password, and your name. The passwords can be the same. Write them down in the password manager before you continue.

```bash
keytool -genkeypair -v \
  -keystore lumina-upload.keystore \
  -alias lumina \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

4. When it asks "Is this correct?" type `yes`.
5. Turn the keystore into one long line of text.

On a Mac:

```bash
base64 -i lumina-upload.keystore | tr -d '\n' | pbcopy
```

That copies the line. On Linux, use `base64 -w 0 lumina-upload.keystore` and copy the output. On Windows, in PowerShell:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("lumina-upload.keystore")) | Set-Clipboard
```

6. Open the Lumina repository on GitHub. Go to **Settings → Secrets and variables → Actions → New repository secret**. Add these four secrets. The names must match exactly.

| Secret name | What to paste |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | The long line from the step above |
| `ANDROID_KEYSTORE_PASSWORD` | The store password you typed |
| `ANDROID_KEY_ALIAS` | `lumina` |
| `ANDROID_KEY_PASSWORD` | The key password you typed |

7. Do not commit `lumina-upload.keystore`. Do not email it. Do not put it in the chat. Keep the file in the password manager or on a backup disk.

If these four secrets are missing, the Android workflow still runs. It uploads a test APK and an unsigned release file. Google Play will reject the unsigned file. The workflow log says whether the release file was signed.

## 4. Download the Android files from GitHub

1. Open the repository on GitHub and click **Actions**.
2. Click **Android**.
3. Open the newest run. A run starts on its own when code is merged to `main`. You can also click **Run workflow**.
4. When the run is green, scroll to **Artifacts**.
5. Download `lumina-release-aab`. This is the file for Google Play. Inside the zip is `app-release.aab`.
6. `lumina-debug-apk` is only for a personal test on a phone. It is not the Play file. Play will not accept it. Copy it to an Android phone, allow that phone to install from your files app, and open it. The test copy cannot later be updated by the Play copy, because the two copies are signed differently. Uninstall the test copy before you install Lumina from Play.

## 5. Create the app in Google Play Console

1. Sign in at https://play.google.com/console with the Load Link, Inc. account. If you cannot create an app, go back to section 1.
2. Click **Create app**.
3. App name: `Lumina`.
4. Default language: English (United States).
5. App or game: **Game**.
6. Free or paid: **Free**.
7. Accept the declarations and create the app.
8. The package name must be `com.loadlink.lumina`. Play sets this from the file you upload. It can never be changed after the first upload, so upload the file from this project and no other.

Work through the checklist Play shows on the dashboard. Use these answers.

### Store listing

Copy the short description, the full description, and the picture notes from `STORE_LISTING.md`.

- Icon: `store-assets/play-icon-512.png`
- Feature graphic: `store-assets/play-feature-graphic-1024x500.png`
- Phone screenshots, in this order: `android-phone-title.png`, `android-phone-stone-stack.png`, `android-phone-glow-match.png`, `android-phone-level-complete.png`
- Category: Game, then Puzzle

### Privacy and data

- Privacy policy URL: https://cowboyjoe33.github.io/Lumina/privacy.html
- Ads: No, the app does not contain ads.
- App access: no login. Reviewers can open the game and tap Stone Stack or Glow Match.
- Data safety: the app does **not** collect or share user data. Scores and the sound setting stay on the device. There is no account. Say no to every data type Play lists.
- News app: No. Government app: No. Financial features: No.

The Android app declares an internet permission because the app shell uses it. The game itself does not send personal information anywhere.

### Content rating

Fill in the questionnaire with the answers in `STORE_LISTING.md`. Every content question is none or no. The result should be **Everyone**.

### The closed-test rule

Read this before you try to ship to everyone.

If the Load Link, Inc. Play account is a **personal** account created after November 13, 2023, Google requires a closed test before production:

- At least **12 testers** must opt in.
- Those 12 must stay opted in for **14 days in a row**.
- After that, you can apply for production access. Google reviews that application.

A company **organization** account is usually excused from this rule. Load Link, Inc. may already be an organization. Look for a banner in Play Console about closed testing. If you see one, follow it. If you do not, you can still run a closed test first. It is a safe way to try the app with a few people.

To run the test:

1. In Play Console, open **Test and release → Testing → Closed testing**.
2. Create a release and upload `app-release.aab`.
3. When Play offers **Play App Signing**, accept it. Google then holds the key that players' phones trust. Your keystore stays the upload key.
4. Add a list of tester emails. You need at least 12 people with Google accounts, and you can be one of them.
5. Share the opt-in link Play gives you. Each tester must open it and join.
6. Wait until the dashboard shows 12 testers opted in, then wait 14 days.
7. Apply for production. After that is approved, make a production release with the same AAB, or with a newer one.

Each later upload needs a higher build number than the one before it. Version 1.0.0 is build 1. The next upload must be build 2 or higher. Ask for help before changing the number in `android/app/build.gradle` (`versionCode` and `versionName`).

## 6. Build the iPhone app on a Mac

GitHub already checks that the iPhone project compiles. That check is unsigned and it is not the file you send to Apple. Uploading to the App Store is done on a Mac, in Xcode.

1. Ask for Admin or App Manager access if you do not have it. See section 1.
2. On the Mac, install **Xcode** from the Mac App Store. Open it once and let it install the extra components.
3. Install **Node.js 24** from https://nodejs.org . This project does not build on older Node.
4. Download this project and open a terminal in its folder.
5. Run:

```bash
npm install
npm run sync
```

6. Double-click `ios/App/App.xcodeproj`. It opens in Xcode.
7. Click the blue **App** project in the left sidebar, then the **App** target, then **Signing & Capabilities**.
8. Check **Automatically manage signing**.
9. Choose the **Load Link, Inc.** team. The bundle id must stay `com.loadlink.lumina`.
10. If Xcode says the bundle id is not registered, open https://developer.apple.com/account/resources/identifiers , add an App ID, and use `com.loadlink.lumina`. Then come back to Xcode.
11. At the top of Xcode, set the run destination to **Any iOS Device** (not a simulator).
12. Menu **Product → Archive**. Wait until it finishes. The Organizer window opens.
13. Click **Distribute App → App Store Connect → Upload**. Leave the options on their defaults and finish the upload.
14. Encryption: the project already says the app does not use special encryption, so Apple may skip that question. If it asks, answer that you only use the standard encryption built into Apple's system.

The app icon is already inside the Xcode project. A copy for your records is `store-assets/app-store-icon-1024.png`.

### Secrets for a later signed build on GitHub

This project does not sign the iPhone app on GitHub. You do not need these secrets for the steps above. If someone later wants GitHub to upload a signed build, add these repository secrets:

| Secret name | Where it comes from |
| --- | --- |
| `APP_STORE_CONNECT_API_KEY_ID` | The Key ID |
| `APP_STORE_CONNECT_ISSUER_ID` | The Issuer ID |
| `APP_STORE_CONNECT_API_KEY_BASE64` | The `.p8` file, turned into one base64 line the same way as the Android keystore |
| `APPLE_TEAM_ID` | The Team ID |

To create the key:

1. In App Store Connect, open **Users and Access → Integrations → App Store Connect API**.
2. Generate a team key with **Admin** access.
3. Download the `AuthKey_XXXXXXXX.p8` file. Apple lets you download it **once**. Store it with the Android keystore.
4. The Key ID is on that row. The Issuer ID is at the top of the same page. The Team ID is on https://developer.apple.com/account under Membership.

## 7. Finish the app in App Store Connect

1. Sign in at https://appstoreconnect.apple.com with the Load Link, Inc. account.
2. Click **My Apps → the plus button → New App**.
3. Platform: iOS. Name: `Lumina`. Primary language: English (U.S.).
4. Bundle ID: `com.loadlink.lumina`. If it is not in the list, register it in section 6, step 10, then refresh this page.
5. SKU: `lumina`. This is a private id for your records. It is not shown on the store. Do not change it later.
6. User access: Full Access.
7. Open the new version. The version number is 1.0.0.
8. Paste the description, the subtitle, and the keywords from `STORE_LISTING.md`.
9. Support URL: https://cowboyjoe33.github.io/Lumina/
10. Privacy policy URL: https://cowboyjoe33.github.io/Lumina/privacy.html
11. Category: **Games**, then **Puzzle**.
12. Age rating: use the answers in `STORE_LISTING.md`. The result should be **4+**.
13. Screenshots for the 6.7-inch iPhone, in this order: `iphone-6.7-title.png`, `iphone-6.7-stone-stack.png`, `iphone-6.7-glow-match.png`, `iphone-6.7-level-complete.png`.
14. Price: Free.
15. App Privacy: **Data Not Collected**. The game has no ads, no account, and no tracking. Progress stays on the device.
16. Review notes: "No account is needed. Tap Stone Stack or Glow Match to play."
17. Select the build you uploaded from Xcode. If it is still processing, wait until it appears. Processing often takes several minutes.
18. Click **Add for Review**.

## 8. After it is approved

The website at https://cowboyjoe33.github.io/Lumina/ keeps working. It is the same game. A change merged to `main` updates the website. It does not update the store apps. Store players get a new version only when you upload a new build.

The phone apps work with no internet. Scores and stars stay on that phone.
