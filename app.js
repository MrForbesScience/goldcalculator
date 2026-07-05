const goldPurities = [
  ["24 carat", 100],
  ["22 carat", 91.6],
  ["21 carat", 87.5],
  ["18 carat", 75],
  ["15 carat", 62.5],
  ["14 carat", 58.5],
  ["10 carat", 41.7],
  ["9 carat", 37.5],
];

const silverPurities = [
  ["Fine silver", 99.9],
  ["Britannia silver", 95.8],
  ["Sterling silver", 92.5],
  ["Coin silver", 90],
  ["800 silver", 80],
];

const state = {
  prices: null,
  metal: "gold",
};

const TROY_OUNCE_IN_GRAMS = 31.1034768;
const PRICE_SOURCE = "https://github.com/fawazahmed0/exchange-api";
const METAL_ENDPOINTS = {
  gold: "https://latest.currency-api.pages.dev/v1/currencies/xau.json",
  silver: "https://latest.currency-api.pages.dev/v1/currencies/xag.json",
};
const TARGET_PERCENTAGES = {
  gold: 97.5,
  silver: 93.5,
};

const formatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const form = document.querySelector("#calculator-form");
const purity = document.querySelector("#purity");
const purityLabel = document.querySelector("#purity-label");
const customPurity = document.querySelector("#custom-purity");
const statusText = document.querySelector("#status");
const refreshButton = document.querySelector("#refresh");
const estimatedValue = document.querySelector("#estimated-value");
const livePrice = document.querySelector("#live-price");
const selectedGramPrice = document.querySelector("#selected-gram-price");
const pureWeight = document.querySelector("#pure-weight");
const purityUsed = document.querySelector("#purity-used");
const targetValue = document.querySelector("#target-value");
const targetLabel = document.querySelector("#target-label");
const maxAuctionBid = document.querySelector("#max-auction-bid");
const premiumUsed = document.querySelector("#premium-used");
const sourceLink = document.querySelector("#source-link");
const lastChecked = document.querySelector("#last-checked");
const priceGuideTitle = document.querySelector("#price-guide-title");
const priceGuide = document.querySelector("#price-guide");

function selectedMetal() {
  return new FormData(form).get("metal");
}

function targetPricePerGram(metal, purityPercent) {
  const price = state.prices?.prices?.[metal]?.pricePerGram;
  const targetPercent = TARGET_PERCENTAGES[metal];

  if (!Number.isFinite(price)) {
    return null;
  }

  return price * (purityPercent / 100) * (targetPercent / 100);
}

function setPurityOptions(metal) {
  const currentValue = purity.value;
  const options = getPurityOptions(metal);
  const targetPercent = TARGET_PERCENTAGES[metal];

  purityLabel.textContent = metal === "gold" ? "Carat" : "Silver purity";
  purity.replaceChildren(
    ...options.map(([label, value]) => {
      const option = document.createElement("option");
      const price = targetPricePerGram(metal, value);

      option.value = String(value);
      option.textContent = Number.isFinite(price)
        ? `${label} (${value}%) - ${formatter.format(price)}/g at ${numberFormatter.format(targetPercent)}%`
        : `${label} (${value}%) - price loading`;
      return option;
    })
  );

  if (Array.from(purity.options).some((option) => option.value === currentValue)) {
    purity.value = currentValue;
  }
}

function getPurityOptions(metal) {
  return metal === "gold" ? goldPurities : silverPurities;
}

function getPurityPercent() {
  const custom = Number(customPurity.value);
  if (customPurity.value !== "" && Number.isFinite(custom)) {
    return Math.max(0, Math.min(custom, 100));
  }

  return Number(purity.value);
}

function getBuyerPremiumPercent() {
  const buyerPremium = Number(document.querySelector("#buyer-premium").value);
  if (!Number.isFinite(buyerPremium)) {
    return 0;
  }

  return Math.max(0, buyerPremium);
}

