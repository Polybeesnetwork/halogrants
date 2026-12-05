# The Sovereign Protocol — OG Site

The official website for **The Sovereign Protocol** Original Gangster program on **Solana**. It honours the early adopters who contributed to development and crowdfunded the protocol.

- **Original Gangster Pass** (Tier I): for early contributors and crowdfund backers
- **Diamond Hands Pass** (Tier II): for OGs who held with conviction from block zero

It's a fast static site (HTML/CSS/vanilla JS) with no build step and no dependencies, and it deploys to Vercel as-is.

## Structure

```
index.html              # the whole page (header, hero, passes, roadmap, honor roll, FAQ, footer)
assets/css/style.css    # styling
assets/js/config.js     # ← edit social / governance / docs links here
assets/js/main.js       # wallet connect, eligibility check, honor roll, animations
assets/img/             # pass artwork, hero art, emblem, favicon, social card
data/og-list.json       # ← early-adopter snapshot (eligibility + honor roll)
vercel.json             # caching + security headers
```

## Editing

### Social links
Open `assets/js/config.js` and replace each `"#"` with your real URL. Links left as `"#"` show a "coming soon" toast when clicked.

### Early-adopter snapshot
`data/og-list.json` drives both the **Check Eligibility** form and the **Honor Roll**:

```json
{
  "snapshotFinal": true,
  "members": [
    { "wallet": "SoLanaWalletAddress1111111111111111111111111", "tier": "og" },
    { "wallet": "SoLanaWalletAddress2222222222222222222222222", "tier": "diamond", "name": "satoshi.sol" }
  ]
}
```

- `tier`: `"og"` or `"diamond"`
- `name` (optional) is shown on the Honor Roll instead of the shortened wallet
- `snapshotFinal`: while `false`, unknown wallets are told the snapshot is still being finalised

### Wallet connect
Connect Wallet works with Phantom, Solflare and Backpack browser extensions without any SDK. If no wallet is found, a modal links to the wallet downloads.

## Local preview

```bash
npx serve .        # or: python3 -m http.server 8080
```

## Deploy

The site is connected to Vercel. Push to the deployed branch and Vercel serves it. You don't need to set a framework or build command.
