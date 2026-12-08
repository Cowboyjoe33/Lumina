# How to publish Lumina

Lumina is ready to become an Android app and an iPhone app. The website stays where it is. This page is the path from this project to the stores.

**Joey Parker** publishes Lumina himself, as an individual developer. The Google Play account and the Apple developer account are his own. They are not created yet. They are not company accounts. The name on both stores is Joey Parker.

The Android package name and the Apple bundle id are both `com.joeyparker.lumina`. The first version is 1.0.0, build 1.

You do not need to write code for the first upload. You do not need a Mac. GitHub builds both apps. The store words are in `STORE_LISTING.md`. The pictures are in `store-assets`.

## 1. Create the two accounts

Create these before the rest of the steps. Use Joey Parker's own name. Do not enroll as a company.

### Google Play

1. Open https://play.google.com/console and create a developer account.
2. Choose an account for an **individual**, not an organization.
3. The developer name on the store is **Joey Parker**.
4. Pay the one-time registration fee. Google's fee for a personal account is $25.

A new personal Play account has to run a closed test before the app can be offered to everyone. That rule is in section 5. It applies here because this account does not exist yet and it is a personal account.

### Apple

1. Open https://developer.apple.com/programs/enroll/ and start enrollment.
2. Enroll as an **individual**. Apple asks for Joey Parker's legal name. The seller name on the App Store is that name.
3. Pay the yearly fee. Apple's individual membership is $99 a year.
4. Wait until the account says it is active. Enrollment can take a day or two. The upload in section 6 will not work before then.

## 2. Put a real email in the privacy policy

The privacy page names Joey Parker as the publisher. The contact line is still a placeholder.

1. Open `www/privacy.html`.
2. Find `TODO-contact-email`.
3. Replace it with an email address Joey will answer. Leave the publisher name as Joey Parker.
4. Save the file and get that change onto the `main` branch (a normal merge is enough).
5. Wait a minute, then open https://cowboyjoe33.github.io/Lumina/privacy.html and check that the real email is there.

The stores will ask for that same link:

https://cowboyjoe33.github.io/Lumina/privacy.html

Use the same email in the Play Console contact field and the App Store Connect support contact. Do this before you submit the app for review. Reviewers open the link.

## 3. Make the Android upload key

Google Play will not take an unsigned file. You make one key on your computer, store it as GitHub secrets, and GitHub signs the file. This key is called the upload key. Google keeps a second key, the app signing key, and uses that for the copy players install. You still must not lose the upload key. Keep the keystore file and the passwords in a password manager.

You need Java installed so you have the `keytool` command.

1. Open a terminal.
2. Go to a private folder, not this project. For example your Documents folder.
3. Run this. It will ask for a store password, a key password, and your name. Use Joey Parker as the name. The passwords can be the same. Write them down in the password manager before you continue.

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

1. Sign in at https://play.google.com/console with Joey Parker's account.
2. Click **Create app**.
3. App name: `Lumina`.
4. Default language: English (United States).
5. App or game: **Game**.
6. Free or paid: **Free**.
7. Accept the declarations and create the app.
8. The package name must be `com.joeyparker.lumina`. Play sets this from the file you upload. It can never be changed after the first upload, so upload the file from this project and no other.

Work through the checklist Play shows on the dashboard. Use these answers.

### Store listing

Copy the short description, the full description, and the picture notes from `STORE_LISTING.md`.

- Developer name: Joey Parker
- Icon: `store-assets/play-icon-512.png`
- Feature graphic: `store-assets/play-feature-graphic-1024x500.png`
- Phone screenshots, in this order: `android-phone-title.png`, `android-phone-stone-stack.png`, `android-phone-glow-match.png`, `android-phone-level-complete.png`
- Category: Game, then Puzzle

### Privacy and data

