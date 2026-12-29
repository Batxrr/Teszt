// FlyZone backend: Express + MySQL (XAMPP). Indítás: npm install, majd npm start
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mysql from "mysql2/promise";

const PORT = process.env.PORT || 3001;
const SECRET = process.env.JWT_SECRET || "flyzone-vizsgaremek-titok";
if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV === "production") { console.error("Élesben kötelező a JWT_SECRET környezeti változó."); process.exit(1); }
  console.warn("Figyelem: nincs JWT_SECRET beállítva, az alapértelmezett (fejlesztői) kulcsot használom.");
}

// XAMPP alapbeállítás: root felhasználó, jelszó nélkül
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "jarmuberles",
  charset: "utf8mb4",
  dateStrings: true, // a dátumok szövegként érkeznek (ÉÉÉÉ-HH-NN), időzóna-csúszás nélkül
});

const app = express();
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer" });
  next();
});
// Csak a weboldal címéről fogad kéréseket (más címhez: CORS_ORIGIN, vesszővel elválasztva)
const ORIGINS = (process.env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8080,http://127.0.0.1:8080,http://localhost:3000,http://localhost:4173,http://127.0.0.1:4173").split(",");
app.use(cors({ origin: ORIGINS }));
app.use(express.json({ limit: "20kb" }));

// Egyszerű próbálkozás-korlát a belépésre és a regisztrációra (találgatás ellen)
function limiter(max, windowMs) {
  const hits = new Map();
  setInterval(() => hits.clear(), windowMs).unref();
  return (req, res, next) => {
    const now = Date.now();
    const lista = (hits.get(req.ip) ?? []).filter((t) => now - t < windowMs);
    if (lista.length >= max) return res.status(429).json({ message: "Túl sok próbálkozás, próbáld újra később" });
    lista.push(now);
    hits.set(req.ip, lista);
    next();
  };
}
app.use(["/login", "/register"], limiter(Number(process.env.RATE_LIMIT_MAX || 30), 15 * 60 * 1000));

// Mai dátum a szerver helyi idejében (ÉÉÉÉ-HH-NN), nem UTC-ben
const ma = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

const hiba = (res, status, message, field) => res.status(status).json({ message, field });

// POST /register: név, email cím, telefonszám, jelszó
app.post("/register", async (req, res) => {
  try {
    const nev = String(req.body.nev ?? "").trim();
    const email = String(req.body.email ?? "").trim().toLowerCase();
    const telefon = String(req.body.telefon ?? "").trim();
    const jelszo = String(req.body.jelszo ?? "");

    if (!nev || nev.length > 100) return hiba(res, 400, "Add meg a neved (legfeljebb 100 karakter)", "nev");
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 150) return hiba(res, 400, "Adj meg érvényes email címet", "email");
    if (!/^[+\d][\d\s-]{6,}$/.test(telefon) || telefon.length > 30) return hiba(res, 400, "Adj meg érvényes telefonszámot", "telefon");
    if (jelszo.length < 8 || jelszo.length > 72) return hiba(res, 400, "A jelszó 8 és 72 karakter között legyen", "jelszo");

    const [foglalt] = await db.query("SELECT Felhasznalo_ID FROM Felhasznalo WHERE Felhasznalo_Email_cim = ?", [email]);
    if (foglalt.length) return hiba(res, 409, "Ezzel az email címmel már regisztráltak", "email");

    const hash = await bcrypt.hash(jelszo, 10);
    await db.query(
      "INSERT INTO Felhasznalo (Felhasznalonev, Felhasznalo_Email_cim, Felhasznalo_Telefonszam, Jelszo) VALUES (?, ?, ?, ?)",
      [nev, email, telefon, hash],
    );
    res.status(201).json({ message: "Sikeres regisztráció" });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return hiba(res, 409, "Ez a név már foglalt", "nev");
    console.error(e);
    hiba(res, 500, "Hiba történt, próbáld újra később");
  }
});

