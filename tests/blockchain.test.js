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