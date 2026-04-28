const { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } = require('@solana/web3.js');
const config = require('../config');

class Wallet {
    constructor() {
        this.connection = new Connection(config.rpc.endpoint, config.rpc.commitment);
        this.connectedWallet = null;
    }

    async connect(publicKeyString) {
        try {
            const pubkey = new PublicKey(publicKeyString);
            this.connectedWallet = pubkey;
            const balance = await this.getBalance(publicKeyString);
            return { address: publicKeyString, balance };
        } catch (err) {
            throw new Error(`Failed to connect wallet: ${err.message}`);
        }
    }

    disconnect() {
        this.connectedWallet = null;
    }

    async getBalance(publicKeyString) {
        const pubkey = new PublicKey(publicKeyString);
        const lamports = await this.connection.getBalance(pubkey);
        return lamports / LAMPORTS_PER_SOL;
    }

    async getTokenBalance(publicKeyString, mintAddress) {
        try {
            const pubkey = new PublicKey(publicKeyString);
            const mint = new PublicKey(mintAddress);
            const accounts = await this.connection.getParsedTokenAccountsByOwner(pubkey, { mint });

            if (accounts.value.length === 0) return 0;
            return accounts.value[0].account.data.parsed.info.tokenAmount.uiAmount;
        } catch {
            return 0;
        }
    }

    async sendTransaction(fromKey, toAddress, amountSol) {
        if (!this.connectedWallet) throw new Error('No wallet connected');

        const toPubkey = new PublicKey(toAddress);
        const transaction = new Transaction().add(
            SystemProgram.transfer({
                fromPubkey: fromKey.publicKey,
                toPubkey,
                lamports: amountSol * LAMPORTS_PER_SOL,
            })
        );

        const { blockhash } = await this.connection.getLatestBlockhash();
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = fromKey.publicKey;

        const signature = await this.connection.sendTransaction(transaction, [fromKey]);
        await this.connection.confirmTransaction(signature, config.rpc.commitment);
        return signature;
    }

    async getTransactionHistory(publicKeyString, limit = 20) {
        const pubkey = new PublicKey(publicKeyString);
        const signatures = await this.connection.getSignaturesForAddress(pubkey, { limit });
        return signatures.map(s => ({
            signature: s.signature,
            slot: s.slot,
            timestamp: s.blockTime ? new Date(s.blockTime * 1000).toISOString() : null,
            err: s.err,
        }));
    }

    isValidAddress(address) {
        try {
            new PublicKey(address);
            return true;
        } catch {
            return false;
        }
    }
}

module.exports = Wallet;
