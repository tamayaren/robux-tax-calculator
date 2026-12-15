### Robux DevEx & Marketplace Calculator

A static GitHub Pages calculator for Roblox creators with three tabs:

#### DevEx Tab
- **Multi-currency support** across 27 global currencies with live USD exchange rate lookups (and offline fallbacks).
- **DevEx rate selector checkboxes** covering:
  - **New DevEx Rate** (`$0.0038 / R$`, Sept 5, 2025+)
  - **Old DevEx Rate** (`$0.0035 / R$`, legacy pre-Sept 5, 2025)
  - **U.S. 18+ DevEx Rate** (`$0.0054 / R$`, June 8, 2026+)
- **Tipalti payout methods** (eCheck / Local Bank Transfer, US ACH, International Wire in Local Currency or USD, Domestic US Wire, PayPal, Paper Check, or Gross Preview) with customizable flat fees and **FX conversion fee %**.
- **Withholding tax treaty percentage** input with IRS W-8BEN / W-9 quick presets (`0%`, `5%`, `10%`, `15%`, `30%`) and country treaty presets.
- **Itemized breakdown in your selected currency**, with USD-defined Tipalti fees shown alongside their USD amount.
- **Actual Take from Robux**: the Robux-equivalent you keep after all deductions, valued at the selected DevEx rate.
- **Required Robux to Offset Withholding Treaty Tax cut**: the extra Robux to cash out so your after-tax payout matches the untaxed gross.

#### Marketplace Tab
- Calculates actual Robux earned from an item listing price for **Premium users** (70% earned / 30% fee) and **Non-Premium users** (10% earned / 90% legacy fee), plus reverse pricing and sales count multiplier.
- Displays **DevEx total (USD)** and conversion **in your selected currency** (with optional DevEx tax & Tipalti fee preview and one-click transfer to the DevEx tab).

#### Target Payout Tab
- Enter the payout you want **in your selected currency** and get the **minimum Earned Robux** to DevEx for it, rounded up to a whole Robux.
- Uses the same DevEx rate, withholding tax treaty %, Tipalti payout method, flat fee and FX fee as the DevEx tab (rate and withholding can be changed right on the tab).
- Works the fees back in reverse order: `before FX = net ÷ (1 − FX%)`, `after tax = before FX + flat fee + min(after tax × %fee, cap)`, `gross = after tax ÷ (1 − withholding%)`, `Robux = ceil(gross ÷ DevEx rate)`.
- Shows the full breakdown for that Robux amount (gross, withholding, Tipalti fee, FX fee, what you actually receive and how much rounding puts you over the target), the Robux added by withholding tax, and the Robux needed at each rate tier.
- Flags results below the **30,000 R$** DevEx minimum, and sends the Robux amount to the DevEx tab in one click.

Built with zero build dependencies using vanilla HTML, CSS, and JavaScript for instant GitHub Pages deployment.
