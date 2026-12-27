const db = require("./db");

db.query("SELECT * FROM scans")
  .then((res) => console.log(res.rows))
  .catch((err) => console.error("DB error:", err.message))
  .finally(() => process.exit());