// POST /login: email cím, jelszó
app.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email ?? "").trim().toLowerCase();
    const jelszo = String(req.body.jelszo ?? "");
    if (!email) return hiba(res, 400, "Add meg az email címed", "email");
    if (!jelszo) return hiba(res, 400, "Add meg a jelszavad", "jelszo");

    const [rows] = await db.query(
      "SELECT Felhasznalo_ID, Felhasznalonev, Felhasznalo_Email_cim, Jelszo FROM Felhasznalo WHERE Felhasznalo_Email_cim = ?",
      [email],
    );
    const u = rows[0];
    if (!u) return hiba(res, 401, "Hibás e-mail vagy jelszó");
    if (u.Jelszo.startsWith("$2")) {
      if (!(await bcrypt.compare(jelszo, u.Jelszo))) return hiba(res, 401, "Hibás e-mail vagy jelszó");
    } else {
      // az adatbázis régi, titkosítatlan jelszava: egyezés esetén azonnal titkosítva visszamentjük
      if (u.Jelszo !== jelszo) return hiba(res, 401, "Hibás e-mail vagy jelszó");
      await db.query("UPDATE Felhasznalo SET Jelszo = ? WHERE Felhasznalo_ID = ?", [await bcrypt.hash(jelszo, 10), u.Felhasznalo_ID]);
    }

    const user = { id: u.Felhasznalo_ID, nev: u.Felhasznalonev, email: u.Felhasznalo_Email_cim };
    const token = jwt.sign(user, SECRET, { algorithm: "HS256", expiresIn: "7d" });
    res.status(200).json({ token, user });
  } catch (e) {
    console.error(e);
    hiba(res, 500, "Hiba történt, próbáld újra később");
  }
});


// ---- Termékek ----

