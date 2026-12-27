require("dotenv").config();
const express = require("express");
const rateLimit = require("express-rate-limit");

const scanLimiter = rateLimit({
    windowMs: 60*60*1000,
    limit: Number(process.env.SCAN_LIMIT) || 5,
    message: { error: "too many scans, try again later" }, 
});

const app = express();
app.set("trust proxy", 1);
app.use(express.json());

const cors = require("cors");
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));

const db = require("./db");
const { processScan, isValidRepoUrl } = require("./scanner");

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.post("/api/scans", scanLimiter, async (req, res) => {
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

app.get("/api/scans/:id", async (req, res) => {
    try {
        const scan = await db.query(`SELECT * FROM scans WHERE id = $1`, [req.params.id]);
        if(scan.rows.length === 0) {
            return res.status(404).json({ error: "Scan Not Found" });
        }
        
        const findings = await db.query(
            `SELECT * FROM findings WHERE scan_id = $1
            ORDER BY CASE severity WHEN 'ERROR' THEN 1 WHEN 'WARNING' THEN 2 ELSE 3 END, id`,
            [req.params.id]
        );
        res.json({ ...scan.rows[0], findings: findings.rows });
    }
    catch(err) {
        console.error(err);
        res.status(500).json({ error: "Could Not Load Scan" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on PORT ${PORT}`);
});