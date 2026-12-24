require("dotenv").config();
const express = require("express");

const app = express();
app.use(express.json());

const db = require("./db");
const { processScan, isValidRepoUrl } = require("./scanner");

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.post("/api/scans", async (req, res) => {
    const {repoUrl} = req.body;

    if(!isValidRepoUrl(repoUrl)) {
        return res.status(400).json({ error: "Invalid Github repo URL" });
    }

    try {
        const result = await db.query(
            `INSERT INTO scans (repo_url) VALUES ($1) RETURNING id`, [repoUrl]
        );
        const scanId = result.rows[0].id;

        processScan(scanId).catch((err) => console.error("ProcessScan crashed: ", err.message));

        res.status(201).json({ id: scanId, status: "queued" });
    }
    catch(err) {
        console.error(err);
        res.status(500).json({ error: "Could Not Create Scan" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on PORT ${PORT}`);
});