// GET /jarmuvek: repülők és helikopterek listázása
app.get("/jarmuvek", async (_req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT j.Jarmu_ID, j.Jarmu_Gyarto, j.Modell, j.Jarmu_Tipus, j.Jarmu_Statusz, j.Jarmu_Gyartasi_ev,
              j.Ferohelyek, j.Napidij, j.Vetelar, j.Lajstromjel, p.Nev AS Pilota
       FROM Jarmu j LEFT JOIN Pilota p ON p.Pilota_ID = j.Pilota_ID ORDER BY j.Jarmu_ID`,
    );
    res.json(rows.map((r) => ({
      id: r.Jarmu_ID, manufacturer: r.Jarmu_Gyarto, model: r.Modell,
      type: r.Jarmu_Tipus === "Vitorlázó repülő" ? "Vitorlázó" : r.Jarmu_Tipus,
      status: r.Jarmu_Statusz, year: r.Jarmu_Gyartasi_ev, seats: r.Ferohelyek,
      dailyFee: Number(r.Napidij), price: Number(r.Vetelar), registration: r.Lajstromjel, pilot: r.Pilota ?? "",
    })));
  } catch (e) {
    console.error(e);
    hiba(res, 500, "Hiba történt, próbáld újra később");
  }
});

// GET /alkatreszek: alkatrészek listázása
app.get("/alkatreszek", async (_req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT Alkatresz_ID, Alkatresz, Alkatresz_Gyarto, Alkatresz_Gyartasi_ev, Alkatresz_Ar, Allapot, Alkatresz_Tipus, Alkatresz_Statusz FROM Alkatresz ORDER BY Alkatresz_ID",
    );
    res.json(rows.map((r) => ({
      id: r.Alkatresz_ID, name: r.Alkatresz, manufacturer: r.Alkatresz_Gyarto, year: r.Alkatresz_Gyartasi_ev,
      price: Number(r.Alkatresz_Ar), condition: r.Allapot, type: r.Alkatresz_Tipus, sold: r.Alkatresz_Statusz === "Eladva",
    })));
  } catch (e) {
    console.error(e);
    hiba(res, 500, "Hiba történt, próbáld újra később");
  }
});

// POST /alkatreszek: alkatrész eladásra kínálása (a belépett felhasználó az eladó)
app.post("/alkatreszek", auth, async (req, res) => {
  try {
    const nev = String(req.body.name ?? "").trim();
    const gyarto = String(req.body.manufacturer ?? "").trim();
    const ev = Number(req.body.year);
    const ar = Number(req.body.price);
    const allapot = String(req.body.condition ?? "");
    const tipus = String(req.body.type ?? "");
    if (!nev) return hiba(res, 400, "Add meg az alkatrész nevét", "name");
    if (!gyarto) return hiba(res, 400, "Add meg a gyártót", "manufacturer");
    if (!Number.isInteger(ev) || ev < 1950 || ev > new Date().getFullYear()) return hiba(res, 400, "Adj meg érvényes gyártási évet", "year");
    if (!Number.isFinite(ar) || ar <= 0) return hiba(res, 400, "Adj meg érvényes árat", "price");
    if (!["Új", "Használt", "Felújított"].includes(allapot)) return hiba(res, 400, "Válassz állapotot", "condition");
    if (!tipus) return hiba(res, 400, "Válassz típust", "type");
    await db.query(
      "INSERT INTO Alkatresz (Felhasznalo_ID, Alkatresz_Statusz, Alkatresz_Gyartasi_ev, Alkatresz_Gyarto, Alkatresz_Ar, Alkatresz, Allapot, Alkatresz_Tipus) VALUES (?, 'Elérhető', ?, ?, ?, ?, ?, ?)",
      [req.user.id, ev, gyarto, Math.round(ar), nev, allapot, tipus],
    );
    res.status(201).json({ message: "Hirdetés feladva!" });
  } catch (e) {
    console.error(e);
    hiba(res, 500, "Hiba történt, próbáld újra később");
  }
});

// ---- Rendelés ----

function auth(req, res, next) {
  const token = (req.headers.authorization ?? "").replace("Bearer ", "");
  try { req.user = jwt.verify(token, SECRET, { algorithms: ["HS256"] }); next(); }
  catch { hiba(res, 401, "Jelentkezz be a művelethez"); }
}

// POST /order: a kosár tartalma [{ tipus: "jarmu" | "alkatresz", id }]
app.post("/order", auth, async (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  if (!items.length) return hiba(res, 400, "A kosár üres");
  if (items.some((i) => !["jarmu", "alkatresz"].includes(i.tipus) || !Number.isInteger(i.id))) return hiba(res, 400, "Hibás kosár tartalom");

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    let osszeg = 0;
    for (const i of items) {
      if (i.tipus === "jarmu") {
        const [[j]] = await conn.query("SELECT Jarmu_Gyarto, Modell, Jarmu_Statusz, Vetelar FROM Jarmu WHERE Jarmu_ID = ? FOR UPDATE", [i.id]);
        if (!j) { await conn.rollback(); return hiba(res, 400, "Ismeretlen termék a kosárban"); }
        if (j.Jarmu_Statusz !== "Elérhető") { await conn.rollback(); return hiba(res, 409, `Ez a termék már nem elérhető: ${j.Jarmu_Gyarto} ${j.Modell}`); }
        await conn.query("INSERT INTO Vasarol (Felhasznalo_ID, Jarmu_ID, Vasarlasi_datum, Tenyleges_ar) VALUES (?, ?, CURDATE(), ?)", [req.user.id, i.id, j.Vetelar]);
        await conn.query("UPDATE Jarmu SET Jarmu_Statusz = 'Eladva' WHERE Jarmu_ID = ?", [i.id]);
        osszeg += Number(j.Vetelar);
      } else {
        const [[a]] = await conn.query("SELECT Alkatresz, Alkatresz_Statusz, Alkatresz_Ar, Felhasznalo_ID FROM Alkatresz WHERE Alkatresz_ID = ? FOR UPDATE", [i.id]);
        if (!a) { await conn.rollback(); return hiba(res, 400, "Ismeretlen termék a kosárban"); }
        if (a.Felhasznalo_ID === req.user.id) { await conn.rollback(); return hiba(res, 409, `A saját alkatrészedet nem vásárolhatod meg: ${a.Alkatresz}`); }
        if (a.Alkatresz_Statusz === "Eladva") { await conn.rollback(); return hiba(res, 409, `Ez a termék már elkelt: ${a.Alkatresz}`); }
        await conn.query("UPDATE Alkatresz SET Alkatresz_Statusz = 'Eladva' WHERE Alkatresz_ID = ?", [i.id]);
        osszeg += Number(a.Alkatresz_Ar);
      }
    }
    await conn.commit();
    res.status(201).json({ rendelesszam: "FZ-" + Date.now().toString(36).toUpperCase(), vegosszeg: osszeg });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    hiba(res, 500, "Hiba történt, próbáld újra később");
  } finally {
    conn.release();
  }
});

// ---- Élményrepülés és bérlés ----
// A foglalás közben a jármű sorát zároljuk (FOR UPDATE), így két egyidejű kérés sem foglalhatja le ugyanazt az időpontot.

async function foglal(res, jarmuId, mukodes) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[j]] = await conn.query("SELECT Jarmu_Statusz, Napidij FROM Jarmu WHERE Jarmu_ID = ? FOR UPDATE", [jarmuId]);
    if (!j) { await conn.rollback(); return hiba(res, 400, "Válassz járművet", "jarmu"); }
    const eredmeny = await mukodes(conn, j); // { hiba: [status, uzenet, mezo] } vagy { ok: törzs }
    if (eredmeny.hiba) { await conn.rollback(); return hiba(res, ...eredmeny.hiba); }
    await conn.commit();
    res.status(201).json(eredmeny.ok);
  } catch (e) {
    await conn.rollback();
    console.error(e);
    hiba(res, 500, "Hiba történt, próbáld újra később");
  } finally {
    conn.release();
  }
}

// POST /elmenyrepules: jármű, pilóta (a járműhöz tartozik), dátum, helyszín
app.post("/elmenyrepules", auth, async (req, res) => {
  const jarmuId = Number(req.body.jarmu);
  const datum = String(req.body.datum ?? "").trim();
  const ido = String(req.body.ido ?? "").trim();
  const helyszin = String(req.body.helyszin ?? "").trim();

  if (!Number.isInteger(jarmuId) || jarmuId < 1) return hiba(res, 400, "Válassz járművet", "jarmu");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) return hiba(res, 400, "Válassz dátumot", "datum");
  if (!/^\d{2}:\d{2}$/.test(ido)) return hiba(res, 400, "Válassz időpontot", "ido");
  if (!helyszin || helyszin.length > 100) return hiba(res, 400, "Válassz helyszínt", "helyszin");
  const idopont = `${datum} ${ido}:00`;
  const mikor = new Date(idopont.replace(" ", "T"));
  if (Number.isNaN(mikor.getTime()) || mikor <= new Date()) return hiba(res, 400, "Válassz jövőbeli időpontot", "datum");

  await foglal(res, jarmuId, async (conn, j) => {
    if (j.Jarmu_Statusz !== "Elérhető") return { hiba: [409, "Ez a jármű most nem foglalható", "jarmu"] };
    // ütközés: ugyanazt a járművet 2 órán belül már lefoglalták
    const [utk] = await conn.query("SELECT Elmenyrepules_ID FROM Elmenyrepules WHERE Jarmu_ID = ? AND ABS(TIMESTAMPDIFF(MINUTE, Idopont, ?)) < 120", [jarmuId, idopont]);
    if (utk.length) return { hiba: [409, "Ez az időpont már foglalt", "datum"] };
    const ar = Math.round((Number(j.Napidij) * 0.3) / 100) * 100;
    await conn.query("INSERT INTO Elmenyrepules (Felhasznalo_ID, Jarmu_ID, Elmenyrepules_Ar, Helyszin, Idopont) VALUES (?, ?, ?, ?, ?)", [req.user.id, jarmuId, ar, helyszin, idopont]);
    return { ok: { message: "Sikeres foglalás!", ar } };
  });
});

// POST /berles: jármű, kezdő dátum, záró dátum
app.post("/berles", auth, async (req, res) => {
  const jarmuId = Number(req.body.jarmu);
  const kezdo = String(req.body.kezdo ?? "").trim();
  const zaro = String(req.body.zaro ?? "").trim();
  const datum = /^\d{4}-\d{2}-\d{2}$/;

  if (!Number.isInteger(jarmuId) || jarmuId < 1) return hiba(res, 400, "Válassz járművet", "jarmu");
  if (!datum.test(kezdo) || Number.isNaN(Date.parse(kezdo))) return hiba(res, 400, "Add meg a kezdő dátumot", "kezdo");
  if (!datum.test(zaro) || Number.isNaN(Date.parse(zaro))) return hiba(res, 400, "Add meg a záró dátumot", "zaro");
  if (kezdo < ma()) return hiba(res, 400, "A kezdő dátum nem lehet a múltban", "kezdo");
  if (zaro < kezdo) return hiba(res, 400, "A záró dátum nem lehet a kezdő dátum előtt", "zaro");

  await foglal(res, jarmuId, async (conn, j) => {
    if (j.Jarmu_Statusz === "Eladva" || j.Jarmu_Statusz === "Karbantartás") return { hiba: [409, "Ez a jármű most nem bérelhető", "jarmu"] };
    // ütközés: van olyan bérlés, ami átfedi a kért időszakot
    const [utk] = await conn.query("SELECT Berles_ID FROM Berel WHERE Jarmu_ID = ? AND Kezdo_datum <= ? AND Zaro_datum >= ?", [jarmuId, zaro, kezdo]);
    if (utk.length) return { hiba: [409, "Ez az időpont már foglalt", "kezdo"] };
    const napok = Math.round((Date.parse(zaro) - Date.parse(kezdo)) / 86400000) + 1;
    const osszeg = napok * Number(j.Napidij);
    await conn.query("INSERT INTO Berel (Felhasznalo_ID, Jarmu_ID, Kezdo_datum, Zaro_datum, Napok_szama, Fizetett_osszeg) VALUES (?, ?, ?, ?, ?, ?)", [req.user.id, jarmuId, kezdo, zaro, napok, osszeg]);
    return { ok: { message: "Sikeres bérlés!", napok, osszeg } };
  });
});

// ---- Foglalásaim ----

// GET /foglalasaim: a belépett felhasználó bérlései és élményrepülései
app.get("/foglalasaim", auth, async (req, res) => {
  try {
    const [berlesek] = await db.query(
      `SELECT b.Berles_ID, b.Kezdo_datum, b.Zaro_datum, b.Napok_szama, b.Fizetett_osszeg, j.Jarmu_Gyarto, j.Modell, j.Jarmu_Tipus
       FROM Berel b JOIN Jarmu j ON j.Jarmu_ID = b.Jarmu_ID WHERE b.Felhasznalo_ID = ? ORDER BY b.Kezdo_datum DESC`,
      [req.user.id],
    );
    const [flights] = await db.query(
      `SELECT e.Elmenyrepules_ID, e.Idopont, e.Helyszin, e.Elmenyrepules_Ar, j.Jarmu_Gyarto, j.Modell, j.Jarmu_Tipus, p.Nev AS Pilota
       FROM Elmenyrepules e JOIN Jarmu j ON j.Jarmu_ID = e.Jarmu_ID LEFT JOIN Pilota p ON p.Pilota_ID = j.Pilota_ID
       WHERE e.Felhasznalo_ID = ? ORDER BY e.Idopont DESC`,
      [req.user.id],
    );
    const tipus = (t) => (t === "Vitorlázó repülő" ? "Vitorlázó" : t);
    res.json({
      berlesek: berlesek.map((r) => ({ id: r.Berles_ID, jarmu: `${r.Jarmu_Gyarto} ${r.Modell}`, tipus: tipus(r.Jarmu_Tipus), kezdo: r.Kezdo_datum, zaro: r.Zaro_datum, napok: r.Napok_szama, osszeg: Number(r.Fizetett_osszeg) })),
      elmenyrepulesek: flights.map((r) => ({ id: r.Elmenyrepules_ID, jarmu: `${r.Jarmu_Gyarto} ${r.Modell}`, tipus: tipus(r.Jarmu_Tipus), pilota: r.Pilota ?? "", helyszin: r.Helyszin, idopont: r.Idopont, ar: Number(r.Elmenyrepules_Ar) })),
    });
  } catch (e) {
    console.error(e);
    hiba(res, 500, "Hiba történt, próbáld újra később");
  }
});

// Ismeretlen végpont és hibás kérés (pl. szétesett JSON) mindig JSON választ kap
app.use((_req, res) => hiba(res, 404, "Ismeretlen végpont"));
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") return hiba(res, 400, "Hibás kérés");
  if (err.type === "entity.too.large") return hiba(res, 413, "Túl nagy kérés");
  console.error(err);
  hiba(res, 500, "Hiba történt, próbáld újra később");
});

db.query("SELECT 1").catch((e) => console.error("Nem érem el az adatbázist (fut a XAMPP MySQL, és megvan a jarmuberles adatbázis?):", e.code ?? e.message));

app.listen(PORT, () => console.log(`FlyZone backend: http://localhost:${PORT}`));
