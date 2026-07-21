const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "cv.db");
let db;

const defaultCvData = {
  profile: {
    name: "Purwana Rijki Pirmansah",
    tagline: "Informatics Student | Web Developer Enthusiast",
    photo: "img/profil.jpg",
    email: "purwanarizki0@gmail.com",
    phone: "+6283817208714",
    location: "Bandung, Jawa Barat",
    linkedin: "https://id.linkedin.com/in/purwana-rijki-795a8927a"
  },
  education: [
    {
      title: "Universitas Bale Bandung",
      period: "2023 - Sekarang",
      description: "S1 Teknik Informatika - IPK 3,67"
    },
    {
      title: "SMK Pasundan 1 Banjaran",
      period: "2021 - 2023",
      description: "Teknik Komputer dan Jaringan"
    }
  ],
  experience: [
    {
      title: "PKL di DISLITBANGAU",
      period: "Juli 2022 - September 2022",
      description:
        "Bertugas membantu administrasi perkantoran, pengelolaan surat masuk/keluar, pengarsipan dokumen, serta penginputan data ke sistem internal."
    }
  ],
  projects: [
    {
      title: "Website Pemesanan Hotel",
      description:
        "Mengembangkan website pemesanan hotel dengan PHP, meliputi registrasi, login, pencarian kamar, pemesanan, dan panel admin."
    },
    {
      title: "Website E-Commerce Keripik Singkong",
      description:
        "Membangun website e-commerce menggunakan Python Flask dengan fitur katalog produk, keranjang, dan checkout."
    },
    {
      title: "Aplikasi Analisis Sentimen",
      description:
        "Membuat aplikasi analisis sentimen berbasis Flask dan LSTM untuk klasifikasi komentar menjadi positif, negatif, atau netral."
    },
    {
      title: "Aplikasi Desktop Kasir Coffee Shop",
      description:
        "Mengembangkan aplikasi kasir berbasis Java untuk manajemen menu, pemrosesan pesanan, hitung total, dan cetak struk."
    }
  ],
  skills: {
    tools: ["Word", "Excel", "PowerPoint"],
    programming: ["HTML", "CSS", "JavaScript", "PHP", "C#", "Java", "Python"],
    frameworks: ["Bootstrap", "Flask", "Swing", "Unity", "MySQL"]
  },
  certifications: [
    "VSGA Junior Web Developer - Digitalent Kominfo",
    "Sertifikasi BNSP Junior Web Developer - Digitalent Kominfo",
    "Dasar Kecerdasan Buatan (AI) - Dicoding",
    "Belajar Dasar Pemrograman JavaScript, Java, dan Web - Dicoding",
    "Dasar Cloud Computing & Generative AI (AWS) - Dicoding",
    "Belajar Dasar-dasar DevOps - Dicoding"
  ],
  footer: "© 2026 Purwana Rijki Pirmansah. All rights reserved."
};

function persistDb() {
  const exported = db.export();
  fs.writeFileSync(dbPath, Buffer.from(exported));
}

async function initDatabase() {
  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS cv_data (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  const existing = db.exec("SELECT id FROM cv_data WHERE id = 1");
  if (!existing.length || !existing[0].values.length) {
    saveCvData(defaultCvData);
  }
}

function getCvData() {
  const result = db.exec("SELECT data FROM cv_data WHERE id = 1");

  if (!result.length || !result[0].values.length) {
    saveCvData(defaultCvData);
    return defaultCvData;
  }

  return JSON.parse(result[0].values[0][0]);
}

function saveCvData(data) {
  const payload = JSON.stringify(data);
  const updatedAt = new Date().toISOString();

  db.run("DELETE FROM cv_data WHERE id = 1");
  db.run(
    "INSERT INTO cv_data (id, data, updated_at) VALUES (?, ?, ?)",
    [1, payload, updatedAt]
  );

  persistDb();
  return { data, updatedAt };
}

module.exports = {
  initDatabase,
  getCvData,
  saveCvData,
  defaultCvData
};
