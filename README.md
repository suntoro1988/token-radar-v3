# token-radar-v3

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/suntoro1988/token-radar-v3/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/suntoro1988/token-radar-v3/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A pre-token radar for DeFi protocols that record no token. Each one gets an implied value
(launch value × launch odds) from a Huber size-curve fit on TVL, with shrunken category
offsets and small growth/age tilts, calibrated on 128 tokenised peers the fit never saw
in walk-forward, with bootstrap rank ranges and a priced farm plan per row.

- `lib/model.ts` holds the whole model. `main.ts` runs it in Node to write `board.json`
  and the dossier, and the page runs the same values in the browser, then checks it matches.
- `dashboard/` is the page: sort any column, filter by verdict, family, chain and watchlist,
  pick a row for its term-by-term evidence table and step-by-step farm plan.
- 145 off-list products (wrapped, staked, bridged, CEX and version names) are NOT ranked —
  their TVL belongs to the parent token — they are listed with the reason each is excluded.
- `screenshots/` are taken from that page in Chromium.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input input/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=sygna1z3&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
