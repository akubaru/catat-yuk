# Catat Yuk

[Bahasa Indonesia](README.id.md)

An expense tracker that reads your bank screenshots right on your phone. Pick a screenshot, check what it found, save. No account, no server, no ads. ("Catat yuk" is Indonesian for "let's note it down".)

## Get the app

| | Android app | Web app |
|---|---|---|
| Get it | **[Download the APK](https://github.com/akubaru/catat-yuk/releases/latest)** | **[Open in the browser](https://akubaru.github.io/catat-yuk/)** |
| Needs | Android 10 or newer | A recent browser, best in Chrome on Android |
| Internet | No internet permission at all | Only to load the app, then it works offline |
| Google Sheets | No | Optional |
| Updates | By hand, or with Obtainium | By itself |

- **Install the APK:** open the downloaded file and allow your browser to install apps. Android may show extra steps, because the developer [isn't registered with Google](https://developer.android.com/developer-verification).
- **Update with [Obtainium](https://github.com/ImranR98/Obtainium):** choose *Add App* and paste `https://github.com/akubaru/catat-yuk`.
- **Install the web app:** choose *Add to Home screen* from the Chrome menu.
- **Move from the web app to the Android app:** save a backup in the web app under Settings, then open that file in the Android app. The two don't sync, so keep logging in only one of them.

The interface is in Indonesian and English.

## What it does

- **Reads bank screenshots:** transaction history, transfers, and QRIS payments, several at once, and skips what you already logged.
- **Scans paper receipts:** finds the paper in the photo, reads the total and the items, and matches it with the bank entry later so nothing is counted twice.
- **Quick entry:** type `coffee 25000, parking 5000` and both are logged.
- **Budgets:** monthly limits per category, a daily allowance, recurring bills, savings goals, cash on hand, and a comparison with the previous period.
- **Backups:** to a file, to a passphrase-locked file, or automatically to a folder on your phone where the browser supports it.
- **Excel:** save spending, savings, receipt items, and monthly budgets as an `.xlsx` file on your phone, edit it, and open it in the app again.
- **Google Sheets (optional):** send entries to a sheet in your own Google account.

It is made for Indonesia: amounts are in rupiah, and screenshot reading is built around Indonesian bank apps, BCA first. Other layouts may work less well.

## Your data

- Entries are stored on your phone, inside the browser or the Android app. **Clearing the browser's data or uninstalling the app deletes them, so keep a backup.**
- Images are read on the phone and never uploaded. The app doesn't keep them.
- The web app may connect only to Google Apps Script, and does so only after you connect a sheet. The browser enforces this through a Content Security Policy.
- Searching a shop name on Google happens only when you tap it.

Always check the result before saving. Text recognition makes mistakes, and unclear amounts are flagged.

## Connecting a Google Sheet

Follow the steps in the app under Settings. You deploy a small script in your own Google account, then connect the phone with a one-time code. Anyone without a connected phone's key is refused.

## Hosting your own copy

Use a GitHub account, or a domain, that hosts **nothing else** on Pages. All Pages sites of one account share the origin `https://<account>.github.io`, and browser storage is shared per origin, not per folder. Any other page there could read the entries and the key to the sheet.

If another site was already live, turn it off, run `resetKunci` and then `kodeSambung` in the Apps Script editor, and reconnect the phone.

## Development

```sh
cd _source
npm ci
npm run build
npm test
```

The Android app in `_source/android` wraps the same page and has no internet permission. After `npm run build`, run `./gradlew assembleDebug` there; it needs JDK 21 and the Android SDK. That builds two variants: `polos` is the released app, and `cloud` (still in testing) adds internet access for Google Sheets only.

`index.html` and `sw.js` in the root are build output, the source is in `_source/`. Names and comments inside the code are in Indonesian.

## Contributing

Pull requests are welcome. For anything bigger than a fix, open an issue first. Every pull request is reviewed before merging, so please:

- keep it to one change, with all tests passing
- add no trackers, ads, or connections to other servers
- keep entries saved by older versions readable
- use made-up data in code, tests, issues, and pull requests. This repo is public, so don't post your own screenshots or amounts here. (In the app itself, real data is fine: it stays on your phone unless you connect a Google Sheet.)

## Licence

[GPL-3.0](LICENSE). You may use, change, and share it. If you share a changed version, its source must be open under the same licence. There is no warranty.

Work by others is listed in [THIRD-PARTY.md](THIRD-PARTY.md).
