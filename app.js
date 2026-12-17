(() => {
    "use strict";

    // DevEx Official Rates (USD per 1 Earned Robux)
    const DEVEX_RATES = {
        new: {
            id: "new",
            label: "New DevEx Rate",
            shortLabel: "New ($0.0038)",
            rate: 0.0038,
            desc: "Standard rate for Robux earned on/after Sept 5, 2025"
        },
        old: {
            id: "old",
            label: "Old DevEx Rate",
            shortLabel: "Old ($0.0035)",
            rate: 0.0035,
            desc: "Legacy rate for Robux earned before Sept 5, 2025"
        },
        us18: {
            id: "us18",
            label: "U.S. 18+ DevEx Rate",
            shortLabel: "U.S. 18+ ($0.0054)",
            rate: 0.0054,
            desc: "Qualifying purchases by verified 18+ U.S. players (June 8, 2026+)"
        }
    };

    const MIN_DEVEX_ROBUX = 30000;

    // Supported Currencies with reliable offline fallback rates (per 1 USD)
    const CURRENCIES = [
        { code: "USD", name: "US Dollar", symbol: "$", decimals: 2, fallbackRate: 1.00 },
        { code: "EUR", name: "Euro", symbol: "€", decimals: 2, fallbackRate: 0.92 },
        { code: "GBP", name: "British Pound", symbol: "£", decimals: 2, fallbackRate: 0.79 },
        { code: "CAD", name: "Canadian Dollar", symbol: "C$", decimals: 2, fallbackRate: 1.38 },
        { code: "AUD", name: "Australian Dollar", symbol: "A$", decimals: 2, fallbackRate: 1.53 },
        { code: "PHP", name: "Philippine Peso", symbol: "₱", decimals: 2, fallbackRate: 58.0 },
        { code: "JPY", name: "Japanese Yen", symbol: "¥", decimals: 0, fallbackRate: 152.0 },
        { code: "SGD", name: "Singapore Dollar", symbol: "S$", decimals: 2, fallbackRate: 1.34 },
        { code: "MYR", name: "Malaysian Ringgit", symbol: "RM", decimals: 2, fallbackRate: 4.45 },
        { code: "BRL", name: "Brazilian Real", symbol: "R$", decimals: 2, fallbackRate: 5.75 },
        { code: "MXN", name: "Mexican Peso", symbol: "MX$", decimals: 2, fallbackRate: 20.0 },
        { code: "INR", name: "Indian Rupee", symbol: "₹", decimals: 2, fallbackRate: 84.5 },
        { code: "KRW", name: "South Korean Won", symbol: "₩", decimals: 0, fallbackRate: 1380.0 },
        { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp", decimals: 0, fallbackRate: 15800.0 },
        { code: "PLN", name: "Polish Złoty", symbol: "zł", decimals: 2, fallbackRate: 4.02 },
        { code: "SEK", name: "Swedish Krona", symbol: "kr", decimals: 2, fallbackRate: 10.75 },
        { code: "NOK", name: "Norwegian Krone", symbol: "kr", decimals: 2, fallbackRate: 11.0 },
        { code: "DKK", name: "Danish Krone", symbol: "kr", decimals: 2, fallbackRate: 6.88 },
        { code: "CHF", name: "Swiss Franc", symbol: "CHF ", decimals: 2, fallbackRate: 0.88 },
        { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$", decimals: 2, fallbackRate: 1.68 },
        { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$", decimals: 2, fallbackRate: 7.78 },
        { code: "TWD", name: "New Taiwan Dollar", symbol: "NT$", decimals: 2, fallbackRate: 32.3 },
        { code: "THB", name: "Thai Baht", symbol: "฿", decimals: 2, fallbackRate: 34.5 },
        { code: "VND", name: "Vietnamese Dong", symbol: "₫", decimals: 0, fallbackRate: 25300.0 },
        { code: "TRY", name: "Turkish Lira", symbol: "₺", decimals: 2, fallbackRate: 35.0 },
        { code: "AED", name: "UAE Dirham", symbol: "AED ", decimals: 2, fallbackRate: 3.67 },
        { code: "ZAR", name: "South African Rand", symbol: "R", decimals: 2, fallbackRate: 18.1 }
    ];

    // Tipalti Payout Methods for Roblox DevEx
    const TIPALTI_METHODS = {
        echeck: {
            id: "echeck",
            name: "eCheck / Local Bank Transfer (Global ACH / SEPA)",
            flatFeeUSD: 5.00,
            percentFee: 0,
            percentCapUSD: null,
            defaultFxFeeNonUSD: 2.5,
            note: "Local bank clearing via Tipalti. Typical fee ~$5 USD plus 1.9%–3.1% FX markup for non-USD currencies."
        },
        ach: {
            id: "ach",
            name: "Direct Deposit / ACH (US Bank)",
            flatFeeUSD: 1.00,
            percentFee: 0,
            percentCapUSD: null,
            defaultFxFeeNonUSD: 2.5,
            note: "Domestic US ACH bank transfer (~$1 USD flat fee, 0% FX for USD accounts)."
        },
        wire_intl_local: {
            id: "wire_intl_local",
            name: "Wire Transfer — International (Local Currency)",
            flatFeeUSD: 15.00,
            percentFee: 0,
            percentCapUSD: null,
            defaultFxFeeNonUSD: 2.5,
            note: "International bank wire converted to local currency (~$13–$15 USD flat fee + 1.9%–3.1% Tipalti FX fee)."
        },
        wire_intl_usd: {
            id: "wire_intl_usd",
            name: "Wire Transfer — International (USD)",
            flatFeeUSD: 20.00,
            percentFee: 0,
            percentCapUSD: null,
            defaultFxFeeNonUSD: 0,
            note: "International wire sent in USD (~$20–$26 USD flat fee, 0% Tipalti FX; intermediary/receiving bank fees may apply)."
        },
        wire_us: {
            id: "wire_us",
            name: "Wire Transfer — Domestic (US)",
            flatFeeUSD: 15.00,
            percentFee: 0,
            percentCapUSD: null,
            defaultFxFeeNonUSD: 0,
            note: "Domestic US Fedwire (~$15 USD flat fee, 0% FX)."
        },
        paypal: {
            id: "paypal",
            name: "PayPal",
            flatFeeUSD: 0.50,
            percentFee: 2.0,
            percentCapUSD: 21.00,
            defaultFxFeeNonUSD: 3.0,
            note: "Tipalti PayPal handoff (~$0.50 + 2% capped around $21 USD) plus ~3% FX conversion fee if converting from USD."
        },
        check: {
            id: "check",
            name: "Paper Check",
            flatFeeUSD: 1.99,
            percentFee: 0,
            percentCapUSD: null,
            defaultFxFeeNonUSD: 0,
            note: "Physical USD check mailed via postal service (~$1.99 USD flat fee)."
        },
        none: {
            id: "none",
            name: "None (Gross Payout / No Tipalti Fees)",
            flatFeeUSD: 0.00,
            percentFee: 0,
            percentCapUSD: null,
            defaultFxFeeNonUSD: 0,
            note: "Preview gross DevEx payout with zero transfer or FX fees."
        }
    };

    // Common IRS W-8BEN / W-9 Royalty Tax Treaty Presets
    const TAX_TREATY_PRESETS = [
        { label: "Country preset...", pct: null },
        { label: "United States (W-9) — 0%", pct: 0 },
        { label: "United Kingdom (W-8BEN Treaty) — 0%", pct: 0 },
        { label: "Canada (W-8BEN Treaty) — 0%", pct: 0 },
        { label: "Germany / France / Netherlands / Sweden — 0%", pct: 0 },
        { label: "Japan (W-8BEN Treaty) — 0%", pct: 0 },
        { label: "Australia / New Zealand / Spain / Italy — 5%", pct: 5 },
        { label: "South Korea / China / Mexico / Poland / Indonesia — 10%", pct: 10 },
        { label: "Philippines / India / Turkey — 15%", pct: 15 },
        { label: "No Tax Treaty / Default W-8BEN (BR, SG, MY, HK, TW, VN, etc.) — 30%", pct: 30 }
    ];

    const STORAGE_KEY = "robux_devex_mp_calc_v2";
    const FX_CACHE_KEY = "robux_calc_fx_rates_v1";
    const FX_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

    // Application State
    const state = {
        activeTab: "devex",
        currency: "USD",
        fxRates: {},
        fxSource: "fallback",
        fxUpdatedAt: null,
        devexRobux: 100000,
        devexRateId: "new",
        payoutMethodId: "echeck",
        customFlatFeeUSD: null,
        customFxFeePct: null,
        taxTreatyPct: 0,
        mpPrice: 1000,
        mpQty: 1,
        mpApplyDevexDeductions: false,
        goalAmount: 1000,
        earnInputMode: "currency",
        earnAmount: 10000,
        earnRobux: 1000000,
        earnCutPct: 50,
        earnBeforeFee: false
    };

    // Initialize fallback FX map
    CURRENCIES.forEach((c) => {
        state.fxRates[c.code] = c.fallbackRate;
    });

    // DOM References
    const el = {};

    function cacheElements() {
        const ids = [
            "global-currency",
            "fx-dot",
            "fx-status-text",
            "tab-btn-devex",
            "tab-btn-marketplace",
            "tab-btn-goal",
            "tab-btn-earn",
            "panel-devex",
            "panel-marketplace",
            "panel-goal",
            "panel-earn",
            // DevEx inputs
            "devex-robux",
            "devex-min-warning",
            "devex-fee-warning",
            "rate-check-new",
            "rate-check-old",
            "rate-check-us18",
            "rate-opt-new",
            "rate-opt-old",
            "rate-opt-us18",
            "tipalti-method",
            "tipalti-method-note",
            "tipalti-flat-fee",
            "tipalti-fx-fee",
            "tipalti-fx-hint",
            "tipalti-reset-btn",
            "tax-treaty-preset",
            "tax-treaty-pct",
            // DevEx outputs
            "devex-net-local",
            "devex-net-usd",
            "devex-retention",
            "bd-gross-label",
            "bd-gross",
            "bd-tax-label",
            "bd-tax",
            "bd-transfer-label",
            "bd-transfer",
            "bd-fx-label",
            "bd-fx",
            "bd-net-label",
            "bd-net",
            "bd-eff-rate",
            "bd-actual-take",
            "bd-tax-offset",
            "cmp-old-val",
            "cmp-old-sub",
            "cmp-new-val",
            "cmp-new-sub",
            "cmp-us18-val",
            "cmp-us18-sub",
            "cmp-chip-old",
            "cmp-chip-new",
            "cmp-chip-us18",
            // Marketplace inputs
            "mp-price",
            "mp-qty",
            "mp-rate-select",
            "mp-apply-deductions",
            // Marketplace outputs (Premium)
            "mp-prem-robux",
            "mp-prem-robux-sub",
            "mp-prem-fee",
            "mp-prem-local",
            "mp-prem-local-label",
            "mp-prem-usd",
            "mp-prem-usd-label",
            "mp-prem-upsell",
            "mp-prem-sales-min",
            "mp-prem-send-btn",
            // Marketplace outputs (Non-Premium)
            "mp-nonprem-robux",
            "mp-nonprem-robux-sub",
            "mp-nonprem-fee",
            "mp-nonprem-local",
            "mp-nonprem-local-label",
            "mp-nonprem-usd",
            "mp-nonprem-usd-label",
            "mp-nonprem-upsell",
            "mp-nonprem-sales-min",
            "mp-nonprem-send-btn",
            // Target Payout inputs
            "goal-amount",
            "goal-amount-label",
            "goal-amount-prefix",
            "goal-rate-select",
            "goal-tax-pct",
            "goal-edit-fees-btn",
            "goal-fees-summary-text",
            // Target Payout outputs
            "goal-robux",
            "goal-gross-sub",
            "goal-payout-sub",
            "goal-min-warning",
            "goal-min-warning-text",
            "goal-unreachable-warning",
            "goal-bd-target-label",
            "goal-bd-target",
            "goal-bd-rate-label",
            "goal-bd-rate",
            "goal-bd-fx-rate",
            "goal-bd-gross-label",
            "goal-bd-gross",
            "goal-bd-tax-label",
            "goal-bd-tax",
            "goal-bd-transfer-label",
            "goal-bd-transfer",
            "goal-bd-fx-label",
            "goal-bd-fx",
            "goal-bd-net-label",
            "goal-bd-net",
            "goal-bd-over",
            "goal-bd-tax-robux",
            "goal-cmp-chip-old",
            "goal-cmp-chip-new",
            "goal-cmp-chip-us18",
            "goal-cmp-old-val",
            "goal-cmp-new-val",
            "goal-cmp-us18-val",
            "goal-send-btn",
            // Game Earnings inputs
            "earn-amount",
            "earn-amount-label",
            "earn-amount-hint",
            "earn-prefix-currency",
            "earn-prefix-robux",
            "earn-presets-currency",
            "earn-presets-robux",
            "earn-before-fee",
            "earn-cut-pct",
            "earn-rate-select",
            "earn-tax-pct",
            "earn-edit-fees-btn",
            "earn-fees-summary-text",
            // Game Earnings outputs
            "earn-net-local",
            "earn-share-sub",
            "earn-gross-sub",
            "earn-min-warning",
            "earn-min-warning-text",
            "earn-fee-warning",
            "earn-bd-spend-row",
            "earn-bd-spend",
            "earn-bd-market-row",
            "earn-bd-market",
            "earn-bd-game",
            "earn-bd-others-label",
            "earn-bd-others",
            "earn-bd-share-label",
            "earn-bd-share",
            "earn-bd-rate-label",
            "earn-bd-rate",
            "earn-bd-gross-label",
            "earn-bd-gross",
            "earn-bd-tax-label",
            "earn-bd-tax",
            "earn-bd-transfer-label",
            "earn-bd-transfer",
            "earn-bd-fx-label",
            "earn-bd-fx",
            "earn-bd-net-label",
            "earn-bd-net",
            "earn-bd-retention",
            "earn-cmp-title",
            "earn-cmp-chip-old",
            "earn-cmp-chip-new",
            "earn-cmp-chip-us18",
            "earn-cmp-old-val",
            "earn-cmp-new-val",
            "earn-cmp-us18-val",
            "earn-send-btn"
        ];
        ids.forEach((id) => {
            el[id] = document.getElementById(id);
        });
    }

    // Helpers
    function getCurrencyMeta(code) {
        return CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
    }

    function getExchangeRate(code) {
        return state.fxRates[code] || getCurrencyMeta(code).fallbackRate || 1;
    }

    function clamp(val, min, max) {
        if (!Number.isFinite(val)) return min;
        return Math.min(max, Math.max(min, val));
    }

    function formatNumber(num, decimals = 0) {
        if (!Number.isFinite(num)) return "0";
        return num.toLocaleString("en-US", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        });
    }

    function formatCurrency(amount, currencyCode, forceDecimals = null) {
        const meta = getCurrencyMeta(currencyCode);
        const dec = forceDecimals !== null ? forceDecimals : meta.decimals;
        const safeAmount = Number.isFinite(amount) ? amount : 0;
        const sign = safeAmount < 0 ? "-" : "";
        const abs = Math.abs(safeAmount);
        return `${sign}${meta.symbol}${formatNumber(abs, dec)}`;
    }

    function getDefaultFlatFeeUSD() {
        return TIPALTI_METHODS[state.payoutMethodId].flatFeeUSD;
    }

    function getDefaultFxFeePct() {
        if (state.currency === "USD") return 0;
        return TIPALTI_METHODS[state.payoutMethodId].defaultFxFeeNonUSD;
    }

    function getEffectiveFlatFeeUSD() {
        return state.customFlatFeeUSD !== null ? state.customFlatFeeUSD : getDefaultFlatFeeUSD();
    }

    function getEffectiveFxFeePct() {
        return state.customFxFeePct !== null ? state.customFxFeePct : getDefaultFxFeePct();
    }

    // Core DevEx calculation (reused by all tabs)
    // `overrides` can swap the DevEx rate tier ({ rateId }) or the withholding % ({ taxPct }) without touching state.
    // `overrides.grossUSD` sets an exact gross amount instead of Robux × rate (used when earnings are typed as money).
    function calculateDevEx(robuxAmount, applyDeductions = true, overrides = {}) {
        const robux = Math.max(0, Math.floor(Number(robuxAmount) || 0));
        const rateObj = DEVEX_RATES[overrides.rateId || state.devexRateId] || DEVEX_RATES.new;
        const method = TIPALTI_METHODS[state.payoutMethodId] || TIPALTI_METHODS.echeck;
        const exRate = getExchangeRate(state.currency);

        const grossUSD = overrides.grossUSD !== undefined
            ? Math.max(0, Number(overrides.grossUSD) || 0)
            : robux * rateObj.rate;
        const grossLocal = grossUSD * exRate;

        if (!applyDeductions || grossUSD === 0) {
            return {
                robux,
                rateObj,
                method,
                exRate,
                grossUSD,
                grossLocal,
                taxPct: 0,
                taxUSD: 0,
                flatFeeUSD: 0,
                varFeeUSD: 0,
                nominalTransferFeeUSD: 0,
                transferFeeUSD: 0,
                fxFeePct: 0,
                fxFeeUSD: 0,
                netUSD: grossUSD,
                netLocal: grossLocal,
                retentionPct: robux > 0 ? 100 : 0,
                feesExceedPayout: false,
                effectiveRateUSD: robux > 0 ? rateObj.rate : 0,
                actualTakeRobux: robux,
                taxOffsetRobux: 0
            };
        }

        const taxPct = clamp(Number(overrides.taxPct !== undefined ? overrides.taxPct : state.taxTreatyPct) || 0, 0, 100);
        const taxUSD = grossUSD * (taxPct / 100);
        const afterTaxUSD = Math.max(0, grossUSD - taxUSD);

        const flatFeeUSD = clamp(Number(getEffectiveFlatFeeUSD()) || 0, 0, 10000);
        let varFeeUSD = afterTaxUSD * (method.percentFee / 100);
        if (method.percentCapUSD !== null) {
            varFeeUSD = Math.min(varFeeUSD, method.percentCapUSD);
        }
        const nominalTransferFeeUSD = flatFeeUSD + varFeeUSD;
        const feesExceedPayout = nominalTransferFeeUSD > afterTaxUSD;
        const transferFeeUSD = Math.min(afterTaxUSD, nominalTransferFeeUSD);
        const afterTransferUSD = Math.max(0, afterTaxUSD - nominalTransferFeeUSD);

        const fxFeePct = clamp(Number(getEffectiveFxFeePct()) || 0, 0, 100);
        const fxFeeUSD = afterTransferUSD * (fxFeePct / 100);
        const netUSD = Math.max(0, afterTransferUSD - fxFeeUSD);
        const netLocal = netUSD * exRate;

        // Robux-equivalent actually kept: net payout valued back at the gross DevEx rate
        const actualTakeRobux = Math.floor(netUSD / rateObj.rate);

        // Extra Robux needed so the after-tax amount equals the untaxed gross.
        // Tipalti fees only depend on the after-tax amount, so matching it also matches the net payout.
        // R * t / (100 - t), rounded up to a whole Robux; unreachable at 100% withholding.
        const taxOffsetRobux = taxPct >= 100
            ? Infinity
            : Math.ceil((robux * taxPct) / (100 - taxPct));

        return {
            robux,
            rateObj,
            method,
            exRate,
            grossUSD,
            grossLocal,
            taxPct,
            taxUSD,
            flatFeeUSD,
            varFeeUSD,
            nominalTransferFeeUSD,
            transferFeeUSD,
            fxFeePct,
            fxFeeUSD,
            netUSD,
            netLocal,
            retentionPct: grossUSD > 0 ? (netUSD / grossUSD) * 100 : 0,
            feesExceedPayout,
            effectiveRateUSD: robux > 0 ? netUSD / robux : 0,
            actualTakeRobux,
            taxOffsetRobux
        };
    }

    // Reverse DevEx calculation: fewest Earned Robux whose net payout reaches `targetLocal` (in the selected currency).
    // Undoes the forward steps in reverse order: FX fee, Tipalti transfer fee (flat + capped %), withholding tax, DevEx rate.
    function calculateRobuxForTarget(targetLocal, overrides = {}) {
        const target = Math.max(0, Number(targetLocal) || 0);
        const rateObj = DEVEX_RATES[overrides.rateId || state.devexRateId] || DEVEX_RATES.new;
        const method = TIPALTI_METHODS[state.payoutMethodId] || TIPALTI_METHODS.echeck;
        const exRate = getExchangeRate(state.currency);
        const taxPct = clamp(Number(overrides.taxPct !== undefined ? overrides.taxPct : state.taxTreatyPct) || 0, 0, 100);
        const flatFeeUSD = clamp(Number(getEffectiveFlatFeeUSD()) || 0, 0, 10000);
        const fxFeePct = clamp(Number(getEffectiveFxFeePct()) || 0, 0, 100);
        const calcOverrides = { rateId: rateObj.id, taxPct };

        if (target === 0) {
            return { target, reachable: true, robux: 0, result: calculateDevEx(0, true, calcOverrides) };
        }
        if (taxPct >= 100 || fxFeePct >= 100 || method.percentFee >= 100) {
            return { target, reachable: false, robux: Infinity, result: null };
        }

        // 1. Before the FX fee: net = afterTransfer × (1 − fx%)
        const netUSD = target / exRate;
        const afterTransferUSD = netUSD / (1 - fxFeePct / 100);

        // 2. Before the Tipalti fee: afterTransfer = afterTax − flat − min(afterTax × p%, cap)
        const pct = method.percentFee / 100;
        let afterTaxUSD = (afterTransferUSD + flatFeeUSD) / (1 - pct);
        if (method.percentCapUSD !== null && afterTaxUSD * pct > method.percentCapUSD) {
            afterTaxUSD = afterTransferUSD + flatFeeUSD + method.percentCapUSD;
        }

        // 3. Before withholding: afterTax = gross × (1 − t%)
        const grossUSD = afterTaxUSD / (1 - taxPct / 100);

        // 4. Robux at the DevEx rate, rounded up to a whole Robux
        let robux = Math.max(1, Math.ceil(grossUSD / rateObj.rate));

        // Settle floating-point drift against the forward calculation so the result is the exact minimum
        const tolerance = target * 1e-12;
        const meetsTarget = (r) => calculateDevEx(r, true, calcOverrides).netLocal >= target - tolerance;
        for (let i = 0; i < 10 && !meetsTarget(robux); i++) robux++;
        for (let i = 0; i < 10 && robux > 1 && meetsTarget(robux - 1); i++) robux--;

        return { target, reachable: true, robux, result: calculateDevEx(robux, true, calcOverrides) };
    }

    // Whole Robux of `robux` at a `pct` cut, floored like Roblox splits.
    // Snaps float drift (e.g. 300,000 × 33.33 / 100 landing a hair under 99,990) to the intended whole number.
    function cutShare(robux, pct) {
        const raw = (robux * pct) / 100;
        const nearest = Math.round(raw);
        return Math.abs(raw - nearest) <= raw * 1e-13 ? nearest : Math.floor(raw);
    }

    // Game earnings split by a profit cut, then cashed out through DevEx.
    // Robux mode works in whole Robux (Roblox floors every split). Currency mode treats the typed amount
    // as the earnings' DevEx value in the selected currency and keeps the money exact (Robux shown as ≈).
    function calculateGameEarnings(overrides = {}) {
        const rateObj = DEVEX_RATES[overrides.rateId || state.devexRateId] || DEVEX_RATES.new;
        const exRate = getExchangeRate(state.currency);
        const cutPct = clamp(Number(state.earnCutPct) || 0, 0, 100);
        const beforeFee = state.earnBeforeFee;
        const isCurrency = state.earnInputMode === "currency";
        const calcOverrides = { rateId: rateObj.id };

        let inputRobux, gameRobux, shareRobux, inputUSD, gameUSD, shareUSD, result;

        if (isCurrency) {
            inputUSD = Math.max(0, Number(state.earnAmount) || 0) / exRate;
            gameUSD = beforeFee ? inputUSD * 0.7 : inputUSD;
            shareUSD = gameUSD * (cutPct / 100);
            inputRobux = inputUSD / rateObj.rate;
            gameRobux = gameUSD / rateObj.rate;
            shareRobux = shareUSD / rateObj.rate;
            result = calculateDevEx(Math.round(shareRobux), true, { ...calcOverrides, grossUSD: shareUSD });
        } else {
            inputRobux = Math.max(0, Math.floor(Number(state.earnRobux) || 0));
            // Integer-safe Roblox floor math, same as the Marketplace tab
            gameRobux = beforeFee ? Math.floor((inputRobux * 70) / 100) : inputRobux;
            shareRobux = cutShare(gameRobux, cutPct);
            inputUSD = inputRobux * rateObj.rate;
            gameUSD = gameRobux * rateObj.rate;
            shareUSD = shareRobux * rateObj.rate;
            result = calculateDevEx(shareRobux, true, calcOverrides);
        }

        // Smallest game earnings (in the same unit as the input) whose share reaches the DevEx minimum
        let minInput = Infinity;
        if (cutPct > 0) {
            if (isCurrency) {
                const minShareUSD = MIN_DEVEX_ROBUX * rateObj.rate;
                const minGameUSD = minShareUSD / (cutPct / 100);
                minInput = (beforeFee ? minGameUSD / 0.7 : minGameUSD) * exRate;
            } else {
                let g = Math.ceil((MIN_DEVEX_ROBUX * 100) / cutPct - 1e-9);
                while (cutShare(g, cutPct) < MIN_DEVEX_ROBUX) g++;
                while (g > 0 && cutShare(g - 1, cutPct) >= MIN_DEVEX_ROBUX) g--;
                let spend = beforeFee ? Math.ceil((g * 100) / 70) : g;
                if (beforeFee) {
                    while (Math.floor((spend * 70) / 100) < g) spend++;
                    while (spend > 0 && Math.floor(((spend - 1) * 70) / 100) >= g) spend--;
                }
                minInput = spend;
            }
        }

        return {
            isCurrency,
            beforeFee,
            cutPct,
            rateObj,
            exRate,
            inputRobux,
            gameRobux,
            shareRobux,
            othersRobux: gameRobux - shareRobux,
            marketFeeRobux: inputRobux - gameRobux,
            inputUSD,
            gameUSD,
            shareUSD,
            othersUSD: gameUSD - shareUSD,
            marketFeeUSD: inputUSD - gameUSD,
            // Relative tolerance so an amount typed at exactly the minimum isn't flagged by float drift
            belowMin: shareRobux > 0 && shareRobux < MIN_DEVEX_ROBUX * (1 - 1e-9),
            minInput,
            result
        };
    }

    // Persistence
    function saveState() {
        try {
            const payload = {
                activeTab: state.activeTab,
                currency: state.currency,
                devexRobux: state.devexRobux,
                devexRateId: state.devexRateId,
                payoutMethodId: state.payoutMethodId,
                customFlatFeeUSD: state.customFlatFeeUSD,
                customFxFeePct: state.customFxFeePct,
                taxTreatyPct: state.taxTreatyPct,
                mpPrice: state.mpPrice,
                mpQty: state.mpQty,
                mpApplyDevexDeductions: state.mpApplyDevexDeductions,
                goalAmount: state.goalAmount,
                earnInputMode: state.earnInputMode,
                earnAmount: state.earnAmount,
                earnRobux: state.earnRobux,
                earnCutPct: state.earnCutPct,
                earnBeforeFee: state.earnBeforeFee
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        } catch (_) {
            // Ignore storage errors in private browsing
        }
    }

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (["devex", "marketplace", "goal", "earn"].includes(parsed.activeTab)) {
                state.activeTab = parsed.activeTab;
            }
            if (CURRENCIES.some((c) => c.code === parsed.currency)) {
                state.currency = parsed.currency;
            }
            if (Number.isFinite(Number(parsed.devexRobux)) && Number(parsed.devexRobux) >= 0) {
                state.devexRobux = Math.floor(Number(parsed.devexRobux));
            }
            if (DEVEX_RATES[parsed.devexRateId]) {
                state.devexRateId = parsed.devexRateId;
            }
            if (TIPALTI_METHODS[parsed.payoutMethodId]) {
                state.payoutMethodId = parsed.payoutMethodId;
            }
            if (parsed.customFlatFeeUSD !== null && Number.isFinite(Number(parsed.customFlatFeeUSD))) {
                state.customFlatFeeUSD = Number(parsed.customFlatFeeUSD);
            }
            if (parsed.customFxFeePct !== null && Number.isFinite(Number(parsed.customFxFeePct))) {
                state.customFxFeePct = Number(parsed.customFxFeePct);
            }
            if (Number.isFinite(Number(parsed.taxTreatyPct))) {
                state.taxTreatyPct = clamp(Number(parsed.taxTreatyPct), 0, 100);
            }
            if (Number.isFinite(Number(parsed.mpPrice)) && Number(parsed.mpPrice) >= 0) {
                state.mpPrice = Math.floor(Number(parsed.mpPrice));
            }
            if (Number.isFinite(Number(parsed.mpQty)) && Number(parsed.mpQty) >= 1) {
                state.mpQty = Math.floor(Number(parsed.mpQty));
            }
            if (typeof parsed.mpApplyDevexDeductions === "boolean") {
                state.mpApplyDevexDeductions = parsed.mpApplyDevexDeductions;
            }
            if (Number.isFinite(Number(parsed.goalAmount)) && Number(parsed.goalAmount) >= 0) {
                state.goalAmount = Number(parsed.goalAmount);
            }
            if (parsed.earnInputMode === "currency" || parsed.earnInputMode === "robux") {
                state.earnInputMode = parsed.earnInputMode;
            }
            if (Number.isFinite(Number(parsed.earnAmount)) && Number(parsed.earnAmount) >= 0) {
                state.earnAmount = Number(parsed.earnAmount);
            }
            if (Number.isFinite(Number(parsed.earnRobux)) && Number(parsed.earnRobux) >= 0) {
                state.earnRobux = Math.floor(Number(parsed.earnRobux));
            }
            if (Number.isFinite(Number(parsed.earnCutPct))) {
                state.earnCutPct = clamp(Number(parsed.earnCutPct), 0, 100);
            }
            if (typeof parsed.earnBeforeFee === "boolean") {
                state.earnBeforeFee = parsed.earnBeforeFee;
            }
        } catch (_) {
            // Ignore malformed storage
        }
    }

    // Live FX Rate Fetching with LocalStorage Cache
    async function loadLiveFxRates() {
        try {
            const cachedRaw = localStorage.getItem(FX_CACHE_KEY);
            if (cachedRaw) {
                const cached = JSON.parse(cachedRaw);
                if (cached && cached.rates && Date.now() - cached.timestamp < FX_CACHE_TTL_MS) {
                    applyFxRates(cached.rates, "live", cached.timestamp);
                    return;
                }
            }
        } catch (_) {
            // Ignore cache read error
        }

        try {
            const resp = await fetch("https://open.er-api.com/v6/latest/USD");
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const data = await resp.json();
            if (data && data.result === "success" && data.rates) {
                const now = Date.now();
                applyFxRates(data.rates, "live", now);
                try {
                    localStorage.setItem(FX_CACHE_KEY, JSON.stringify({ rates: data.rates, timestamp: now }));
                } catch (_) {
                    // Ignore storage quota errors
                }
            }
        } catch (_) {
            state.fxSource = "fallback";
            updateFxStatusBadge();
        }
    }

    function applyFxRates(ratesObj, source, timestamp) {
        CURRENCIES.forEach((c) => {
            if (typeof ratesObj[c.code] === "number" && ratesObj[c.code] > 0) {
                state.fxRates[c.code] = ratesObj[c.code];
            }
        });
        state.fxSource = source;
        state.fxUpdatedAt = timestamp;
        updateFxStatusBadge();
        renderAll();
    }

    function updateFxStatusBadge() {
        const meta = getCurrencyMeta(state.currency);
        const rate = getExchangeRate(state.currency);
        if (state.fxSource === "live") {
            el["fx-dot"].classList.add("live");
        } else {
            el["fx-dot"].classList.remove("live");
        }
        if (state.currency === "USD") {
            el["fx-status-text"].textContent = state.fxSource === "live"
                ? "Base USD • Live FX ready"
                : "Base USD • Offline fallback FX";
        } else {
            const rateStr = rate >= 100 ? formatNumber(rate, 2) : formatNumber(rate, 4);
            const tag = state.fxSource === "live" ? "Live" : "Est.";
            el["fx-status-text"].textContent = `1 USD = ${rateStr} ${meta.code} (${tag})`;
        }
    }

    // Populate Dropdowns
    function populateSelects() {
        // Currencies
        el["global-currency"].innerHTML = "";
        CURRENCIES.forEach((c) => {
            const opt = document.createElement("option");
            opt.value = c.code;
            opt.textContent = `${c.code} (${c.symbol.trim()}) — ${c.name}`;
            el["global-currency"].appendChild(opt);
        });

        // Tipalti Methods
        el["tipalti-method"].innerHTML = "";
        Object.values(TIPALTI_METHODS).forEach((m) => {
            const opt = document.createElement("option");
            opt.value = m.id;
            opt.textContent = m.name;
            el["tipalti-method"].appendChild(opt);
        });

        // Tax Treaty Presets
        el["tax-treaty-preset"].innerHTML = "";
        TAX_TREATY_PRESETS.forEach((p, idx) => {
            const opt = document.createElement("option");
            opt.value = idx;
            opt.textContent = p.label;
            el["tax-treaty-preset"].appendChild(opt);
        });
    }

    // Sync Controls from State
    function syncInputsFromState() {
        el["global-currency"].value = state.currency;
        el["devex-robux"].value = state.devexRobux > 0 ? state.devexRobux : "";
        el["tipalti-method"].value = state.payoutMethodId;
        el["tipalti-flat-fee"].value = getEffectiveFlatFeeUSD().toFixed(2);
        el["tipalti-fx-fee"].value = getEffectiveFxFeePct().toFixed(2).replace(/\.00$/, ".0");
        el["tax-treaty-pct"].value = state.taxTreatyPct;
        el["mp-price"].value = state.mpPrice > 0 ? state.mpPrice : "";
        el["mp-qty"].value = state.mpQty;
        el["mp-rate-select"].value = state.devexRateId;
        el["mp-apply-deductions"].checked = state.mpApplyDevexDeductions;
        el["goal-amount"].value = state.goalAmount > 0 ? state.goalAmount : "";
        el["goal-tax-pct"].value = state.taxTreatyPct;
        el["earn-tax-pct"].value = state.taxTreatyPct;
        el["earn-cut-pct"].value = state.earnCutPct;
        el["earn-before-fee"].checked = state.earnBeforeFee;
        syncEarnAmountInput();

        syncRateCheckboxes();
        syncActiveTabUI();
        syncTipaltiResetVisibility();
        updateFxStatusBadge();
    }

    function syncRateCheckboxes() {
        ["new", "old", "us18"].forEach((id) => {
            const isSelected = state.devexRateId === id;
            el[`rate-check-${id}`].checked = isSelected;
            el[`rate-opt-${id}`].classList.toggle("selected", isSelected);
            el[`cmp-chip-${id}`].classList.toggle("active", isSelected);
            el[`goal-cmp-chip-${id}`].classList.toggle("active", isSelected);
            el[`earn-cmp-chip-${id}`].classList.toggle("active", isSelected);
        });
        el["mp-rate-select"].value = state.devexRateId;
        el["goal-rate-select"].value = state.devexRateId;
        el["earn-rate-select"].value = state.devexRateId;
    }

    // Game Earnings input shows money or Robux depending on the chosen mode
    function syncEarnAmountInput() {
        const isCurrency = state.earnInputMode === "currency";
        const val = isCurrency ? state.earnAmount : state.earnRobux;
        el["earn-amount"].value = val > 0 ? val : "";
        el["earn-amount"].step = isCurrency ? "any" : "1000";
        el["earn-amount"].placeholder = isCurrency ? "10000" : "1000000";
        el["earn-amount"].inputMode = isCurrency ? "decimal" : "numeric";
        el["earn-prefix-currency"].classList.toggle("hidden", !isCurrency);
        el["earn-prefix-robux"].classList.toggle("hidden", isCurrency);
        el["earn-presets-currency"].classList.toggle("hidden", !isCurrency);
        el["earn-presets-robux"].classList.toggle("hidden", isCurrency);
        document.querySelectorAll("[data-earn-mode]").forEach((btn) => {
            const isActive = btn.getAttribute("data-earn-mode") === state.earnInputMode;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-pressed", String(isActive));
        });
    }

    function syncActiveTabUI() {
        ["devex", "marketplace", "goal", "earn"].forEach((tab) => {
            const isActive = state.activeTab === tab;
            el[`tab-btn-${tab}`].classList.toggle("active", isActive);
            el[`tab-btn-${tab}`].setAttribute("aria-selected", String(isActive));
            el[`panel-${tab}`].classList.toggle("active", isActive);
        });
    }

    function syncTipaltiResetVisibility() {
        const isCustomized = state.customFlatFeeUSD !== null || state.customFxFeePct !== null;
        el["tipalti-reset-btn"].classList.toggle("hidden", !isCustomized);
    }

    // Render DevEx Tab
    function renderDevEx() {
        const res = calculateDevEx(state.devexRobux, true);
        const cur = state.currency;

        // Warnings
        const showMinWarn = res.robux > 0 && res.robux < MIN_DEVEX_ROBUX;
        el["devex-min-warning"].classList.toggle("hidden", !showMinWarn);
        el["devex-fee-warning"].classList.toggle("hidden", !res.feesExceedPayout);

        // Tipalti method helper note
        el["tipalti-method-note"].textContent = res.method.note;
        if (cur === "USD") {
            el["tipalti-fx-hint"].textContent = "0% default for USD";
        } else {
            el["tipalti-fx-hint"].textContent = "Typical Tipalti FX: 1.9%–3.1%";
        }

        // Hero Payout
        el["devex-net-local"].textContent = `${formatCurrency(res.netLocal, cur)} ${cur}`;
        if (cur === "USD") {
            el["devex-net-usd"].textContent = `Gross: ${formatCurrency(res.grossUSD, "USD")} USD`;
        } else {
            el["devex-net-usd"].textContent = `≈ ${formatCurrency(res.netUSD, "USD")} USD net`;
        }
        el["devex-retention"].textContent = res.robux > 0
            ? `${formatNumber(res.retentionPct, 1)}% kept after deductions`
            : "Enter Earned Robux to calculate";

        // Itemized Breakdown (shown in the selected currency)
        const ex = res.exRate;
        const toLocal = (usd) => formatCurrency(usd * ex, cur);
        const toLocalDeduction = (usd) => usd > 0 ? `-${toLocal(usd)}` : toLocal(0);
        // USD-defined fees keep their USD origin visible when converted
        const withUSD = (usd) => cur === "USD"
            ? formatCurrency(usd, "USD")
            : `${toLocal(usd)} ≈ ${formatCurrency(usd, "USD")}`;

        el["bd-gross-label"].textContent = `Gross DevEx (${cur})`;
        el["bd-gross"].textContent = toLocal(res.grossUSD);
        el["bd-tax-label"].textContent = `Withholding Tax Treaty (${formatNumber(res.taxPct, 1)}%)`;
        el["bd-tax"].textContent = toLocalDeduction(res.taxUSD);

        let transferLabel = `Tipalti Fee (${withUSD(res.flatFeeUSD)}`;
        if (res.method.percentFee > 0) {
            transferLabel += ` + ${res.method.percentFee}%`;
            if (res.method.percentCapUSD !== null) {
                transferLabel += `, cap ${withUSD(res.method.percentCapUSD)}`;
            }
        }
        transferLabel += ")";
        el["bd-transfer-label"].textContent = transferLabel;
        el["bd-transfer"].textContent = toLocalDeduction(res.transferFeeUSD);

        el["bd-fx-label"].textContent = `Tipalti FX Conversion Fee (${formatNumber(res.fxFeePct, 2).replace(/\.00$/, "")}%)`;
        el["bd-fx"].textContent = toLocalDeduction(res.fxFeeUSD);

        el["bd-net-label"].textContent = `Net Payout (${cur})`;
        el["bd-net"].textContent = `${formatCurrency(res.netLocal, cur)} ${cur}`;

        el["bd-eff-rate"].textContent = `${formatCurrency(res.effectiveRateUSD * ex, cur, 5)} / R$`;

        el["bd-actual-take"].textContent = `${formatNumber(res.actualTakeRobux)} R$`;
        el["bd-tax-offset"].textContent = Number.isFinite(res.taxOffsetRobux)
            ? `${res.taxOffsetRobux > 0 ? "+" : ""}${formatNumber(res.taxOffsetRobux)} R$`
            : "Not reachable at 100%";

        // Highlight active tax preset pills
        document.querySelectorAll("[data-tax-preset]").forEach((btn) => {
            const pVal = Number(btn.getAttribute("data-tax-preset"));
            btn.classList.toggle("active", Math.abs(pVal - state.taxTreatyPct) < 0.001);
        });

        // Highlight active robux preset pills
        document.querySelectorAll("[data-robux-preset]").forEach((btn) => {
            const rVal = Number(btn.getAttribute("data-robux-preset"));
            btn.classList.toggle("active", rVal === state.devexRobux);
        });

        // Rate Comparison Mini Cards (using current tax & Tipalti settings)
        const savedRateId = state.devexRateId;
        ["old", "new", "us18"].forEach((id) => {
            state.devexRateId = id;
            const cRes = calculateDevEx(state.devexRobux, true);
            el[`cmp-${id}-val`].textContent = formatCurrency(cRes.netLocal, cur);
            el[`cmp-${id}-sub`].textContent = cur === "USD"
                ? `Gross ${formatCurrency(cRes.grossUSD, "USD")}`
                : `${formatCurrency(cRes.netUSD, "USD")} USD`;
        });
        state.devexRateId = savedRateId;
    }

    // Render Marketplace Tab
    function renderMarketplace() {
        const price = Math.max(0, Math.floor(Number(state.mpPrice) || 0));
        const qty = Math.max(1, Math.floor(Number(state.mpQty) || 1));
        const cur = state.currency;
        const rateObj = DEVEX_RATES[state.devexRateId] || DEVEX_RATES.new;
        const applyDeductions = state.mpApplyDevexDeductions;

        // Integer-safe Roblox floor math (avoids IEEE-754 float drift like 29 * 0.7)
        const premPerItem = Math.floor((price * 70) / 100);
        const nonPremPerItem = Math.floor((price * 10) / 100);

        const premTotalRobux = premPerItem * qty;
        const nonPremTotalRobux = nonPremPerItem * qty;

        const grossRobux = price * qty;
        const premFeeRobux = grossRobux - premTotalRobux;
        const nonPremFeeRobux = grossRobux - nonPremTotalRobux;

        // Upsell: price needed to earn `price` Robux per single sale
        const premUpsell = price > 0 ? Math.ceil((price * 100) / 70) : 0;
        const nonPremUpsell = price > 0 ? price * 10 : 0;

        // DevEx valuation for earned Robux
        const premDevEx = calculateDevEx(premTotalRobux, applyDeductions);
        const nonPremDevEx = calculateDevEx(nonPremTotalRobux, applyDeductions);

        const valueModeLabel = applyDeductions
            ? `Net (${cur})`
            : `In ${cur}`;
        const usdModeLabel = applyDeductions
            ? `Net DevEx (USD)`
            : `DevEx Total (USD)`;

        // Premium Card
        el["mp-prem-robux"].textContent = `${formatNumber(premTotalRobux)} R$`;
        el["mp-prem-robux-sub"].textContent = qty > 1
            ? `${formatNumber(premPerItem)} R$ per item × ${formatNumber(qty)} sales`
            : `70% of ${formatNumber(price)} R$ listing price`;
        el["mp-prem-fee"].textContent = `-${formatNumber(premFeeRobux)} R$`;
        el["mp-prem-local-label"].textContent = valueModeLabel;
        el["mp-prem-local"].textContent = `${formatCurrency(premDevEx.netLocal, cur)} ${cur}`;
        el["mp-prem-usd-label"].textContent = usdModeLabel;
        el["mp-prem-usd"].textContent = `${formatCurrency(premDevEx.netUSD, "USD")} USD`;
        el["mp-prem-upsell"].textContent = `${formatNumber(premUpsell)} R$`;
        el["mp-prem-sales-min"].textContent = premPerItem > 0
            ? `${formatNumber(Math.ceil(MIN_DEVEX_ROBUX / premPerItem))} sales`
            : "—";

        // Non-Premium Card
        el["mp-nonprem-robux"].textContent = `${formatNumber(nonPremTotalRobux)} R$`;
        el["mp-nonprem-robux-sub"].textContent = qty > 1
            ? `${formatNumber(nonPremPerItem)} R$ per item × ${formatNumber(qty)} sales`
            : `10% of ${formatNumber(price)} R$ listing price`;
        el["mp-nonprem-fee"].textContent = `-${formatNumber(nonPremFeeRobux)} R$`;
        el["mp-nonprem-local-label"].textContent = valueModeLabel;
        el["mp-nonprem-local"].textContent = `${formatCurrency(nonPremDevEx.netLocal, cur)} ${cur}`;
        el["mp-nonprem-usd-label"].textContent = usdModeLabel;
        el["mp-nonprem-usd"].textContent = `${formatCurrency(nonPremDevEx.netUSD, "USD")} USD`;
        el["mp-nonprem-upsell"].textContent = `${formatNumber(nonPremUpsell)} R$`;
        el["mp-nonprem-sales-min"].textContent = nonPremPerItem > 0
            ? `${formatNumber(Math.ceil(MIN_DEVEX_ROBUX / nonPremPerItem))} sales`
            : "—";

        // Highlight price presets
        document.querySelectorAll("[data-mp-preset]").forEach((btn) => {
            const pVal = Number(btn.getAttribute("data-mp-preset"));
            btn.classList.toggle("active", pVal === price);
        });
    }

    // Render Target Payout Tab
    function renderGoal() {
        const cur = state.currency;
        const meta = getCurrencyMeta(cur);
        const ex = getExchangeRate(cur);
        const rateObj = DEVEX_RATES[state.devexRateId] || DEVEX_RATES.new;
        const method = TIPALTI_METHODS[state.payoutMethodId] || TIPALTI_METHODS.echeck;
        const goal = calculateRobuxForTarget(state.goalAmount);
        const res = goal.result;

        const toLocal = (usd) => formatCurrency(usd * ex, cur);
        const toLocalDeduction = (usd) => usd > 0 ? `-${toLocal(usd)}` : toLocal(0);
        const withUSD = (usd) => cur === "USD"
            ? formatCurrency(usd, "USD")
            : `${toLocal(usd)} ≈ ${formatCurrency(usd, "USD")}`;

        // Inputs reflect the selected currency and the shared tax %
        el["goal-amount-label"].textContent = `Payout You Want (${cur})`;
        el["goal-amount-prefix"].textContent = meta.symbol.trim();
        if (document.activeElement !== el["goal-tax-pct"]) {
            el["goal-tax-pct"].value = state.taxTreatyPct;
        }

        // Tipalti settings summary (edited on the DevEx tab)
        const fxPct = clamp(Number(getEffectiveFxFeePct()) || 0, 0, 100);
        let feeSummary = `${method.name}: ${withUSD(clamp(Number(getEffectiveFlatFeeUSD()) || 0, 0, 10000))} flat`;
        if (method.percentFee > 0) {
            feeSummary += ` + ${method.percentFee}%`;
            if (method.percentCapUSD !== null) feeSummary += ` (cap ${withUSD(method.percentCapUSD)})`;
        }
        feeSummary += `, ${formatNumber(fxPct, 2).replace(/\.00$/, "")}% FX fee.`;
        el["goal-fees-summary-text"].textContent = feeSummary;

        // Static rate rows
        el["goal-bd-target-label"].textContent = `Target Payout (${cur})`;
        el["goal-bd-target"].textContent = `${formatCurrency(goal.target, cur)} ${cur}`;
        el["goal-bd-rate-label"].textContent = `DevEx Rate (${rateObj.label.replace(" DevEx Rate", "")})`;
        el["goal-bd-rate"].textContent = cur === "USD"
            ? `${formatCurrency(rateObj.rate, "USD", 4)} / R$`
            : `${formatCurrency(rateObj.rate, "USD", 4)} ≈ ${formatCurrency(rateObj.rate * ex, cur, 5)} / R$`;
        el["goal-bd-fx-rate"].textContent = cur === "USD"
            ? "1 USD = 1 USD"
            : `1 USD = ${formatNumber(ex, ex >= 100 ? 2 : 4)} ${cur}`;

        el["goal-unreachable-warning"].classList.toggle("hidden", goal.reachable);
        el["goal-send-btn"].disabled = !goal.reachable || goal.robux === 0;

        if (!goal.reachable) {
            el["goal-robux"].textContent = "Not reachable";
            el["goal-gross-sub"].textContent = "Withholding or a fee is set to 100%";
            el["goal-payout-sub"].textContent = "";
            el["goal-min-warning"].classList.add("hidden");
            ["gross", "tax", "transfer", "fx", "over"].forEach((key) => {
                el[`goal-bd-${key}`].textContent = "—";
            });
            el["goal-bd-net"].textContent = "—";
            el["goal-bd-tax-robux"].textContent = "—";
        } else {
            // Hero
            el["goal-robux"].textContent = `${formatNumber(goal.robux)} R$`;
            el["goal-gross-sub"].textContent = `Gross: ${formatCurrency(res.grossUSD, "USD")} USD`;
            el["goal-payout-sub"].textContent = goal.robux > 0
                ? `Pays ${formatCurrency(res.netLocal, cur)} ${cur}`
                : "Enter a target payout to calculate";

            // 30,000 R$ minimum per DevEx request
            const belowMin = goal.robux > 0 && goal.robux < MIN_DEVEX_ROBUX;
            el["goal-min-warning"].classList.toggle("hidden", !belowMin);
            if (belowMin) {
                const minRes = calculateDevEx(MIN_DEVEX_ROBUX, true);
                el["goal-min-warning-text"].textContent =
                    `This is below the ${formatNumber(MIN_DEVEX_ROBUX)} R$ minimum per DevEx request. ` +
                    `Cashing out the minimum pays ${formatCurrency(minRes.netLocal, cur)} ${cur}.`;
            }

            // Itemized breakdown of the payout for the required Robux
            el["goal-bd-gross-label"].textContent = `Gross DevEx (${formatNumber(goal.robux)} R$)`;
            el["goal-bd-gross"].textContent = toLocal(res.grossUSD);
            el["goal-bd-tax-label"].textContent = `Withholding Tax Treaty (${formatNumber(res.taxPct, 1)}%)`;
            el["goal-bd-tax"].textContent = toLocalDeduction(res.taxUSD);

            let transferLabel = `Tipalti Fee (${withUSD(res.flatFeeUSD)}`;
            if (res.method.percentFee > 0) {
                transferLabel += ` + ${res.method.percentFee}%`;
                if (res.method.percentCapUSD !== null) {
                    transferLabel += `, cap ${withUSD(res.method.percentCapUSD)}`;
                }
            }
            transferLabel += ")";
            el["goal-bd-transfer-label"].textContent = transferLabel;
            el["goal-bd-transfer"].textContent = toLocalDeduction(res.transferFeeUSD);

            el["goal-bd-fx-label"].textContent = `Tipalti FX Conversion Fee (${formatNumber(res.fxFeePct, 2).replace(/\.00$/, "")}%)`;
            el["goal-bd-fx"].textContent = toLocalDeduction(res.fxFeeUSD);

            el["goal-bd-net-label"].textContent = `You Receive (${cur})`;
            el["goal-bd-net"].textContent = `${formatCurrency(res.netLocal, cur)} ${cur}`;
            el["goal-bd-over"].textContent = `+${formatCurrency(Math.max(0, res.netLocal - goal.target), cur)}`;

            // Robux that only exist to cover the withholding tax
            const noTax = calculateRobuxForTarget(state.goalAmount, { taxPct: 0 });
            const taxRobux = Math.max(0, goal.robux - noTax.robux);
            el["goal-bd-tax-robux"].textContent = `${taxRobux > 0 ? "+" : ""}${formatNumber(taxRobux)} R$`;
        }

        // Robux needed per rate tier
        ["old", "new", "us18"].forEach((id) => {
            const cGoal = calculateRobuxForTarget(state.goalAmount, { rateId: id });
            el[`goal-cmp-${id}-val`].textContent = cGoal.reachable
                ? `${formatNumber(cGoal.robux)} R$`
                : "—";
        });

        // Highlight target presets
        document.querySelectorAll("[data-goal-preset]").forEach((btn) => {
            const gVal = Number(btn.getAttribute("data-goal-preset"));
            btn.classList.toggle("active", gVal === state.goalAmount);
        });
    }

    // Render Game Earnings Tab
    function renderEarn() {
        const cur = state.currency;
        const meta = getCurrencyMeta(cur);
        const ex = getExchangeRate(cur);
        const method = TIPALTI_METHODS[state.payoutMethodId] || TIPALTI_METHODS.echeck;
        const earn = calculateGameEarnings();
        const res = earn.result;
        // Percent with up to 2 decimals and no trailing zeros (50, 33.3, 12.25)
        const pctStr = (pct) => formatNumber(pct, 2).replace(/\.?0+$/, "");
        const cutStr = pctStr(earn.cutPct);

        const toLocal = (usd) => formatCurrency(usd * ex, cur);
        const toLocalDeduction = (usd) => usd > 0 ? `-${toLocal(usd)}` : toLocal(0);
        const withUSD = (usd) => cur === "USD"
            ? formatCurrency(usd, "USD")
            : `${toLocal(usd)} ≈ ${formatCurrency(usd, "USD")}`;
        // Robux mode shows whole Robux; currency mode shows money with its Robux equivalent
        const robuxStr = (robux) => `${earn.isCurrency ? "≈ " : ""}${formatNumber(Math.round(robux))} R$`;
        const amountStr = (usd, robux) => earn.isCurrency
            ? `${toLocal(usd)} ≈ ${formatNumber(Math.round(robux))} R$`
            : `${formatNumber(robux)} R$`;
        const deductionStr = (usd, robux) => {
            if (earn.isCurrency) return `${usd > 0 ? "-" : ""}${toLocal(usd)}`;
            return `${robux > 0 ? "-" : ""}${formatNumber(robux)} R$`;
        };

        // Inputs reflect the mode, the selected currency and the shared tax %
        el["earn-amount-label"].textContent = earn.isCurrency
            ? `Game Earnings (${cur})`
            : "Game Earnings (Robux)";
        el["earn-amount-hint"].textContent = earn.isCurrency
            ? "Valued at the DevEx rate"
            : "Earned Robux";
        el["earn-prefix-currency"].textContent = meta.symbol.trim();
        if (document.activeElement !== el["earn-tax-pct"]) {
            el["earn-tax-pct"].value = state.taxTreatyPct;
        }

        // Tipalti settings summary (edited on the DevEx tab)
        const fxPct = clamp(Number(getEffectiveFxFeePct()) || 0, 0, 100);
        let feeSummary = `${method.name}: ${withUSD(clamp(Number(getEffectiveFlatFeeUSD()) || 0, 0, 10000))} flat`;
        if (method.percentFee > 0) {
            feeSummary += ` + ${method.percentFee}%`;
            if (method.percentCapUSD !== null) feeSummary += ` (cap ${withUSD(method.percentCapUSD)})`;
        }
        feeSummary += `, ${formatNumber(fxPct, 2).replace(/\.00$/, "")}% FX fee.`;
        el["earn-fees-summary-text"].textContent = feeSummary;

        // Hero
        el["earn-net-local"].textContent = `${formatCurrency(res.netLocal, cur)} ${cur}`;
        el["earn-share-sub"].textContent = `Your share: ${robuxStr(earn.shareRobux)}`;
        el["earn-gross-sub"].textContent = earn.shareUSD > 0
            ? `You earn ${toLocal(earn.shareUSD)} gross`
            : "Enter game earnings and your cut";

        // Warnings
        el["earn-min-warning"].classList.toggle("hidden", !earn.belowMin);
        if (earn.belowMin) {
            const minStr = earn.isCurrency
                ? `${formatCurrency(earn.minInput, cur)} ${cur}`
                : `${formatNumber(earn.minInput)} R$`;
            el["earn-min-warning-text"].textContent =
                `Your share is below the ${formatNumber(MIN_DEVEX_ROBUX)} R$ minimum per DevEx request. ` +
                `At a ${cutStr}% cut, the game needs ${earn.beforeFee ? "player spend" : "earnings"} of at least ${minStr} to reach it.`;
        }
        el["earn-fee-warning"].classList.toggle("hidden", !res.feesExceedPayout);

        // Split of the game's earnings
        el["earn-bd-spend-row"].classList.toggle("hidden", !earn.beforeFee);
        el["earn-bd-market-row"].classList.toggle("hidden", !earn.beforeFee);
        el["earn-bd-spend"].textContent = amountStr(earn.inputUSD, earn.inputRobux);
        el["earn-bd-market"].textContent = deductionStr(earn.marketFeeUSD, earn.marketFeeRobux);
        el["earn-bd-game"].textContent = amountStr(earn.gameUSD, earn.gameRobux);
        el["earn-bd-others-label"].textContent = `Others' Share (${pctStr(100 - earn.cutPct)}%)`;
        el["earn-bd-others"].textContent = deductionStr(earn.othersUSD, earn.othersRobux);
        el["earn-bd-share-label"].textContent = `Your Share (${cutStr}%)`;
        el["earn-bd-share"].textContent = amountStr(earn.shareUSD, earn.shareRobux);

        // DevEx breakdown of your share, in the selected currency
        el["earn-bd-rate-label"].textContent = `DevEx Rate (${earn.rateObj.label.replace(" DevEx Rate", "")})`;
        el["earn-bd-rate"].textContent = cur === "USD"
            ? `${formatCurrency(earn.rateObj.rate, "USD", 4)} / R$`
            : `${formatCurrency(earn.rateObj.rate, "USD", 4)} ≈ ${formatCurrency(earn.rateObj.rate * ex, cur, 5)} / R$`;
        el["earn-bd-gross-label"].textContent = `You Earn (Gross DevEx, ${cur})`;
        el["earn-bd-gross"].textContent = toLocal(res.grossUSD);
        el["earn-bd-tax-label"].textContent = `Withholding Tax Treaty (${formatNumber(res.taxPct, 1)}%)`;
        el["earn-bd-tax"].textContent = toLocalDeduction(res.taxUSD);

        let transferLabel = `Tipalti Fee (${withUSD(res.flatFeeUSD || clamp(Number(getEffectiveFlatFeeUSD()) || 0, 0, 10000))}`;
        if (method.percentFee > 0) {
            transferLabel += ` + ${method.percentFee}%`;
            if (method.percentCapUSD !== null) {
                transferLabel += `, cap ${withUSD(method.percentCapUSD)}`;
            }
        }
        transferLabel += ")";
        el["earn-bd-transfer-label"].textContent = transferLabel;
        el["earn-bd-transfer"].textContent = toLocalDeduction(res.transferFeeUSD);

        el["earn-bd-fx-label"].textContent = `Tipalti FX Conversion Fee (${formatNumber(fxPct, 2).replace(/\.00$/, "")}%)`;
        el["earn-bd-fx"].textContent = toLocalDeduction(res.fxFeeUSD);

        el["earn-bd-net-label"].textContent = `You Get from DevEx (${cur})`;
        el["earn-bd-net"].textContent = `${formatCurrency(res.netLocal, cur)} ${cur}`;
        el["earn-bd-retention"].textContent = `${formatNumber(res.retentionPct, 1)}%`;

        // Per rate tier: payout in Robux mode; in currency mode the money is fixed, so show the Robux your share is worth
        el["earn-cmp-title"].textContent = earn.isCurrency
            ? "Your Share in Robux per Rate Tier"
            : "DevEx Payout per Rate Tier";
        ["old", "new", "us18"].forEach((id) => {
            const cEarn = calculateGameEarnings({ rateId: id });
            el[`earn-cmp-${id}-val`].textContent = earn.isCurrency
                ? `≈ ${formatNumber(Math.round(cEarn.shareRobux))} R$`
                : formatCurrency(cEarn.result.netLocal, cur);
        });

        el["earn-send-btn"].disabled = Math.round(earn.shareRobux) === 0;

        // Highlight presets
        const currentAmount = earn.isCurrency ? state.earnAmount : state.earnRobux;
        const activePresetRow = earn.isCurrency ? el["earn-presets-currency"] : el["earn-presets-robux"];
        document.querySelectorAll("[data-earn-preset]").forEach((btn) => {
            const val = Number(btn.getAttribute("data-earn-preset"));
            btn.classList.toggle("active", activePresetRow.contains(btn) && val === currentAmount);
        });
        document.querySelectorAll("[data-earn-cut-preset]").forEach((btn) => {
            const val = Number(btn.getAttribute("data-earn-cut-preset"));
            btn.classList.toggle("active", Math.abs(val - earn.cutPct) < 0.001);
        });
    }

    function renderAll() {
        renderDevEx();
        renderMarketplace();
        renderGoal();
        renderEarn();
    }

    // Event Wiring
    function bindEvents() {
        // Tab switching
        ["devex", "marketplace", "goal", "earn"].forEach((tab) => {
            el[`tab-btn-${tab}`].addEventListener("click", () => {
                state.activeTab = tab;
                syncActiveTabUI();
                saveState();
            });
        });

        // Global Currency
        el["global-currency"].addEventListener("change", (e) => {
            state.currency = e.target.value;
            // Reset FX fee to default for new currency if not explicitly overridden
            if (state.customFxFeePct === null) {
                el["tipalti-fx-fee"].value = getDefaultFxFeePct().toFixed(2).replace(/\.00$/, ".0");
            } else if (state.currency === "USD") {
                // When switching back to USD, auto-clear custom FX fee so user doesn't accidentally pay FX on USD
                state.customFxFeePct = null;
                el["tipalti-fx-fee"].value = "0.0";
                syncTipaltiResetVisibility();
            }
            updateFxStatusBadge();
            renderAll();
            saveState();
        });

        // DevEx Robux input
        el["devex-robux"].addEventListener("input", (e) => {
            const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
            state.devexRobux = val;
            renderDevEx();
            saveState();
        });

        // Robux preset buttons
        document.querySelectorAll("[data-robux-preset]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const val = Number(btn.getAttribute("data-robux-preset"));
                state.devexRobux = val;
                el["devex-robux"].value = val;
                renderDevEx();
                saveState();
            });
        });

        // DevEx Rate Checkboxes (mutually exclusive selector checkboxes)
        ["new", "old", "us18"].forEach((id) => {
            const checkbox = el[`rate-check-${id}`];
            const card = el[`rate-opt-${id}`];
            const cmpChip = el[`cmp-chip-${id}`];

            const selectRate = () => {
                state.devexRateId = id;
                syncRateCheckboxes();
                renderAll();
                saveState();
            };

            checkbox.addEventListener("change", () => {
                // Keep at least one rate active
                selectRate();
            });

            card.addEventListener("click", (e) => {
                if (e.target !== checkbox) {
                    e.preventDefault();
                    selectRate();
                }
            });

            cmpChip.addEventListener("click", selectRate);
            el[`goal-cmp-chip-${id}`].addEventListener("click", selectRate);
            el[`earn-cmp-chip-${id}`].addEventListener("click", selectRate);
        });

        // Tipalti Method
        el["tipalti-method"].addEventListener("change", (e) => {
            state.payoutMethodId = e.target.value;
            state.customFlatFeeUSD = null;
            state.customFxFeePct = null;
            el["tipalti-flat-fee"].value = getDefaultFlatFeeUSD().toFixed(2);
            el["tipalti-fx-fee"].value = getDefaultFxFeePct().toFixed(2).replace(/\.00$/, ".0");
            syncTipaltiResetVisibility();
            renderAll();
            saveState();
        });

        // Tipalti Flat Fee override
        el["tipalti-flat-fee"].addEventListener("input", (e) => {
            const raw = e.target.value;
            state.customFlatFeeUSD = raw === "" ? 0 : clamp(Number(raw) || 0, 0, 10000);
            syncTipaltiResetVisibility();
            renderAll();
            saveState();
        });

        // Tipalti FX Fee override
        el["tipalti-fx-fee"].addEventListener("input", (e) => {
            const raw = e.target.value;
            state.customFxFeePct = raw === "" ? 0 : clamp(Number(raw) || 0, 0, 100);
            syncTipaltiResetVisibility();
            renderAll();
            saveState();
        });

        // Reset Tipalti Fees to defaults
        el["tipalti-reset-btn"].addEventListener("click", () => {
            state.customFlatFeeUSD = null;
            state.customFxFeePct = null;
            el["tipalti-flat-fee"].value = getDefaultFlatFeeUSD().toFixed(2);
            el["tipalti-fx-fee"].value = getDefaultFxFeePct().toFixed(2).replace(/\.00$/, ".0");
            syncTipaltiResetVisibility();
            renderAll();
            saveState();
        });

        // Tax Treaty Preset dropdown
        el["tax-treaty-preset"].addEventListener("change", (e) => {
            const idx = Number(e.target.value);
            const preset = TAX_TREATY_PRESETS[idx];
            if (preset && preset.pct !== null) {
                state.taxTreatyPct = preset.pct;
                el["tax-treaty-pct"].value = preset.pct;
                renderAll();
                saveState();
            }
        });

        // Tax Treaty quick pills
        document.querySelectorAll("[data-tax-preset]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const pct = Number(btn.getAttribute("data-tax-preset"));
                state.taxTreatyPct = pct;
                el["tax-treaty-pct"].value = pct;
                el["tax-treaty-preset"].value = "0";
                renderAll();
                saveState();
            });
        });

        // Tax Treaty numeric input
        el["tax-treaty-pct"].addEventListener("input", (e) => {
            state.taxTreatyPct = clamp(Number(e.target.value) || 0, 0, 100);
            el["tax-treaty-preset"].value = "0";
            renderAll();
            saveState();
        });

        // Target Payout tab's synced withholding % input
        el["goal-tax-pct"].addEventListener("input", (e) => {
            state.taxTreatyPct = clamp(Number(e.target.value) || 0, 0, 100);
            el["tax-treaty-pct"].value = state.taxTreatyPct;
            el["tax-treaty-preset"].value = "0";
            renderAll();
            saveState();
        });

        // Marketplace Price input
        el["mp-price"].addEventListener("input", (e) => {
            state.mpPrice = Math.max(0, Math.floor(Number(e.target.value) || 0));
            renderMarketplace();
            saveState();
        });

        // Marketplace Quantity input
        el["mp-qty"].addEventListener("input", (e) => {
            state.mpQty = Math.max(1, Math.floor(Number(e.target.value) || 1));
            renderMarketplace();
            saveState();
        });

        // Marketplace price presets
        document.querySelectorAll("[data-mp-preset]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const val = Number(btn.getAttribute("data-mp-preset"));
                state.mpPrice = val;
                el["mp-price"].value = val;
                renderMarketplace();
                saveState();
            });
        });

        // Marketplace synced DevEx rate dropdown
        el["mp-rate-select"].addEventListener("change", (e) => {
            if (DEVEX_RATES[e.target.value]) {
                state.devexRateId = e.target.value;
                syncRateCheckboxes();
                renderAll();
                saveState();
            }
        });

        // Marketplace apply DevEx deductions checkbox
        el["mp-apply-deductions"].addEventListener("change", (e) => {
            state.mpApplyDevexDeductions = e.target.checked;
            renderMarketplace();
            saveState();
        });

        // Target Payout amount input
        el["goal-amount"].addEventListener("input", (e) => {
            state.goalAmount = Math.max(0, Number(e.target.value) || 0);
            renderGoal();
            saveState();
        });

        // Target Payout presets
        document.querySelectorAll("[data-goal-preset]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const val = Number(btn.getAttribute("data-goal-preset"));
                state.goalAmount = val;
                el["goal-amount"].value = val;
                renderGoal();
                saveState();
            });
        });

        // Target Payout synced DevEx rate dropdown
        el["goal-rate-select"].addEventListener("change", (e) => {
            if (DEVEX_RATES[e.target.value]) {
                state.devexRateId = e.target.value;
                syncRateCheckboxes();
                renderAll();
                saveState();
            }
        });

        // Jump to the DevEx tab to edit Tipalti fees
        el["goal-edit-fees-btn"].addEventListener("click", () => {
            state.activeTab = "devex";
            syncActiveTabUI();
            saveState();
            el["tipalti-method"].scrollIntoView({ behavior: "smooth", block: "center" });
        });

        // Send the required Robux to the DevEx tab
        el["goal-send-btn"].addEventListener("click", () => {
            const goal = calculateRobuxForTarget(state.goalAmount);
            if (!goal.reachable || goal.robux === 0) return;
            state.devexRobux = goal.robux;
            el["devex-robux"].value = goal.robux;
            state.activeTab = "devex";
            syncActiveTabUI();
            renderAll();
            saveState();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        // Game Earnings: currency / Robux input mode
        document.querySelectorAll("[data-earn-mode]").forEach((btn) => {
            btn.addEventListener("click", () => {
                state.earnInputMode = btn.getAttribute("data-earn-mode") === "robux" ? "robux" : "currency";
                syncEarnAmountInput();
                renderEarn();
                saveState();
            });
        });

        // Game Earnings amount input (money or Robux, depending on the mode)
        el["earn-amount"].addEventListener("input", (e) => {
            const val = Math.max(0, Number(e.target.value) || 0);
            if (state.earnInputMode === "currency") {
                state.earnAmount = val;
            } else {
                state.earnRobux = Math.floor(val);
            }
            renderEarn();
            saveState();
        });

        // Game Earnings presets
        document.querySelectorAll("[data-earn-preset]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const val = Number(btn.getAttribute("data-earn-preset"));
                if (state.earnInputMode === "currency") {
                    state.earnAmount = val;
                } else {
                    state.earnRobux = val;
                }
                el["earn-amount"].value = val;
                renderEarn();
                saveState();
            });
        });

        // Game Earnings: amount is player spend before Roblox's 30% fee
        el["earn-before-fee"].addEventListener("change", (e) => {
            state.earnBeforeFee = e.target.checked;
            renderEarn();
            saveState();
        });

        // Profit cut input and presets
        el["earn-cut-pct"].addEventListener("input", (e) => {
            state.earnCutPct = clamp(Number(e.target.value) || 0, 0, 100);
            renderEarn();
            saveState();
        });

        document.querySelectorAll("[data-earn-cut-preset]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const val = Number(btn.getAttribute("data-earn-cut-preset"));
                state.earnCutPct = val;
                el["earn-cut-pct"].value = val;
                renderEarn();
                saveState();
            });
        });

        // Game Earnings synced DevEx rate dropdown
        el["earn-rate-select"].addEventListener("change", (e) => {
            if (DEVEX_RATES[e.target.value]) {
                state.devexRateId = e.target.value;
                syncRateCheckboxes();
                renderAll();
                saveState();
            }
        });

        // Game Earnings synced withholding % input
        el["earn-tax-pct"].addEventListener("input", (e) => {
            state.taxTreatyPct = clamp(Number(e.target.value) || 0, 0, 100);
            el["tax-treaty-pct"].value = state.taxTreatyPct;
            el["tax-treaty-preset"].value = "0";
            renderAll();
            saveState();
        });

        // Jump to the DevEx tab to edit Tipalti fees
        el["earn-edit-fees-btn"].addEventListener("click", () => {
            state.activeTab = "devex";
            syncActiveTabUI();
            saveState();
            el["tipalti-method"].scrollIntoView({ behavior: "smooth", block: "center" });
        });

        // Send your share (in Robux) to the DevEx tab
        el["earn-send-btn"].addEventListener("click", () => {
            const shareRobux = Math.round(calculateGameEarnings().shareRobux);
            if (shareRobux === 0) return;
            state.devexRobux = shareRobux;
            el["devex-robux"].value = shareRobux;
            state.activeTab = "devex";
            syncActiveTabUI();
            renderAll();
            saveState();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        // Send earned Robux from Marketplace directly to DevEx tab
        el["mp-prem-send-btn"].addEventListener("click", () => {
            const premEarned = Math.floor((state.mpPrice * 70) / 100) * state.mpQty;
            state.devexRobux = premEarned;
            el["devex-robux"].value = premEarned;
            state.activeTab = "devex";
            syncActiveTabUI();
            renderAll();
            saveState();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        el["mp-nonprem-send-btn"].addEventListener("click", () => {
            const nonPremEarned = Math.floor((state.mpPrice * 10) / 100) * state.mpQty;
            state.devexRobux = nonPremEarned;
            el["devex-robux"].value = nonPremEarned;
            state.activeTab = "devex";
            syncActiveTabUI();
            renderAll();
            saveState();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // Boot
    document.addEventListener("DOMContentLoaded", () => {
        cacheElements();
        populateSelects();
        loadState();
        syncInputsFromState();
        bindEvents();
        renderAll();
        loadLiveFxRates();
    });
})();
