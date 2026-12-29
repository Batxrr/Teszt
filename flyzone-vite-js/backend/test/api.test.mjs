// Automata tesztek a FlyZone backendhez.
// Futtatás: előbb indítsd el a backendet (npm start), majd egy másik terminálban: npm test
import test from "node:test";
import assert from "node:assert/strict";

const API = process.env.API_URL || "http://localhost:3001";

async function call(method, path, body, token) {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data = {};
  try { data = await res.json(); } catch { /* üres válasz */ }
  return { status: res.status, data };
}

const stamp = Date.now();
const user = (n) => ({ nev: `Teszt ${n} ${stamp}`, email: `teszt${n}.${stamp}@example.com`, telefon: "+36 30 123 4567", jelszo: "titkos12" });
const A = user("a");
const B = user("b");
const dateIn = (days) => {
  const d = new Date(Date.now() + days * 864e5);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const farDay = () => 200 + Math.floor(Math.random() * 600); // távoli nap, hogy ne ütközzön korábbi tesztadattal
let tokenA, tokenB, vehicle;

test("regisztráció: sikeres (201)", async () => {
  assert.equal((await call("POST", "/register", A)).status, 201);
  assert.equal((await call("POST", "/register", B)).status, 201);
});

test("regisztráció: foglalt email (409), hibás adatok (400)", async () => {
  const dup = await call("POST", "/register", { ...A, nev: "Más Név " + stamp });
  assert.equal(dup.status, 409);
  assert.equal(dup.data.field, "email");
  assert.equal((await call("POST", "/register", { ...user("c"), nev: "" })).data.field, "nev");
  assert.equal((await call("POST", "/register", { ...user("c"), email: "nem-email" })).data.field, "email");
  assert.equal((await call("POST", "/register", { ...user("c"), jelszo: "rövid" })).data.field, "jelszo");
});

test("bejelentkezés: siker (200) és hibás adatok (401, 400)", async () => {
  const ok = await call("POST", "/login", { email: A.email, jelszo: A.jelszo });
  assert.equal(ok.status, 200);
  assert.ok(ok.data.token);
  tokenA = ok.data.token;
  tokenB = (await call("POST", "/login", { email: B.email, jelszo: B.jelszo })).data.token;
  assert.equal((await call("POST", "/login", { email: A.email, jelszo: "rossz-jelszo" })).status, 401);
  assert.equal((await call("POST", "/login", { email: "nincs@example.com", jelszo: "titkos12" })).status, 401);
  assert.equal((await call("POST", "/login", { email: "", jelszo: "" })).status, 400);
});

test("termékek listázása (GET /jarmuvek, GET /alkatreszek)", async () => {
  const j = await call("GET", "/jarmuvek");
  assert.equal(j.status, 200);
  assert.ok(Array.isArray(j.data) && j.data.length > 0, "a jarmuvek táblában kell legyen adat");
  vehicle = j.data.find((v) => v.status === "Elérhető");
  assert.ok(vehicle, "kell legalább egy elérhető jármű");
  assert.equal((await call("GET", "/alkatreszek")).status, 200);
});

test("védett végpontok belépés nélkül: 401", async () => {
  for (const [m, p] of [["POST", "/order"], ["POST", "/berles"], ["POST", "/elmenyrepules"], ["POST", "/alkatreszek"], ["GET", "/foglalasaim"]]) {
    assert.equal((await call(m, p, m === "GET" ? undefined : {})).status, 401, `${m} ${p}`);
  }
});

test("hibás kérés és ismeretlen végpont mindig JSON-t ad", async () => {
  assert.equal((await call("GET", "/nincs-ilyen")).status, 404);
  const res = await fetch(API + "/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{hibás json" });
  assert.equal(res.status, 400);
  assert.ok((await res.json()).message);
});

