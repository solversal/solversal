const config = require('../config');

class Farmer {
    constructor(game) {
        this.game = game;
    }

    stake(player, amount) {
        if (amount < config.farming.stakeMinAmount) {
            throw new Error(`Minimum stake is ${config.farming.stakeMinAmount} $SVL`);
        }
        if (amount > config.farming.stakeMaxAmount) {
            throw new Error(`Maximum stake is ${config.farming.stakeMaxAmount} $SVL`);
        }

        player.stakedAmount += amount;
        player.lastActive = Date.now();
        this.game.emit('farmer:stake', { wallet: player.wallet, amount, total: player.stakedAmount });
        return player;
    }

    unstake(player, amount) {
        if (amount > player.stakedAmount) {
            throw new Error('Insufficient staked balance');
        }

        player.stakedAmount -= amount;
        player.lastActive = Date.now();
        this.game.emit('farmer:unstake', { wallet: player.wallet, amount, remaining: player.stakedAmount });
        return player;
    }

    compound(player) {
        if (player.points <= 0) throw new Error('No points to compound');

        const bonusBefore = player.multiplier;
        player.multiplier = Math.min(
            player.multiplier + config.farming.compoundBonus,
            config.farming.maxMultiplier
        );
        player.stakedAmount += player.points;
        player.points = 0;
        player.lastActive = Date.now();

        this.game.emit('farmer:compound', {
            wallet: player.wallet,
            multiplierBefore: bonusBefore,
            multiplierAfter: player.multiplier,
        });
        return player;
    }

    calculateTickYield(player) {
        const ticksPerHour = (60 * 60 * 1000) / config.game.tickInterval;
        const basePerTick = config.farming.baseYieldPerHour / ticksPerHour;
        const stakeBonus = Math.log10(player.stakedAmount + 1) * 0.5;
        const streakBonus = Math.min(player.streak * config.quests.streakBonusPerDay, config.quests.maxStreak * config.quests.streakBonusPerDay);

        return basePerTick * player.multiplier * (1 + stakeBonus) * (1 + streakBonus);
    }

    getMultiplierBreakdown(player) {
        return {
            base: 1.0,
            compound: player.multiplier - 1.0,
            streak: Math.min(player.streak * config.quests.streakBonusPerDay, 3.0),
            stakeBonus: Math.log10(player.stakedAmount + 1) * 0.5,
            total: player.multiplier,
        };
    }

    harvest(player) {
        const earned = player.points;
        if (earned <= 0) throw new Error('Nothing to harvest');

        player.points = 0;
        player.lastActive = Date.now();

        this.game.emit('farmer:harvest', { wallet: player.wallet, earned });
        return earned;
    }
}

module.exports = Farmer;
