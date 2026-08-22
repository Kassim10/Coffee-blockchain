import crypto from "crypto";

export class Blockchain {
    constructor() {
        this.chain = [];
        this.pendingTransactions = [];

        this.difficulty = process.env.NODE_ENV === "test" ? 1 : 2;

        this.createGenesisBlock();
    }

    createGenesisBlock() {
        const genesisBlock = {
            index: 0,
            timestamp: Date.now(),
            transactions: [],
            previousHash: "0",
            nonce: 0
        };

        genesisBlock.hash = this.calculateHash(genesisBlock);

        this.chain.push(genesisBlock);
    }

    calculateHash(block) {
        const data =
            block.index +
            block.previousHash +
            JSON.stringify(block.transactions) +
            block.nonce;

        return crypto
            .createHash("sha256")
            .update(data)
            .digest("hex");
    }

    mineBlock(block) {
        block.nonce = 0;

        while (true) {
            block.hash = this.calculateHash(block);

            if (block.hash.startsWith("0".repeat(this.difficulty))) {
                return block;
            }

            block.nonce++;
        }
    }


    addTransaction(transaction) {
        const requiredFields = ["sender", "recipient", "batchId", "weightKg"];

        for (const field of requiredFields) {
            if (
                transaction[field] === undefined ||
                transaction[field] === null ||
                transaction[field] === ""
            ) {
                throw new Error(`Missing field: ${field}`);
            }
        }

        if (typeof transaction.weightKg !== "number" || transaction.weightKg <= 0) {
            throw new Error("weightKg must be a positive number");
        }

        this.pendingTransactions.push(transaction);

        return transaction;
    }

minePendingTransactions() {
    const newBlock = {
        index: this.chain.length,
        timestamp: Date.now(),
        transactions: [...this.pendingTransactions],
        previousHash: this.chain[this.chain.length - 1].hash,
        nonce: 0
    };

    this.mineBlock(newBlock);

    this.chain.push(newBlock);
    this.pendingTransactions = [];

    return newBlock;
}
}