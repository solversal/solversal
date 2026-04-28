class Leaderboard {
    constructor(game) {
        this.game = game;
        this.scores = new Map();
        this.snapshots = [];
    }

    update(wallet, points) {
        this.scores.set(wallet, points);
    }

    getTop(n = 100) {
        return [...this.scores.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, n)
            .map(([wallet, points], index) => ({
                rank: index + 1,
                wallet,
                points: Math.floor(points),
            }));
    }

    getRank(wallet) {
        const sorted = [...this.scores.entries()].sort((a, b) => b[1] - a[1]);
        const index = sorted.findIndex(([w]) => w === wallet);
        return index === -1 ? null : index + 1;
    }

    getScore(wallet) {
        return this.scores.get(wallet) || 0;
    }

    snapshot(epoch) {
        this.snapshots.push({
            epoch,
            timestamp: Date.now(),
            top10: this.getTop(10),
            totalPlayers: this.scores.size,
        });
    }

    reset() {
        this.snapshot(this.game.epoch);
        this.scores.clear();
        this.game.emit('leaderboard:reset', { epoch: this.game.epoch });
    }

    getLastSnapshot() {
        return this.snapshots[this.snapshots.length - 1] || null;
    }
}

module.exports = Leaderboard;
