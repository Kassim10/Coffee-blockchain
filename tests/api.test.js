import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app, { blockchain } from "../src/server.js";

describe("Blockchain API", () => {
    beforeEach(() => {
        blockchain.chain = [];
        blockchain.pendingTransactions = [];
        blockchain.createGenesisBlock();
    });

    it("GET /blockchain should return the blockchain", async () => {
        const response = await request(app).get("/blockchain");

        expect(response.status).toBe(200);
        expect(response.body.chain).toBeDefined();
        expect(response.body.pendingTransactions).toBeDefined();
        expect(response.body.chain).toHaveLength(1);
    });

    it("POST /transactions should add a valid transaction", async () => {
        const transaction = {
            sender: "Coffee Farm A",
            recipient: "Roastery B",
            batchId: "COFFEE-100",
            weightKg: 300
        };

        const response = await request(app)
            .post("/transactions")
            .send(transaction);

        expect(response.status).toBe(201);
        expect(response.body.transaction).toEqual(transaction);
        expect(blockchain.pendingTransactions).toHaveLength(1);
    });

    it("POST /transactions should reject an invalid transaction", async () => {
        const response = await request(app)
            .post("/transactions")
            .send({
                sender: "Coffee Farm A",
                recipient: "Roastery B"
            });

        expect(response.status).toBe(400);
        expect(response.body.error).toBeDefined();
    });

    it("POST /mine should mine pending transactions", async () => {
        await request(app)
            .post("/transactions")
            .send({
                sender: "Coffee Farm A",
                recipient: "Roastery B",
                batchId: "COFFEE-101",
                weightKg: 200
            });

        const response = await request(app).post("/mine");

        expect(response.status).toBe(201);
        expect(response.body.block).toBeDefined();
        expect(response.body.block.transactions).toHaveLength(1);
        expect(blockchain.chain).toHaveLength(2);
        expect(blockchain.pendingTransactions).toHaveLength(0);
    });

    it("POST /mine should reject mining when no transactions are pending", async () => {
        const response = await request(app).post("/mine");

        expect(response.status).toBe(400);
        expect(response.body.error).toBeDefined();
    });
});