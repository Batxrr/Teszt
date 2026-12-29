import { vehicles as mockVehicles, partsList as mockParts, flightPrice, localDate, } from "./data";

// A weboldal és a backend közötti kapcsolat. Minden hívás a terv szerinti végpontot használja.
const BASE = import.meta.env["VITE_API_URL"] ?? "http://localhost:3001";
const MOCK = import.meta.env["VITE_MOCK_API"] === "1"; // csak az előnézethez: böngészőben szimulált backend

export const SERVER_ERROR = "Hiba történt, próbáld újra később";

export class ApiError extends Error {
  status;
  field;
  constructor(status, message, field) {
    super(message);
    this.status = status;
    this.field = field;
  }
}




async function request(method, path, body, token) {
  if (MOCK) return mockRequest(method, path, body, token);
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError(0, SERVER_ERROR); // hálózati hiba
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.message ?? SERVER_ERROR, data.field);
  return data ;
}












export const api = {
  register: (d) => request("POST", "/register", d),
  login: (d) => request("POST", "/login", d),
  vehicles: () => request("GET", "/jarmuvek"),
  parts: () => request("GET", "/alkatreszek"),
  order: (items, token) => request("POST", "/order", { items }, token),
  rent: (d, token) => request("POST", "/berles", d, token),
  myBookings: (token) => request("GET", "/foglalasaim", undefined, token),
  addPart: (d, token) => request("POST", "/alkatreszek", d, token),
  bookFlight: (d, token) => request("POST", "/elmenyrepules", d, token),
};

// ---- Szimulált backend (ugyanazok a státuszkódok és üzenetek, mint a valódi) ----

const readUsers = () => { try { return JSON.parse(localStorage.getItem("fz_mock_users") ?? "[]"); } catch { return []; } };



const mockUid = (token) => Number((token ?? "").replace("mock-token-", "")) || 0;
const readExtraParts = () => { try { return JSON.parse(localStorage.getItem("fz_mock_parts") ?? "[]"); } catch { return []; } };
const readSold = () => { try { return JSON.parse(localStorage.getItem("fz_mock_sold") ?? "[]"); } catch { return []; } };

