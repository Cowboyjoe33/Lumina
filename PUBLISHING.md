# How to publish Starlight Glow Match

Starlight Glow Match is ready to become an Android app and an iPhone app. The website stays where it is. This page is the path from this project to the stores.

**Load Link, Inc.** publishes Starlight Glow Match. The Apple app uses the existing Load Link, Inc. Apple Developer account. Do not create a separate personal Apple account. The name on both stores is Load Link, Inc.

The Android package name and the Apple bundle id are both `com.loadlink.lumina`. This release is 1.2.0, build 4. The Apple ID stays `6848709779`. Ads are set up in `ADMOB.md`. iPhone Release builds use the real iOS AdMob IDs. Debug builds and every Android build still use Google's sample IDs. Do not submit the Android app with ads until an Android AdMob app exists.

You do not need to write code for the first upload. You do not need a Mac. GitHub builds both apps. The store words are in `STORE_LISTING.md`. The pictures are in `store-assets`.

## 1. Use the Load Link, Inc. accounts

### Apple

The Apple Developer account already exists. Sign in as **Load Link, Inc.** Do not enroll a new personal Apple account.

1. Open https://developer.apple.com/account and confirm the membership is Load Link, Inc.
2. The seller name on the App Store is Load Link, Inc.
3. The bundle id for this app is `com.loadlink.lumina`. Register that App ID on the existing account if it is not there yet. Section 6 has that step.

### Google Play

1. Open https://play.google.com/console and sign in with the Load Link, Inc. Play Console account.
2. The developer name on the store is **Load Link, Inc.**
3. The package name is `com.loadlink.lumina`.

If that Play account is a **personal** account created after November 13, 2023, Google requires a closed test before production. That rule is in section 5. A company **organization** account is usually excused from it. Look for a banner in Play Console about closed testing.

## 2. The contact email

The privacy page already names Load Link, Inc. as the publisher and lists the contact email `jhjoedirt@yahoo.com`.

The stores will ask for this link:

https://cowboyjoe33.github.io/Lumina/privacy.html

Use `jhjoedirt@yahoo.com` in the Play Console contact field and the App Store Connect support contact. Reviewers open the privacy link. After this change is on `main`, open the link and check that the email and Load Link, Inc. are on the page.

## 3. Make the Android upload key

Google Play will not take an unsigned file. You make one key on your computer, store it as GitHub secrets, and GitHub signs the file. This key is called the upload key. Google keeps a second key, the app signing key, and uses that for the copy players install. You still must not lose the upload key. Keep the keystore file and the passwords in a password manager.

You need Java installed so you have the `keytool` command.

1. Open a terminal.
2. Go to a private folder, not this project. For example your Documents folder.
3. Run this. It will ask for a store password, a key password, and your name. Use Load Link, Inc. as the name. The passwords can be the same. Write them down in the password manager before you continue.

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
6. `lumina-debug-apk` is only for a personal test on a phone. It is not the Play file. Play will not accept it. Copy it to an Android phone, allow that phone to install from your files app, and open it. The test copy cannot later be updated by the Play copy, because the two copies are signed differently. Uninstall the test copy before you install Starlight Glow Match from Play.

## 5. Create the app in Google Play Console

1. Sign in at https://play.google.com/console with the Load Link, Inc. account.
2. Click **Create app**.
3. App name: `Starlight Glow Match`.
4. Default language: English (United States).
5. App or game: **Game**.
6. Free or paid: **Free**.
7. Accept the declarations and create the app.
8. The package name must be `com.loadlink.lumina`. Play sets this from the file you upload. It can never be changed after the first upload, so upload the file from this project and no other.

Work through the checklist Play shows on the dashboard. Use these answers.

### Store listing

Copy the short description, the full description, and the picture notes from `STORE_LISTING.md`.

- Developer name: Load Link, Inc.
- Icon: `store-assets/play-icon-512.png`
- Feature graphic: `store-assets/play-feature-graphic-1024x500.png`
- Phone screenshots, in this order: `android-phone-title.png`, `android-phone-stone-stack.png`, `android-phone-glow-match.png`, `android-phone-level-complete.png`
- Category: Game, then Puzzle

