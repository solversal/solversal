const config = require('../config');

class Rewards {
    constructor(game) {
        this.game = game;
        this.history = [];
    }

    distributeEpochRewards(epoch) {
        const top = this.game.leaderboard.getTop(100);
        const pool = config.leaderboard.epochBonusPool;
        const distributions = [];

        top.forEach((entry, index) => {
            const rank = index + 1;
            const share = this._getRankShare(rank);
            const amount = Math.floor(pool * share);

            if (amount > 0) {
                const player = this.game.getPlayer(entry.wallet);
                if (player) {
                    distributions.push({ wallet: entry.wallet, rank, amount });
                    this.game.emit('rewards:epoch', { wallet: entry.wallet, rank, amount, epoch });
                }
            }
        });

        this.history.push({ epoch, pool, distributions, timestamp: Date.now() });
        console.log(`  Epoch #${epoch} rewards: distributed ${pool} $SVL to ${distributions.length} players`);
        return distributions;
    }

    distributeQuestReward(player, quest) {
        const base = quest.rewardBase || 100;
        const multiplied = base * player.multiplier * config.quests.bonusMultiplierOnComplete;

        player.points += multiplied;
        player.questsCompleted++;
        player.streak = Math.min(player.streak + 1, config.quests.maxStreak);
        player.lastActive = Date.now();

        this.game.emit('rewards:quest', {
            wallet: player.wallet,
            quest: quest.id,
            reward: multiplied,
            streak: player.streak,
        });

        return multiplied;
    }

    distributeReferralReward(referrer, referee, earnedAmount) {
        let current = referrer;
        let depth = 0;

        while (current && depth < config.referrals.maxDepth) {
            const cut = earnedAmount * config.referrals.rewardPercent * Math.pow(0.5, depth);
            current.points += cut;

            this.game.emit('rewards:referral', {
                wallet: current.wallet,
                from: referee.wallet,
                amount: cut,
                depth,
            });

            const nextWallet = current.referredBy;
            current = nextWallet ? this.game.getPlayer(nextWallet) : null;
            depth++;
        }
    }

    getHistory(limit = 10) {
        return this.history.slice(-limit);
    }

    _getRankShare(rank) {
        const { rankBonuses } = config.leaderboard;
        const keys = Object.keys(rankBonuses).map(Number).sort((a, b) => a - b);

        for (const threshold of keys) {
            if (rank <= threshold) return rankBonuses[threshold];
        }
        return 0;
    }
}

module.exports = Rewards;
