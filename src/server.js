import express from "express";
import { Blockchain } from "./blockchain.js";

const app = express();

app.use(express.json());

export const blockchain = new Blockchain();

app.get("/blockchain", (req, res) => {
    res.status(200).json({
        chain: blockchain.chain,
        pendingTransactions: blockchain.pendingTransactions
    });
});

app.post("/transactions", (req, res) => {
    try {
        const transaction = blockchain.addTransaction(req.body);

        res.status(201).json({
            message: "Transaction added successfully",
            transaction
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

app.post("/mine", (req, res) => {
    if (blockchain.pendingTransactions.length === 0) {
        return res.status(400).json({
            error: "No pending transactions to mine"
        });
    }

    const block = blockchain.minePendingTransactions();

    res.status(201).json({
        message: "Block mined successfully",
        block
    });
});

const PORT = process.env.PORT || 3000;

if (process.env.NODE_ENV !== "test") {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

export default app;