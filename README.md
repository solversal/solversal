# SOLVERSAL

> **Farm points. Stack rewards. Earn on-chain.**

[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org)
[![Twitter Follow](https://img.shields.io/twitter/follow/solversal?style=social)](https://x.com/solversal)

---

## What is Solversal?

Solversal is an on-chain farming game where players complete quests, accumulate points, and convert them into real token rewards. Every action you take — staking, compounding, referring friends — is tracked on-chain and rewarded in real time.

The longer you play, the more you own.

---

## Core mechanics

| Mechanic | Description |
|---|---|
| **Farming** | Earn points passively over time by staking tokens |
| **Quests** | Complete daily and weekly missions for bonus multipliers |
| **Compounding** | Re-stake rewards to grow your yield exponentially |
| **Leaderboard** | Compete globally — top players earn epoch bonuses |
| **Referrals** | Invite others and earn a % of their farming output |

---

## Getting started

```bash
# Clone the repo
git clone https://github.com/solversal/solversal

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Run the game engine
npm start
```

---

## Project structure

```
solversal/
├── src/
│   ├── game.js          # Core game loop & epoch manager
│   ├── farmer.js        # Player farming logic & multipliers
│   ├── rewards.js       # Reward distribution engine
│   ├── leaderboard.js   # Global ranking system
│   └── wallet.js        # Wallet connection & on-chain tx
├── contracts/
│   └── Solversal.sol    # Main smart contract (Solana)
├── config.js            # Game configuration & constants
├── package.json
└── .env.example
```

---

## Tokenomics

- **Token:** `$SVL`
- **Total supply:** 1,000,000,000
- **Farming pool:** 40%
- **Quest rewards:** 20%
- **Team & dev:** 15%
- **Liquidity:** 15%
- **Community:** 10%

---

## Socials

- **X (Twitter):** [@solversal](https://x.com/solversal)
- **Discord:** coming soon
- **Telegram:** coming soon
- **Website:** solversal.xyz

---

## License

MIT © 2025 Solversal
