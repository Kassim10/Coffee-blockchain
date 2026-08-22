import { describe, it, expect } from "vitest";
import { Blockchain } from "../src/blockchain.js";

describe("Blockchain - hashing", () => {
    it("should generate a SHA-256 hash for a block", () => {
        const blockchain = new Blockchain();

        const block = {
            index: 1,
            timestamp: Date.now(),
            transactions: [],
            previousHash: "abc123",
            nonce: 0
        };

        const hash = blockchain.calculateHash(block);

        expect(hash).toBeDefined();
        expect(typeof hash).toBe("string");
        expect(hash).toHaveLength(64);
    });

    it("should generate the same hash for the same block data", () => {
        const blockchain = new Blockchain();

        const block = {
            index: 1,
            timestamp: 123456789,
            transactions: [],
            previousHash: "abc123",
            nonce: 0
        };

        const hash1 = blockchain.calculateHash(block);
        const hash2 = blockchain.calculateHash(block);

        expect(hash1).toBe(hash2);
    });
});

describe("Blockchain - proof of work", () => {
    it("should mine a block with a valid proof of work", () => {
        const blockchain = new Blockchain();

        const block = {
            index: 1,
            timestamp: Date.now(),
            transactions: [],
            previousHash: blockchain.chain[0].hash,
            nonce: 0
        };

        const minedBlock = blockchain.mineBlock(block);

        expect(minedBlock.hash).toBeDefined();
        expect(minedBlock.nonce).toBeGreaterThanOrEqual(0);
        expect(minedBlock.hash.startsWith("0".repeat(blockchain.difficulty))).toBe(true);
    });
});

describe("Blockchain - transactions", () => {
    it("should add a valid transaction to pending transactions", () => {
        const blockchain = new Blockchain();

        const transaction = {
            sender: "Coffee Farm A",
            recipient: "Roastery B",
            batchId: "COFFEE-001",
            weightKg: 500
        };

        blockchain.addTransaction(transaction);

        expect(blockchain.pendingTransactions).toHaveLength(1);
        expect(blockchain.pendingTransactions[0]).toEqual(transaction);
    });

    it("should reject a transaction with missing fields", () => {
        const blockchain = new Blockchain();

        const invalidTransaction = {
            sender: "Coffee Farm A",
            recipient: "Roastery B"
        };

        expect(() => {
            blockchain.addTransaction(invalidTransaction);
        }).toThrow("Missing field");
    });

    it("should reject a transaction with invalid weight", () => {
        const blockchain = new Blockchain();

        const invalidTransaction = {
            sender: "Coffee Farm A",
            recipient: "Roastery B",
            batchId: "COFFEE-002",
            weightKg: -50
        };

        expect(() => {
            blockchain.addTransaction(invalidTransaction);
        }).toThrow("weightKg must be a positive number");
    });
});

describe("Blockchain - pending transaction mining", () => {
    it("should mine pending transactions into a new block", () => {
        const blockchain = new Blockchain();

        blockchain.addTransaction({
            sender: "Coffee Farm A",
            recipient: "Roastery B",
            batchId: "COFFEE-003",
            weightKg: 250
        });

        const minedBlock = blockchain.minePendingTransactions();

        expect(blockchain.chain).toHaveLength(2);
        expect(minedBlock.transactions).toHaveLength(1);
        expect(minedBlock.transactions[0].batchId).toBe("COFFEE-003");
        expect(blockchain.pendingTransactions).toHaveLength(0);
        expect(minedBlock.previousHash).toBe(blockchain.chain[0].hash);
    });
});