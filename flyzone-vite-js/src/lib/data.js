import hero from "@/assets/hero.jpg";
import main from "@/assets/hero-main.jpg";
import heli from "@/assets/heli.jpg";
import glider from "@/assets/glider.jpg";
import balloon from "@/assets/balloon.jpg";
import parts from "@/assets/parts.jpg";

export const images = { main, hero, heli, glider, balloon, parts };

 







export const typeImage = {
  Helikopter: heli, Kisrepülőgép: hero, Vitorlázó: glider, Ultrakönnyű: hero, Hőlégballon: balloon,
};

const photos = import.meta.glob("/src/assets/vehicles/*.{jpg,jpeg,png,webp}", { eager: true, query: "?url", import: "default" });
const slug = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// A jármű saját fotója (src/assets/vehicles/<id>.jpg vagy <gyarto-modell>.jpg), ennek hiányában a típus általános képe
export function vehicleImage(v) {
  const names = [String(v.id), slug(`${v.manufacturer} ${v.model}`)];
  for (const [path, url] of Object.entries(photos)) {
    const base = (path.split("/").pop() ?? "").replace(/\.[^.]+$/, "");
    if (names.includes(base)) return url;
  }
  return typeImage[v.type];
}

export const vehicles = [
  { id: 1, manufacturer: "Cirrus", model: "SR22", type: "Kisrepülőgép", status: "Elérhető", year: 2021, seats: 4, dailyFee: 180000, price: 245000000, registration: "HA-FZA", pilot: "Kovács Bence" },
  { id: 2, manufacturer: "Cessna", model: "172 Skyhawk", type: "Kisrepülőgép", status: "Elérhető", year: 2019, seats: 4, dailyFee: 150000, price: 138000000, registration: "HA-FZB", pilot: "Szabó Réka" },
  { id: 3, manufacturer: "Robinson", model: "R44 Raven II", type: "Helikopter", status: "Elérhető", year: 2020, seats: 4, dailyFee: 420000, price: 198000000, registration: "HA-FZC", pilot: "Tóth Ádám" },
  { id: 4, manufacturer: "Airbus", model: "H125", type: "Helikopter", status: "Bérelt", year: 2022, seats: 6, dailyFee: 690000, price: 1150000000, registration: "HA-FZD", pilot: "Nagy Lilla" },
  { id: 5, manufacturer: "Schempp-Hirth", model: "Discus-2", type: "Vitorlázó", status: "Elérhető", year: 2018, seats: 1, dailyFee: 95000, price: 42000000, registration: "HA-FZE", pilot: "Varga Máté" },
  { id: 6, manufacturer: "Tecnam", model: "P2008", type: "Ultrakönnyű", status: "Elérhető", year: 2023, seats: 2, dailyFee: 70000, price: 72000000, registration: "HA-FZF", pilot: "Horváth Zsófia" },
  { id: 7, manufacturer: "Cameron", model: "Z-105", type: "Hőlégballon", status: "Elérhető", year: 2017, seats: 5, dailyFee: 120000, price: 18000000, registration: "HA-FZG", pilot: "Kiss Dániel" },
  { id: 8, manufacturer: "Diamond", model: "DA40 NG", type: "Kisrepülőgép", status: "Karbantartás", year: 2020, seats: 4, dailyFee: 210000, price: 165000000, registration: "HA-FZH", pilot: "Molnár Eszter" },
  { id: 9, manufacturer: "Piper", model: "PA-28 Archer", type: "Kisrepülőgép", status: "Elérhető", year: 2016, seats: 4, dailyFee: 160000, price: 89000000, registration: "HA-FZI", pilot: "Kovács Bence" },
  { id: 10, manufacturer: "Robinson", model: "R66", type: "Helikopter", status: "Elérhető", year: 2018, seats: 5, dailyFee: 380000, price: 320000000, registration: "HA-FZJ", pilot: "Szabó Réka" },
  { id: 11, manufacturer: "Schleicher", model: "ASK 21", type: "Vitorlázó", status: "Bérelt", year: 2021, seats: 2, dailyFee: 85000, price: 51000000, registration: "HA-FZK", pilot: "Tóth Ádám" },
  { id: 12, manufacturer: "Pipistrel", model: "Virus SW", type: "Ultrakönnyű", status: "Elérhető", year: 2022, seats: 2, dailyFee: 60000, price: 65000000, registration: "HA-FZL", pilot: "Nagy Lilla" },
  { id: 13, manufacturer: "Lindstrand", model: "LBL 210A", type: "Hőlégballon", status: "Elérhető", year: 2019, seats: 8, dailyFee: 140000, price: 24000000, registration: "HA-FZM", pilot: "Varga Máté" },
  { id: 14, manufacturer: "Cirrus", model: "SR20 G7", type: "Kisrepülőgép", status: "Elérhető", year: 2023, seats: 4, dailyFee: 250000, price: 198000000, registration: "HA-FZN", pilot: "Horváth Zsófia" },
  { id: 15, manufacturer: "Bell", model: "505 Jet Ranger X", type: "Helikopter", status: "Elérhető", year: 2017, seats: 5, dailyFee: 520000, price: 560000000, registration: "HA-FZO", pilot: "Kiss Dániel" },
  { id: 16, manufacturer: "Aeroprakt", model: "A-22 Foxbat", type: "Ultrakönnyű", status: "Eladva", year: 2020, seats: 2, dailyFee: 75000, price: 38000000, registration: "HA-FZP", pilot: "Molnár Eszter" },
];


