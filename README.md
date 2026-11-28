## 💜 Referral Link Inserter
[![IDE: VS Code](https://img.shields.io/badge/IDE-VS_Code-blueviolet?logo=visual-studio-code)](https://code.visualstudio.com/)
[![Style: XO Linter](https://img.shields.io/badge/linter-xo-blueviolet)](https://github.com/xojs/xo)
[![License: MIT](https://img.shields.io/badge/License-MIT-mediumpurple.svg)](https://opensource.org/licenses/MIT)

This Chrome extension adds the Monzonline affiliate tag to the open Amazon page when you click its icon. It never acts on its own and never replaces a tag that is already in the address.

Since 1.2.0 tagging is user triggered: automatic tagging on every page view conflicts with the Chrome Web Store affiliate policy (user action and disclosure required) and with the Amazon Associates rules on client-side software. The successor project is the AI-Shopping-Assistent (price comparison on click).

### 🛠 Installation

To install the extension:

- Chrome: https://chromewebstore.google.com/detail/mgbffadhcogicidabjfkdcnplapdgghf
- Firefox: https://addons.mozilla.org/firefox/addon/monzonline-affiliate-tag/

Alternatively, you can:

- Download the latest relase
- Unzip the zip folder `referral-link-inserter.zip`.
- Navigate to `chrome://extensions` in your browser
- Click "Load unpacked extension" and select the unzipped folder

### 💰 Features

Click the extension icon on an Amazon search or product page to reload it with the affiliate ID.<br>
You'll start earning commissions on your referrals.

### ⚙️ Configuration

The extension options page allows you to configure your affiliate IDs for each supported site.

To open the options page:

- Right-click on the extension icon and select "Options"
  
  or

- Navigate to `chrome://extensions` and click "Options"

### 🚫 Limitations

This extension may not be suitable for everyone due to several limitations associated with the Amazon Affiliate Program and other factors:

- **Personal and Shared Orders:** Commissions are not provided for personal orders or orders made through one's own affiliate link. Additionally, commissions are not earned on orders placed through affiliate links that have been shared with friends or publicly distributed outside of personal websites or social media channels managed by the affiliate.
- **Geographical Restrictions:** Residents of certain states or countries where the Amazon Affiliate Program is not supported cannot earn commissions.
- **Browser Compatibility:** The extension is currently only available for Google Chrome and Firefox, limiting users of other browsers such as Safari or Edge.
- **Product Eligibility:** Not all products on Amazon are eligible for affiliate commissions, with some categories or specific products excluded from the program.
- **Ad Blockers:** The functionality of the extension can be compromised by ad blockers, which may interfere with the insertion and tracking of affiliate links.
- **Returned or Cancelled Orders:** Commissions can be revoked if the customer returns or cancels the order, affecting potential earnings.

Users should review the Amazon Affiliate Program’s terms and conditions to fully understand these limitations and ensure compliance.

### 💡 TODO

- [x] Add unit tests
- [x] Add Firefox support

### 🚀 Release

Chrome releases go through the Chrome Web Store API v2 (v1.1 was shut down on 2026-10-15), so no browser is needed:

```sh
npm run zip            # builds releases/<date>_v<version>_chrome_monzonline-inserter.zip
npm run store:status   # published and submitted revision with state and version
npm run store:publish  # uploads the newest zip for package.json's version and submits it for review
```

`store:publish` uses `DEFAULT_PUBLISH`, so the version goes live automatically once the review passes. It does nothing if that version is already live or already in review.

One-time setup (credentials live in `.env`, which is gitignored):

1. Google Cloud Console: create a project, enable "Chrome Web Store API".
2. OAuth consent screen: type External, add your own Google account as a test user.
3. Credentials: create an OAuth client of type "Web application" with redirect URI `https://developers.google.com/oauthplayground`.
4. https://developers.google.com/oauthplayground: gear icon, "Use your own OAuth credentials", enter client ID and secret. Scope `https://www.googleapis.com/auth/chromewebstore`, "Authorize APIs" with the account that owns the item, then "Exchange authorization code for tokens".
5. `cp .env.example .env` and fill in client ID, secret and refresh token.

Publishing the OAuth consent screen to "In production" keeps the refresh token from expiring after 7 days.

### 🤝 Contributing

Pull requests are welcome! Feel free to open issues for any bugs or ideas.

### 📄 License

This project is licensed under the MIT License - see [LICENSE.md](LICENSE.md) for details.