- Privacy policy URL: https://cowboyjoe33.github.io/Lumina/privacy.html
- Ads: No, the app does not contain ads.
- App access: no login. Reviewers can open the game and tap Stone Stack or Glow Match.
- Data safety: the app does **not** collect or share user data. Scores, stars, trophies, and the sound setting stay on the device. There is no account. Say no to every data type Play lists.
- News app: No. Government app: No. Financial features: No.

The Android app declares an internet permission because the app shell uses it. The game itself does not send personal information anywhere.

### Content rating

Fill in the questionnaire with the answers in `STORE_LISTING.md`. Every content question is none or no. The result should be **Everyone**.

### The closed test

This account is a new personal account, so Google requires a closed test before production:

- At least **12 testers** must opt in.
- Those 12 must stay opted in for **14 days in a row**.
- After that, you can apply for production access. Google reviews that application.

Do this before you try to ship to everyone.

1. In Play Console, open **Test and release → Testing → Closed testing**.
2. Create a release and upload `app-release.aab`.
3. When Play offers **Play App Signing**, accept it. Google then holds the key that players' phones trust. Your keystore stays the upload key.
4. Add a list of tester emails. You need at least 12 people with Google accounts, and Joey can be one of them.
5. Share the opt-in link Play gives you. Each tester must open it and join.
6. Wait until the dashboard shows 12 testers opted in, then wait 14 continuous days. If someone drops out, the 14 days start over for the group of 12.
7. Apply for production. After that is approved, make a production release with the same AAB, or with a newer one.

Each later upload needs a higher build number than the one before it. Version 1.0.0 is build 1. The next upload must be build 2 or higher. Ask for help before changing the number in `android/app/build.gradle` (`versionCode` and `versionName`).

## 6. Let GitHub upload the iPhone app

You do not need a Mac. The **iOS** workflow on GitHub compiles the app on every change. That compile does not need Apple secrets, and it is what keeps the project checked.

The same workflow uploads a build to App Store Connect only when all four secrets below are set, and only from the `main` branch (or when you click **Run workflow** on `main`). A pull request never uploads.

Create the app record in section 7 before the first upload, so Apple has a place to put the build. Also register the bundle id:

1. Open https://developer.apple.com/account/resources/identifiers while signed in as Joey Parker.
2. Add an App ID. Use `com.joeyparker.lumina`.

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
2. Generate a team key with **Admin** access. An individual account uses the Account Holder's access.
3. Download the `AuthKey_XXXXXXXX.p8` file. Apple lets you download it **once**. Store it with the Android keystore, in a password manager or on a backup disk.
4. The Key ID is on that row. The Issuer ID is at the top of the same page.
5. Turn the `.p8` file into one line with the same `base64` command as in section 3, and paste that line into `APP_STORE_CONNECT_API_KEY_BASE64`.

If any of the four secrets is missing, the upload is skipped. The compile check still runs, and it stays green.

After the secrets are saved, merge a change to `main`, or open **Actions → iOS → Run workflow**. When the upload step is green, the build shows up in App Store Connect. Processing often takes several minutes.

Encryption: the project already says the app does not use special encryption, so Apple may skip that question. If it asks, answer that you only use the standard encryption built into Apple's system.

The app icon is already inside the Xcode project. A copy for your records is `store-assets/app-store-icon-1024.png`.

## 7. Finish the app in App Store Connect

1. Sign in at https://appstoreconnect.apple.com with Joey Parker's account.
2. Click **My Apps → the plus button → New App**.
3. Platform: iOS. Name: `Lumina`. Primary language: English (U.S.).
4. Bundle ID: `com.joeyparker.lumina`. If it is not in the list, register it in section 6, then refresh this page.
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
17. Select the build GitHub uploaded. If it is still processing, wait until it appears.
18. Click **Add for Review**.

## 8. After it is approved

The website at https://cowboyjoe33.github.io/Lumina/ keeps working. It is the same game. A change merged to `main` updates the website. It does not update the store apps until the Android workflow has a signed file to upload by hand, and the iOS workflow uploads a new build.

The phone apps work with no internet. Scores and stars stay on that phone.