export const partsList = [
  { id: 1, name: "Lycoming IO-360 motor", manufacturer: "Lycoming", year: 2015, price: 14500000, condition: "Felújított", type: "Motor" },
  { id: 2, name: "Hartzell 3 tollú légcsavar", manufacturer: "Hartzell", year: 2019, price: 3200000, condition: "Használt", type: "Légcsavar" },
  { id: 3, name: "Garmin G1000 kijelző", manufacturer: "Garmin", year: 2020, price: 4800000, condition: "Új", type: "Avionika" },
  { id: 4, name: "Fékbetét készlet", manufacturer: "Cleveland", year: 2023, price: 85000, condition: "Új", type: "Futómű" },
  { id: 5, name: "R44 rotorlapát", manufacturer: "Robinson", year: 2018, price: 6900000, condition: "Használt", type: "Rotor" },
  { id: 6, name: "GTX 345 transzponder", manufacturer: "Garmin", year: 2021, price: 1650000, condition: "Új", type: "Avionika" },
  { id: 7, name: "Gyújtógyertya készlet (8 db)", manufacturer: "Champion", year: 2024, price: 64000, condition: "Új", type: "Motor" },
  { id: 8, name: "Főfutó kerék", manufacturer: "Goodyear", year: 2022, price: 190000, condition: "Új", type: "Futómű" },
  { id: 9, name: "ELT vészjeladó", manufacturer: "Artex", year: 2019, price: 420000, condition: "Használt", type: "Biztonság", sold: true },
  { id: 10, name: "Ballon kosár (5 fős)", manufacturer: "Cameron", year: 2016, price: 2100000, condition: "Használt", type: "Ballon" },
];

export const routes = [
  { id: "budapest", name: "Budapest panoráma", minutes: 30, price: 49900, location: "Budaörs repülőtér", desc: "Parlament, Lánchíd és a Duna-part madártávlatból.", image: heli },
  { id: "dunakanyar", name: "Dunakanyar túra", minutes: 50, price: 74900, location: "Budaörs repülőtér", desc: "Visegrád, Szentendre és a kanyargó Duna.", image: balloon },
  { id: "balaton", name: "Balaton felülről", minutes: 70, price: 99900, location: "Fertőszentmiklós", desc: "Tihanyi-félsziget és a magyar tenger teljes hosszában.", image: glider },
];

// Élményrepülés ára: a jármű napidíjának 30%-a, százra kerekítve (a backend ugyanígy számol)
export const flightPrice = (dailyFee) => Math.round((dailyFee * 0.3) / 100) * 100;

// Mai dátum helyi időben (ÉÉÉÉ-HH-NN); a toISOString() UTC-t adna, ami éjfél körül egy napot csúszik
export const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const ft = (n) => new Intl.NumberFormat("hu-HU").format(n) + " Ft";
