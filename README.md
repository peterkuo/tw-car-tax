# TW Vehicle Tax Pro-Rata Calc (`tw-car-tax`)

> Region Scope: **Taiwan (`TW`) — Class (A) hard law/rate region-restricted app** (`data-region="TW"`).

A static, offline-capable calculator for Taiwan vehicle license tax (使用牌照稅) and highway maintenance / fuel usage fee (公路使用養護安全管理費／原汽車燃料使用費) pro-rata splitting on used car, scooter/motorcycle, private truck, and electric vehicle (EV) transfers.

- Calculates annual taxes by engine displacement (c.c.) or EV motor output (HP / PS) using Ministry of Finance & MOTC Highway Bureau statutory tiers.
- Pro-rates buyer and seller shares by exact calendar days (365 days in common years, 366 days in leap years) with selectable transfer-day ownership.
- Reflects Taiwan's EV license tax exemption through December 31, 2030 and fuel-fee exemption, with an optional toggle to preview statutory horsepower brackets.
- Copy formatted settlement breakdowns, share reproducible parameter links (`#type=...`), and work 100% locally with zero data uploads.

## Disclaimer

For local estimation only; not formal legal or tax advice. Figures follow Taiwan's Vehicle License Tax Act (Art. 6 tables) and MOTC Highway Maintenance (Fuel) Fee schedules. Actual payable amounts follow DMV and local tax office assessment.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/tw-car-tax/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. Both modes work offline using their last complete cached copy.

To keep a fixed snapshot, download its offline HTML via Ctrl+S, ⌘S or **? → Download offline HTML**. Open the saved file in a browser with JavaScript enabled.

For iPhone and iPad, use Safari's Share menu and Add to Home Screen. For Android phones and tablets, open Chrome's menu and choose Install or Add to Home screen.

UI languages: Traditional Chinese (`zh-TW`) and English (`en`), with unsupported locales falling back safely to `en` (Class A region-restricted exemption).

## Version history

Open Help (?) and expand **Version history** while online to open or download earlier releases with isolated preferences.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