async function mockRequest(method, path, body, token) {
  await new Promise((r) => setTimeout(r, 400));
  const sold = readSold();
  if (method === "GET" && path === "/jarmuvek") return mockVehicles.map((v) => (sold.includes("j" + v.id) ? { ...v, status: "Eladva" } : v)) ;
  if (method === "GET" && path === "/alkatreszek") return [...mockParts, ...readExtraParts()].map((p) => (sold.includes("a" + p.id) ? { ...p, sold: true } : p)) ;
  if (method === "GET" && path === "/foglalasaim") {
    if (!token) throw new ApiError(401, "Jelentkezz be a művelethez");
    const uid = mockUid(token);
    const name = (id) => { const v = mockVehicles.find((x) => x.id === id); return { jarmu: v ? `${v.manufacturer} ${v.model}` : "", tipus: v?.type ?? "", pilota: v?.pilot ?? "" }; };
    const rentals = JSON.parse(localStorage.getItem("fz_mock_rentals") ?? "[]");
    const flights = JSON.parse(localStorage.getItem("fz_mock_flights") ?? "[]");
    const pad = (n) => String(n).padStart(2, "0");
    return {
      berlesek: rentals.filter((x) => x.u === uid).sort((x, y) => (x.a < y.a ? 1 : -1)).map((x, i) => ({ id: i + 1, ...name(x.j), kezdo: x.a, zaro: x.b, napok: x.n, osszeg: x.o })),
      elmenyrepulesek: flights.filter((x) => x.u === uid).sort((x, y) => y.t - x.t).map((x, i) => { const d = new Date(x.t); return { id: i + 1, ...name(x.j), helyszin: x.h, idopont: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`, ar: x.p }; }),
    } ;
  }
  if (method === "POST" && path === "/alkatreszek") {
    if (!token) throw new ApiError(401, "Jelentkezz be a művelethez");
    const b = body ;
    if (!b.name?.trim()) throw new ApiError(400, "Add meg az alkatrész nevét", "name");
    if (!b.manufacturer?.trim()) throw new ApiError(400, "Add meg a gyártót", "manufacturer");
    if (!Number.isInteger(b.year) || b.year < 1950 || b.year > new Date().getFullYear()) throw new ApiError(400, "Adj meg érvényes gyártási évet", "year");
    if (!Number.isFinite(b.price) || b.price <= 0) throw new ApiError(400, "Adj meg érvényes árat", "price");
    if (!["Új", "Használt", "Felújított"].includes(b.condition)) throw new ApiError(400, "Válassz állapotot", "condition");
    const extra = readExtraParts();
    extra.unshift({ id: 1000 + extra.length, name: b.name.trim(), manufacturer: b.manufacturer.trim(), year: b.year, price: Math.round(b.price), condition: b.condition , type: b.type, sold: false, u: mockUid(token) } );
    localStorage.setItem("fz_mock_parts", JSON.stringify(extra));
    return { message: "Hirdetés feladva!" } ;
  }
  if (method === "POST" && path === "/order") {
    if (!token) throw new ApiError(401, "Jelentkezz be a művelethez");
    const items = ((body ).items ?? []);
    if (!items.length) throw new ApiError(400, "A kosár üres");
    let osszeg = 0;
    for (const i of items) {
      if (i.tipus === "jarmu") {
        const v = mockVehicles.find((x) => x.id === i.id);
        if (!v) throw new ApiError(400, "Ismeretlen termék a kosárban");
        if (v.status !== "Elérhető" || sold.includes("j" + v.id)) throw new ApiError(409, `Ez a termék már nem elérhető: ${v.manufacturer} ${v.model}`);
        osszeg += v.price;
      } else {
        const p = [...mockParts, ...readExtraParts()].find((x) => x.id === i.id);
        if (!p) throw new ApiError(400, "Ismeretlen termék a kosárban");
        if ((p ).u === mockUid(token)) throw new ApiError(409, `A saját alkatrészedet nem vásárolhatod meg: ${p.name}`);
        if (p.sold || sold.includes("a" + p.id)) throw new ApiError(409, `Ez a termék már elkelt: ${p.name}`);
        osszeg += p.price;
      }
    }
    items.forEach((i) => sold.push((i.tipus === "jarmu" ? "j" : "a") + i.id));
    localStorage.setItem("fz_mock_sold", JSON.stringify(sold));
    return { rendelesszam: "FZ-" + Date.now().toString(36).toUpperCase(), vegosszeg: osszeg } ;
  }
  if (method === "POST" && path === "/berles") {
    if (!token) throw new ApiError(401, "Jelentkezz be a művelethez");
    const b = body ;
    const v = mockVehicles.find((x) => x.id === b.jarmu);
    const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? "") && !Number.isNaN(Date.parse(s));
    if (!v) throw new ApiError(400, "Válassz járművet", "jarmu");
    if (!isDate(b.kezdo)) throw new ApiError(400, "Add meg a kezdő dátumot", "kezdo");
    if (!isDate(b.zaro)) throw new ApiError(400, "Add meg a záró dátumot", "zaro");
    if (b.kezdo < localDate()) throw new ApiError(400, "A kezdő dátum nem lehet a múltban", "kezdo");
    if (b.zaro < b.kezdo) throw new ApiError(400, "A záró dátum nem lehet a kezdő dátum előtt", "zaro");
    if (v.status === "Eladva" || v.status === "Karbantartás" || sold.includes("j" + v.id)) throw new ApiError(409, "Ez a jármű most nem bérelhető", "jarmu");
    const list = JSON.parse(localStorage.getItem("fz_mock_rentals") ?? "[]");
    if (list.some((x) => x.j === v.id && x.a <= b.zaro && x.b >= b.kezdo)) throw new ApiError(409, "Ez az időpont már foglalt", "kezdo");
    const napok = Math.round((Date.parse(b.zaro) - Date.parse(b.kezdo)) / 86400000) + 1;
    list.push({ j: v.id, a: b.kezdo, b: b.zaro, u: mockUid(token), n: napok, o: napok * v.dailyFee });
    localStorage.setItem("fz_mock_rentals", JSON.stringify(list));
    return { message: "Sikeres bérlés!", napok, osszeg: napok * v.dailyFee } ;
  }
  if (method === "POST" && path === "/elmenyrepules") {
    if (!token) throw new ApiError(401, "Jelentkezz be a művelethez");
    const b = body ;
    const v = mockVehicles.find((x) => x.id === b.jarmu);
    if (!b.jarmu || !v) throw new ApiError(400, "Válassz járművet", "jarmu");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.datum)) throw new ApiError(400, "Válassz dátumot", "datum");
    if (!/^\d{2}:\d{2}$/.test(b.ido)) throw new ApiError(400, "Válassz időpontot", "ido");
    if (!b.helyszin) throw new ApiError(400, "Válassz helyszínt", "helyszin");
    const when = new Date(`${b.datum}T${b.ido}:00`).getTime();
    if (when <= Date.now()) throw new ApiError(400, "Válassz jövőbeli időpontot", "datum");
    if (v.status !== "Elérhető" || sold.includes("j" + v.id)) throw new ApiError(409, "Ez a jármű most nem foglalható", "jarmu");
    const list = JSON.parse(localStorage.getItem("fz_mock_flights") ?? "[]");
    if (list.some((x) => x.j === v.id && Math.abs(x.t - when) < 120 * 60000)) throw new ApiError(409, "Ez az időpont már foglalt", "datum");
    list.push({ j: v.id, t: when, u: mockUid(token), h: b.helyszin, p: flightPrice(v.dailyFee) });
    localStorage.setItem("fz_mock_flights", JSON.stringify(list));
    return { message: "Sikeres foglalás!", ar: flightPrice(v.dailyFee) } ;
  }
  return mockAuth(path, body );
}

async function mockAuth(path, d) {
  const users = readUsers();
  const email = (d.email ?? "").trim().toLowerCase();
  if (path === "/register") {
    if (!d.nev?.trim()) throw new ApiError(400, "Add meg a neved", "nev");
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new ApiError(400, "Adj meg érvényes email címet", "email");
    if (!/^[+\d][\d\s-]{6,}$/.test((d.telefon ?? "").trim())) throw new ApiError(400, "Adj meg érvényes telefonszámot", "telefon");
    if ((d.jelszo ?? "").length < 8) throw new ApiError(400, "A jelszó legalább 8 karakter legyen", "jelszo");
    if (users.some((u) => u.email === email)) throw new ApiError(409, "Ezzel az email címmel már regisztráltak", "email");
    users.push({ id: users.length + 1, nev: (d.nev ?? "").trim(), email, telefon: (d.telefon ?? "").trim(), jelszo: d.jelszo ?? "" });
    localStorage.setItem("fz_mock_users", JSON.stringify(users));
    return { message: "Sikeres regisztráció" } ;
  }
  if (path === "/login") {
    if (!email) throw new ApiError(400, "Add meg az email címed", "email");
    if (!d.jelszo) throw new ApiError(400, "Add meg a jelszavad", "jelszo");
    const u = users.find((x) => x.email === email && x.jelszo === d.jelszo);
    if (!u) throw new ApiError(401, "Hibás e-mail vagy jelszó");
    return { token: "mock-token-" + u.id, user: { id: u.id, nev: u.nev, email: u.email } } ;
  }
  throw new ApiError(500, SERVER_ERROR);
}
