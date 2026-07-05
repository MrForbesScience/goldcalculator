# Precious Metal Calculator

A static website that estimates the value of a gold or silver item from its weight and purity.
It also calculates a target value and the maximum auction hammer bid after buyer's premium.

It is ready for GitHub Pages. No Node server is required.

## Live Price Sources

The page checks live data every time it loads:

- Gold XAU to GBP: https://latest.currency-api.pages.dev/v1/currencies/xau.json
- Silver XAG to GBP: https://latest.currency-api.pages.dev/v1/currencies/xag.json

The data comes from the Fawaz Ahmed Currency API: https://github.com/fawazahmed0/exchange-api

The API returns XAU and XAG rates in GBP per troy ounce. The calculator converts troy ounces to grams.

## Auction Bid Calculation

The calculator shows:

- Metal value: pure metal weight multiplied by the live GBP per gram price.
- Selected target price: live pure-metal gram price multiplied by the selected carat/purity percentage and target percentage.
- Dropdown prices: each gold carat is shown per gram at 97.5%; each silver purity is shown per gram at 93.5%.
- Price guide: the same target-adjusted per-gram prices are shown in a visible guide below the calculation.
- Gold target: metal value multiplied by 0.975.
- Silver target: metal value multiplied by 0.935.
- Max auction bid: target divided by `1 + buyer premium`.

For example, with a 25% buyer's premium, the max bid is `target / 1.25`.

## Run Locally

Open `index.html` in a browser, or serve the folder with any static file server.

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## GitHub

This folder is ready to commit to a GitHub repository:

```bash
git init
git add .
git commit -m "Initial precious metal calculator"
```

In GitHub, enable Pages from the repository root on your chosen branch.

## Price Refresh

The frontend requests the live metal prices and exchange rate with a cache-busting query string on every page load. The visible "Last checked" time updates after each successful fetch.
