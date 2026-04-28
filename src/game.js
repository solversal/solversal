const EventEmitter = require('eventemitter3');
const cron = require('node-cron');
const config = require('../config');
const Farmer = require('./farmer');
const Rewards = require('./rewards');
const Leaderboard = require('./leaderboard');

class SolversalGame extends EventEmitter {
    constructor() {
        super();
        this.players = new Map();
        this.epoch = 1;
        this.epochStartTime = Date.now();
        this.running = false;
        this.tickCount = 0;

        this.farmer = new Farmer(this);
        this.rewards = new Rewards(this);
        this.leaderboard = new Leaderboard(this);
    }

    async start() {
        if (this.running) return;
        this.running = true;

        console.log(`\n  SOLVERSAL v${config.game.version}`);
        console.log(`  Epoch #${this.epoch} started\n`);

        this._startGameLoop();
        this._scheduleEpochReset();
        this._scheduleDailyQuestReset();

        this.emit('start', { epoch: this.epoch });
    }

    stop() {
        this.running = false;
        this.emit('stop');
        console.log('Game engine stopped.');
    }

    addPlayer(walletAddress) {
        if (this.players.has(walletAddress)) return this.players.get(walletAddress);

        const player = {
            wallet: walletAddress,
            points: 0,
            stakedAmount: 0,
            multiplier: 1.0,
            streak: 0,
            lastActive: Date.now(),
            questsCompleted: 0,
            referredBy: null,
            referrals: [],
            joinedEpoch: this.epoch,
        };

        this.players.set(walletAddress, player);
        this.emit('player:join', player);
        return player;
    }

    getPlayer(walletAddress) {
        return this.players.get(walletAddress) || null;
    }

    getStats() {
        return {
            epoch: this.epoch,
            totalPlayers: this.players.size,
            uptime: Date.now() - this.epochStartTime,
            tickCount: this.tickCount,
            topPlayer: this.leaderboard.getTop(1)[0] || null,
        };
    }

    _startGameLoop() {
        const tick = () => {
            if (!this.running) return;
            this.tickCount++;
            this._processFarmingTick();
            this.emit('tick', { tick: this.tickCount, epoch: this.epoch });
            setTimeout(tick, config.game.tickInterval);
        };
        setTimeout(tick, config.game.tickInterval);
    }

    _processFarmingTick() {
        for (const [wallet, player] of this.players) {
            if (player.stakedAmount > 0) {
                const earned = this.farmer.calculateTickYield(player);
                player.points += earned;
                this.leaderboard.update(wallet, player.points);
            }
        }
    }

    _scheduleEpochReset() {
        // runs every 24 hours
        cron.schedule('0 0 * * *', () => {
            this._closeEpoch();
        });
    }

    _closeEpoch() {
        console.log(`\n  Epoch #${this.epoch} closing...`);
        this.rewards.distributeEpochRewards(this.epoch);
        this.epoch++;
        this.epochStartTime = Date.now();
        this.leaderboard.reset();
        this.emit('epoch:close', { epoch: this.epoch - 1 });
        console.log(`  Epoch #${this.epoch} started\n`);
    }

    _scheduleDailyQuestReset() {
        cron.schedule(`0 ${config.quests.dailyResetHour} * * *`, () => {
            this.emit('quests:reset');
        });
    }
}

// bootstrap
if (require.main === module) {
    const game = new SolversalGame();
    game.start();

    game.on('tick', ({ tick }) => {
        if (tick % 12 === 0) {
            const stats = game.getStats();
            console.log(`[tick ${tick}] players=${stats.totalPlayers}  epoch=${stats.epoch}`);
        }
    });

    process.on('SIGINT', () => {
        game.stop();
        process.exit(0);
    });
}

module.exports = SolversalGame;