### Privacy and data

- Privacy policy URL: https://cowboyjoe33.github.io/Lumina/privacy.html
- Ads: **Yes**, the app contains ads.
- App access: no login. Reviewers can open the game and tap Stone Stack or Glow Match.
- Data safety: puzzle scores stay on the device. Google AdMob collects advertising data. Declare:
  - Device or other IDs: collected and shared, for advertising, analytics, and fraud prevention. Users can opt out of personalized ads.
  - Approximate location: collected and shared, because AdMob may infer a coarse location from IP address.
  - App activity / ad interactions: collected and shared, for advertising.
  - App info and performance, if Play lists crash or diagnostic data from the ads SDK: collected and shared.
  - Data is encrypted in transit. Users cannot create an account. Users can request deletion of AdMob data through Google's ads settings; Load Link, Inc. does not keep a copy of scores.
- News app: No. Government app: No. Financial features: No.
- Advertising ID: the app uses the advertising ID for ads.

The Android app declares an internet permission because the app shell and ads use it.

### Content rating

Fill in the questionnaire with the answers in `STORE_LISTING.md`. Every content question is none or no. The result should be **Everyone**.

### The closed test

If the Load Link, Inc. Play account is a **personal** account created after November 13, 2023, Google requires a closed test before production:

- At least **12 testers** must opt in.
- Those 12 must stay opted in for **14 days in a row**.
- After that, you can apply for production access. Google reviews that application.

A company **organization** account is usually excused from this rule. Look for a banner in Play Console about closed testing. If you see one, follow it. If you do not, you can still run a closed test first.

1. In Play Console, open **Test and release → Testing → Closed testing**.
2. Create a release and upload `app-release.aab`.
3. When Play offers **Play App Signing**, accept it. Google then holds the key that players' phones trust. Your keystore stays the upload key.
4. Add a list of tester emails. You need at least 12 people with Google accounts.
5. Share the opt-in link Play gives you. Each tester must open it and join.
6. Wait until the dashboard shows 12 testers opted in, then wait 14 continuous days. If someone drops out, the 14 days start over for the group of 12.
7. Apply for production. After that is approved, make a production release with the same AAB, or with a newer one.

Each later upload needs a higher build number than the one before it. Version 1.3.0 is build 5. The next upload must be build 6 or higher. Ask for help before changing the number in `android/app/build.gradle` (`versionCode` and `versionName`).

## 6. Let GitHub upload the iPhone app

You do not need a Mac. The **iOS** workflow on GitHub compiles the app on every change. That compile does not need Apple secrets, and it is what keeps the project checked.

The same workflow uploads a build to App Store Connect only when all four secrets below are set, and only from the `main` branch (or when you click **Run workflow** on `main`). A pull request never uploads.

Create the app record in section 7 before the first upload, so Apple has a place to put the build. Also register the bundle id:

1. Open https://developer.apple.com/account/resources/identifiers while signed in to the Load Link, Inc. account.
2. Add an App ID. Use `com.loadlink.lumina`.

### Secrets

In the Lumina repository on GitHub, go to **Settings → Secrets and variables → Actions → New repository secret**. Add these four. The names must match exactly. Do not commit the key file.

| Secret name | Where it comes from |
| --- | --- |
| `APP_STORE_CONNECT_API_KEY_ID` | The Key ID |
| `APP_STORE_CONNECT_ISSUER_ID` | The Issuer ID |
| `APP_STORE_CONNECT_API_KEY_BASE64` | The `.p8` file, turned into one base64 line the same way as the Android keystore |
| `APPLE_TEAM_ID` | The Team ID, from https://developer.apple.com/account under Membership |

To create the key, after the Apple account is active:

1. In App Store Connect, open **Users and Access → Integrations → App Store Connect API**.
2. Generate a team key with **Admin** access on the Load Link, Inc. account.
3. Download the `AuthKey_XXXXXXXX.p8` file. Apple lets you download it **once**. Store it with the Android keystore, in a password manager or on a backup disk.
4. The Key ID is on that row. The Issuer ID is at the top of the same page.
5. Turn the `.p8` file into one line with the same `base64` command as in section 3, and paste that line into `APP_STORE_CONNECT_API_KEY_BASE64`.

