const express = require("express");
const path = require("path");
const { initDatabase, getCvData, saveCvData } = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

app.get("/api/cv", function (_req, res) {
  try {
    res.json(getCvData());
  } catch (error) {
    res.status(500).json({ message: "Gagal memuat data CV.", error: error.message });
  }
});

app.put("/api/cv", function (req, res) {
  try {
    const body = req.body;

    if (!body || typeof body !== "object" || !body.profile) {
      return res.status(400).json({ message: "Format data CV tidak valid." });
    }

    const result = saveCvData(body);
    res.json({
      message: "CV berhasil disimpan.",
      updatedAt: result.updatedAt,
      data: result.data
    });
  } catch (error) {
    res.status(500).json({ message: "Gagal menyimpan data CV.", error: error.message });
  }
});

app.get("*", function (_req, res) {
  res.sendFile(path.join(__dirname, "index.html"));
});

initDatabase()
  .then(function () {
    app.listen(PORT, function () {
      console.log("Server CV berjalan di http://localhost:" + PORT);
    });
  })
  .catch(function (error) {
    console.error("Gagal menginisialisasi database:", error);
    process.exit(1);
  });
