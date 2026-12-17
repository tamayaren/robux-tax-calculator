### Robux DevEx & Marketplace Calculator

A static GitHub Pages calculator for Roblox creators with four tabs:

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

#### Game Earnings Tab
- Enter what a game earned (theoretically) and **your profit cut %** to see your share and what it pays out through DevEx.
- Earnings can be typed **in your selected currency** (valued at the DevEx rate, so the money math stays exact and the Robux is shown as an equivalent) or **in Robux** (Earned Robux, with Roblox-style whole-Robux flooring).
- Optional **player spend** mode takes Roblox's 30% fee off first.
- Shows the split (game earnings, others' share, your share), then the full DevEx breakdown of your share in your currency: rate, gross, withholding, Tipalti fee, FX fee, what you get and the % kept.
- Uses the same DevEx rate, withholding %, Tipalti method and fees as the other tabs; flags a share under the **30,000 R$** DevEx minimum with the game earnings needed to reach it, and sends your share to the DevEx tab in one click.

Built with zero build dependencies using vanilla HTML, CSS, and JavaScript for instant GitHub Pages deployment.
