# AdMob setup for Starlight Glow Match

Version 1.2.0 adds Google AdMob interstitial ads.

The web game in a browser does not show ads. Older 1.1.x phone apps also skip ads, because they do not contain the native AdMob plugin.

## IDs in this project

These values are public AdMob IDs, not secrets.

| | Production | Used when |
| --- | --- | --- |
| iOS app ID | `ca-app-pub-4214845276635360~7249231054` | iPhone **Release** builds |
| iOS interstitial "Level break interstitial" | `ca-app-pub-4214845276635360/2215562077` | iPhone **Release** builds |
| Publisher ID | `pub-4214845276635360` | `app-ads.txt` |
| Android app ID | not created yet | Android stays on Google's test app ID |
| Android interstitial | not created yet | Android stays on Google's test unit |

Google sample IDs, used for Debug, development installs, Android, and test-device mode:

| | App ID | Interstitial unit |
| --- | --- | --- |
| iOS | `ca-app-pub-3940256099942544~1458002511` | `ca-app-pub-3940256099942544/4411468910` |
| Android | `ca-app-pub-3940256099942544~3347511713` | `ca-app-pub-3940256099942544/1033173712` |

Where they live:

- `www/ads-config.js` — interstitial units, and the production iOS values
- `ios/App/App.xcodeproj` build setting `ADMOB_APP_ID` — Debug uses the sample app ID, Release uses the real iOS app ID
- `android/app/src/main/res/values/strings.xml` `admob_app_id` — still the sample Android app ID

Do not click ads from a Release iPhone build on your own phone unless that phone is in test-device mode. Debug builds already request sample ads.

## What is still missing

1. Payment details in AdMob so Google can pay out later.
2. Privacy messages in AdMob under **Privacy & messaging**:
   - a GDPR / European regulations message
   - an iOS IDFA explainer message, if you want Google to present the tracking prompt
3. An Android AdMob app and interstitial unit, then paste those IDs into `www/ads-config.js` and `strings.xml`.
4. `app-ads.txt` at the root of the developer website. See below.
5. Confirm whether the AdMob account should stay on Joey's personal Google account or move to Load Link, Inc.

## How often ads show

These defaults live in `www/ads-config.js`:

- Glow Match: no ad until 10 gardens are cleared, then one after every 5th completed garden.
- Stone Stack: one after every 3rd finished round, never during a round.
- At least 3 minutes between any two ads.
- No ads during play, on the first launch, or during the tutorial.

## app-ads.txt

The file contents are:

```
google.com, pub-4214845276635360, DIRECT, f08c47fec0942fa0
```

A copy lives in `www/app-ads.txt`. After this branch is on `main`, that copy is published at:

https://cowboyjoe33.github.io/Lumina/app-ads.txt

AdMob does **not** look there. It reads the hostname of the developer website on the store listing and fetches `/app-ads.txt` at that hostname's root.

The live App Store page currently shows:

- Support URL: `https://cowboyjoe33.github.io/Lumina/`
- Privacy policy: `https://cowboyjoe33.github.io/Lumina/privacy.html`
- No Developer Website / Marketing URL on the public page

`https://cowboyjoe33.github.io/` and `https://cowboyjoe33.github.io/app-ads.txt` both return 404 today. There is no user site at the domain root.

Cleanest fix, which needs Joey's approval before anyone creates a repo:

1. Create a public GitHub repository named `Cowboyjoe33.github.io`.
2. Put the same `app-ads.txt` line at the root of that repo and turn on GitHub Pages.
3. In App Store Connect, set **Marketing URL** to `https://cowboyjoe33.github.io/` for version 1.2.0. Support URL can stay `https://cowboyjoe33.github.io/Lumina/`.
4. After the file is live at `https://cowboyjoe33.github.io/app-ads.txt`, ask AdMob to check for updates.

Changing only the Lumina project cannot publish a file at the domain root. Do not create the user-site repo until Joey says to.

## Store privacy labels

Ads change the old "Data Not Collected" answers. The checklist is in the 1.2.0 pull request and in `PUBLISHING.md`.
