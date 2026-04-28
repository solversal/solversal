require('dotenv').config();

module.exports = {
    game: {
        name: 'Solversal',
        version: '0.9.1',
        epochDuration: 24 * 60 * 60 * 1000, // 24 hours in ms
        tickInterval: 5000,                   // game loop tick every 5s
        maxPlayersPerEpoch: 50000,
    },

    farming: {
        baseYieldPerHour: 10,        // base points earned per hour
        maxMultiplier: 10.0,
        compoundBonus: 0.05,         // +5% yield per compound
        stakeMinAmount: 1,
        stakeMaxAmount: 1_000_000,
    },

    quests: {
        dailyResetHour: 0,           // UTC midnight
        weeklyResetDay: 1,           // Monday
        bonusMultiplierOnComplete: 2.0,
        streakBonusPerDay: 0.1,      // +10% per streak day
        maxStreak: 30,
    },

    leaderboard: {
        topN: 100,
        epochBonusPool: 500_000,     // $SVL distributed to top 100 each epoch
        rankBonuses: {
            1:  0.15,   // 15% of pool
            2:  0.10,
            3:  0.08,
            10: 0.03,
            50: 0.01,
        },
    },

    referrals: {
        rewardPercent: 0.05,         // 5% of referee's earnings
        maxDepth: 3,                 // 3-level referral chain
    },

    token: {
        symbol: 'SVL',
        decimals: 9,
        totalSupply: 1_000_000_000,
        farmingPool: 0.40,
        questPool: 0.20,
    },

    rpc: {
        endpoint: process.env.SOLANA_RPC || 'https://api.mainnet-beta.solana.com',
        commitment: 'confirmed',
    },

    social: {
        twitter: 'https://x.com/solversal',
        discord: null,
        telegram: null,
        website: 'https://solversal.xyz',
    },
};