If any of the four secrets is missing, the upload is skipped. The compile check still runs, and it stays green.

After the secrets are saved, merge a change to `main`, or open **Actions → iOS → Run workflow**. When the upload step is green, the build shows up in App Store Connect. Processing often takes several minutes.

Encryption: the project already says the app does not use special encryption, so Apple may skip that question. If it asks, answer that you only use the standard encryption built into Apple's system.

The app icon is already inside the Xcode project. A copy for your records is `store-assets/app-store-icon-1024.png`.

## 7. Finish the app in App Store Connect

1. Sign in at https://appstoreconnect.apple.com with the Load Link, Inc. account.
2. Click **My Apps → the plus button → New App**.
3. Platform: iOS. Name: `Starlight Glow Match`. Primary language: English (U.S.).
4. Bundle ID: `com.loadlink.lumina`. If it is not in the list, register it in section 6, then refresh this page.
5. SKU: `lumina`. This is a private id for your records. It is not shown on the store. Do not change it later.
6. User access: Full Access.
7. Open the new version. The version number is 1.2.0.
8. Paste the description, the subtitle, and the keywords from `store-assets/app-store-text-1.2.0.md` and `STORE_LISTING.md`.
9. Support URL: https://cowboyjoe33.github.io/Lumina/
10. Marketing URL: leave a note in `ADMOB.md`. AdMob needs a developer website whose **root** can host `app-ads.txt`. The current Support URL is under `/Lumina/`, and `https://cowboyjoe33.github.io/app-ads.txt` is not published yet.
11. Privacy policy URL: https://cowboyjoe33.github.io/Lumina/privacy.html
12. Category: **Games**, then **Puzzle**.
13. Age rating: use the answers in `STORE_LISTING.md`. Advertising is now present. The result should still be **4+** if Apple allows it.
14. Screenshots for the 6.9-inch and 6.5-inch iPhone: use the `screenshots-v2` files listed in `STORE_LISTING.md`.
15. Price: Free.
16. App Privacy: ads mean the old **Data Not Collected** answer is no longer true. Declare:
    - Device ID (Identifier for Advertisers), used for third-party advertising, not linked to the player's identity by Load Link, Inc., used for tracking if the player allows App Tracking Transparency.
    - Product Interaction / Advertising Data, used for third-party advertising.
    - Coarse Location, if AdMob's questionnaire says IP-based location is collected.
    - Other diagnostic or usage data that Google's AdMob disclosure lists for the SDK version in this build.
    Tracking: **Yes**, the app uses data for tracking, because personalized ads can use the advertising identifier after the ATT prompt. If the player declines, the game still works and requests non-personalized ads.
17. Review notes: "No account is needed. Tap Stone Stack or Glow Match to play. Interstitial ads appear only after some finished gardens or Stone Stack rounds, never during play. Test ads are not for the store build."
18. Select the build GitHub uploaded. If it is still processing, wait until it appears.
19. Click **Add for Review**.

## 8. After it is approved

The website at https://cowboyjoe33.github.io/Lumina/ keeps working. It is the same game. A change merged to `main` updates the website.

After a store build that includes the updater is installed, the phone apps can also download newer `www` files from that same website. GitHub Pages is already on. The Pages workflow writes `live/manifest.json` and `live/www.zip` when it deploys `main`. No extra account or paid update service is needed.

A native change, such as a new plugin or a new store version, still needs a new Android or iOS upload. Bump `webVersion` in `www/live-version.json` when you want installed apps to fetch a web-only fix.

The phone apps can play the puzzles with no internet. Scores and stars stay on that phone. Ads need a network. If the update check cannot reach the website or the App Store, the game opens with the copy already on the phone.

A native change, such as the AdMob plugin in 1.2.0, cannot ride along in a web live update. Phones still on 1.1.x keep the old app until they install 1.2.0 from the store. The 1.2.0 web files also do nothing when the native AdMob plugin is missing, so an older phone cannot crash by asking for ads it cannot show.