test("alkatrész: hirdetés, saját alkatrész nem vehető meg, más megveheti egyszer", async () => {
  const name = `Teszt légcsavar ${stamp}`;
  assert.equal((await call("POST", "/alkatreszek", { name: "", manufacturer: "X", year: 2020, price: 1000, condition: "Új", type: "Motor" }, tokenA)).status, 400);
  assert.equal((await call("POST", "/alkatreszek", { name, manufacturer: "Hartzell", year: 2021, price: 123000, condition: "Használt", type: "Légcsavar" }, tokenA)).status, 201);
  const part = (await call("GET", "/alkatreszek")).data.find((p) => p.name === name);
  assert.ok(part);
  const item = [{ tipus: "alkatresz", id: part.id }];
  assert.equal((await call("POST", "/order", { items: item }, tokenA)).status, 409, "saját alkatrész");
  const buy = await call("POST", "/order", { items: item }, tokenB);
  assert.equal(buy.status, 201);
  assert.equal(buy.data.vegosszeg, 123000);
  assert.equal((await call("POST", "/order", { items: item }, tokenB)).status, 409, "már elkelt");
  assert.equal((await call("POST", "/order", { items: [] }, tokenB)).status, 400, "üres kosár");
});

test("bérlés: siker, átfedés (409), múltbeli kezdés (400), közvetlenül utána szabad", async () => {
  const off = farDay();
  const book = (a, b) => call("POST", "/berles", { jarmu: vehicle.id, kezdo: dateIn(off + a), zaro: dateIn(off + b) }, tokenB);
  const ok = await book(0, 2);
  assert.equal(ok.status, 201);
  assert.equal(ok.data.napok, 3);
  assert.equal(ok.data.osszeg, 3 * vehicle.dailyFee);
  const overlap = await book(1, 3);
  assert.equal(overlap.status, 409);
  assert.equal(overlap.data.message, "Ez az időpont már foglalt");
  assert.equal((await call("POST", "/berles", { jarmu: vehicle.id, kezdo: "2020-01-01", zaro: "2020-01-02" }, tokenB)).status, 400);
  assert.equal((await book(5, 4)).status, 400, "záró dátum a kezdő előtt");
  assert.equal((await book(3, 4)).status, 201, "a következő nap már szabad");
});

test("bérlés: 6 egyidejű kérés közül pontosan egy sikerül", async () => {
  const off = farDay() + 700;
  const results = await Promise.all(Array.from({ length: 6 }, () => call("POST", "/berles", { jarmu: vehicle.id, kezdo: dateIn(off), zaro: dateIn(off + 1) }, tokenA)));
  assert.equal(results.filter((r) => r.status === 201).length, 1);
  assert.equal(results.filter((r) => r.status === 409).length, 5);
});

test("élményrepülés: siker, ugyanaz az időpont 409, jövőbeli időpont kötelező", async () => {
  const off = farDay();
  const fly = (ido, datum = dateIn(off)) => call("POST", "/elmenyrepules", { jarmu: vehicle.id, datum, ido, helyszin: "Budaörs repülőtér" }, tokenA);
  assert.equal((await fly("11:00")).status, 201);
  assert.equal((await fly("11:00")).status, 409);
  assert.equal((await fly("12:00")).status, 409, "2 órán belül ütközik");
  assert.equal((await fly("14:00")).status, 201);
  assert.equal((await fly("11:00", "2020-01-01")).status, 400);
  assert.equal((await call("POST", "/elmenyrepules", { jarmu: vehicle.id, datum: dateIn(off), ido: "11:00", helyszin: "" }, tokenA)).data.field, "helyszin");
});

test("Foglalásaim: mindenki csak a saját foglalásait látja", async () => {
  const mine = await call("GET", "/foglalasaim", undefined, tokenA);
  const other = await call("GET", "/foglalasaim", undefined, tokenB);
  assert.equal(mine.status, 200);
  assert.ok(mine.data.elmenyrepulesek.length >= 2);
  assert.equal(mine.data.berlesek.length, 1);
  assert.ok(other.data.berlesek.length >= 2);
  assert.equal(other.data.elmenyrepulesek.length, 0);
});