function calculate() {
  const metal = selectedMetal();
  const weight = Math.max(0, Number(document.querySelector("#weight").value) || 0);
  const purityPercent = getPurityPercent();
  const buyerPremiumPercent = getBuyerPremiumPercent();
  const targetPercent = TARGET_PERCENTAGES[metal];
  const price = state.prices?.prices?.[metal]?.pricePerGram;
  const source = state.prices?.prices?.[metal]?.source;

  setPurityOptions(metal);
  targetLabel.textContent = `${numberFormatter.format(targetPercent)}% target`;
  priceGuideTitle.textContent =
    metal === "gold"
      ? `Gold prices per gram at ${numberFormatter.format(targetPercent)}%`
      : `Silver prices per gram at ${numberFormatter.format(targetPercent)}%`;

  if (source) {
    sourceLink.href = source;
    sourceLink.textContent = "Fawaz Ahmed Currency API";
  }

  if (!Number.isFinite(price)) {
    estimatedValue.textContent = "--";
    livePrice.textContent = "--";
    selectedGramPrice.textContent = "--";
    pureWeight.textContent = "--";
    purityUsed.textContent = `${numberFormatter.format(purityPercent)}%`;
    targetValue.textContent = "--";
    maxAuctionBid.textContent = "--";
    premiumUsed.textContent = `${numberFormatter.format(buyerPremiumPercent)}%`;
    priceGuide.replaceChildren(
      ...getPurityOptions(metal).map(([label]) => {
        const row = document.createElement("div");
        const name = document.createElement("span");
        const value = document.createElement("strong");

        name.textContent = label;
        value.textContent = "--";
        row.append(name, value);
        return row;
      })
    );
    return;
  }

  const pureGrams = weight * (purityPercent / 100);
  const purityAdjustedPrice = price * (purityPercent / 100);
  const targetAdjustedPrice = purityAdjustedPrice * (targetPercent / 100);
  const value = pureGrams * price;
  const target = value * (targetPercent / 100);
  const hammerBid = target / (1 + buyerPremiumPercent / 100);

  estimatedValue.textContent = formatter.format(value);
  livePrice.textContent = `${formatter.format(price)} / gram`;
  selectedGramPrice.textContent = `${formatter.format(targetAdjustedPrice)} / gram`;
  pureWeight.textContent = `${numberFormatter.format(pureGrams)} g`;
  purityUsed.textContent = `${numberFormatter.format(purityPercent)}%`;
  targetValue.textContent = formatter.format(target);
  maxAuctionBid.textContent = formatter.format(hammerBid);
  premiumUsed.textContent = `${numberFormatter.format(buyerPremiumPercent)}%`;
  priceGuide.replaceChildren(
    ...getPurityOptions(metal).map(([label, optionPurity]) => {
      const row = document.createElement("div");
      const name = document.createElement("span");
      const value = document.createElement("strong");
      const adjustedPrice = targetPricePerGram(metal, optionPurity);

      name.textContent = label;
      value.textContent = `${formatter.format(adjustedPrice)} / g`;
      row.append(name, value);
      return row;
    })
  );
}

function updatePriceStatus() {
  if (!state.prices) {
    statusText.textContent = "Fetching live prices...";
    lastChecked.textContent = "Last checked: --";
    return;
  }

  const activeMetal = selectedMetal();
  const activePrice = state.prices.prices?.[activeMetal];
  const fetchedDate = new Date(state.prices.fetchedAt);
  const checkedTime = fetchedDate.toLocaleString([], {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  statusText.textContent = `Live ${activeMetal} price checked`;
  lastChecked.textContent = `Last checked: ${checkedTime}`;
}

async function fetchJson(url) {
  const response = await fetch(`${url}${url.includes("?") ? "&" : "?"}reload=${Date.now()}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Live price source returned HTTP ${response.status}`);
  }

  return response.json();
}

async function fetchLivePrices() {
  const [gold, silver] = await Promise.all([
    fetchJson(METAL_ENDPOINTS.gold),
    fetchJson(METAL_ENDPOINTS.silver),
  ]);

  const goldGbpPerOz = Number(gold?.xau?.gbp);
  const silverGbpPerOz = Number(silver?.xag?.gbp);

  if (!Number.isFinite(goldGbpPerOz) || !Number.isFinite(silverGbpPerOz)) {
    throw new Error("Could not read live gold or silver prices");
  }

  return {
    currency: "GBP",
    unit: "gram",
    fetchedAt: new Date().toISOString(),
    prices: {
      gold: {
        pricePerGram: goldGbpPerOz / TROY_OUNCE_IN_GRAMS,
        source: PRICE_SOURCE,
        sourcePrice: `${goldGbpPerOz} GBP/troy oz`,
        updatedAt: gold.date,
        live: true,
      },
      silver: {
        pricePerGram: silverGbpPerOz / TROY_OUNCE_IN_GRAMS,
        source: PRICE_SOURCE,
        sourcePrice: `${silverGbpPerOz} GBP/troy oz`,
        updatedAt: silver.date,
        live: true,
      },
    },
  };
}

async function refreshPrices() {
  statusText.classList.remove("is-error");
  statusText.textContent = "Fetching live prices...";
  refreshButton.disabled = true;

  try {
    state.prices = await fetchLivePrices();
    updatePriceStatus();
  } catch (error) {
    statusText.textContent = `${error.message}. Please reload or try again shortly.`;
    statusText.classList.add("is-error");
  } finally {
    refreshButton.disabled = false;
    calculate();
  }
}

form.addEventListener("input", () => {
  const metal = selectedMetal();
  if (metal !== state.metal) {
    state.metal = metal;
    setPurityOptions(metal);
    customPurity.value = "";
    updatePriceStatus();
  }

  calculate();
});

refreshButton.addEventListener("click", refreshPrices);

setPurityOptions("gold");
refreshPrices();

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    refreshPrices();
  }
});
