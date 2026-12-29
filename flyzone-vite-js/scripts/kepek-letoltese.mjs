// Járműfotók letöltése a Wikimedia Commonsról (szabad licencű képek).
// Futtatás a projekt főmappájában:  npm run kepek
// A képek az src/assets/vehicles mappába kerülnek (<gyarto-modell>.jpg), a szerzők a KEPEK-FORRASA.md fájlba.
import fs from "node:fs/promises";

const DIR = "src/assets/vehicles";
const CREDITS = `${DIR}/KEPEK-FORRASA.md`;
const UA = { "User-Agent": "FlyZone-vizsgaremek/1.0 (iskolai projekt)" };
const slug = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const clean = (h = "") => h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const FREE = /^(cc0|cc by(-sa)? \d|public domain)/i;

const data = await fs.readFile("src/lib/data.js", "utf8");
// ha fut a backend, a valódi adatbázis járműveihez keres, különben a mintaadatokhoz
const live = await fetch("http://localhost:3001/jarmuvek").then((r) => (r.ok ? r.json() : null)).catch(() => null);
const vehicles = live?.length ? live.map((v) => ({ m: v.manufacturer, model: v.model, type: v.type })) : [...data.matchAll(/manufacturer: "([^"]+)", model: "([^"]+)", type: "([^"]+)"/g)].map(([, m, model, type]) => ({ m, model, type }));
const english = { "Kisrepülőgép": "aircraft", "Ultrakönnyű": "aircraft", "Helikopter": "helicopter", "Vitorlázó": "glider", "Hőlégballon": "hot air balloon" };

async function search(q) {
  const url = "https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({
    action: "query", format: "json", generator: "search", gsrsearch: `${q} filetype:bitmap`, gsrnamespace: "6", gsrlimit: "25",
    prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "1280",
  });
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`Commons hiba: ${res.status}`);
  const pages = Object.values((await res.json()).query?.pages ?? {}).sort((a, b) => a.index - b.index);
  return pages.find((p) => {
    const i = p.imageinfo?.[0];
    if (!i || i.mime !== "image/jpeg" || i.width < 1200) return false;
    const ratio = i.width / i.height;
    const belso = /cockpit|interior|panel|engine|logo|diagram|cabin/i.test(p.title);
    return ratio >= 1.2 && ratio <= 1.9 && !belso && FREE.test(clean(i.extmetadata?.LicenseShortName?.value));
  });
}

await fs.mkdir(DIR, { recursive: true });
let credits = await fs.readFile(CREDITS, "utf8").catch(() => "# A járműfotók forrása (Wikimedia Commons)\n\n");
for (const v of vehicles) {
  const name = `${v.m} ${v.model}`;
  const file = `${DIR}/${slug(name)}.jpg`;
  if (await fs.access(file).then(() => true, () => false)) { console.log(`megvan:   ${name}`); continue; }
  try {
    let hit = await search(`"${v.m} ${v.model.split(" ")[0]}"`);
    let exact = true;
    if (!hit) { hit = await search(`${v.m} ${english[v.type] ?? "aircraft"}`); exact = false; }
    if (!hit) { console.log(`NINCS:    ${name} (tedd be kézzel: ${slug(name)}.jpg)`); continue; }
    const i = hit.imageinfo[0];
    const img = await fetch(i.thumburl ?? i.url, { headers: UA });
    if (!img.ok) throw new Error(`letöltési hiba: ${img.status}`);
    await fs.writeFile(file, Buffer.from(await img.arrayBuffer()));
    const meta = i.extmetadata ?? {};
    credits += `- **${name}**${exact ? "" : " (hasonló gép, nem pontosan ez a modell)"}: ${clean(meta.Artist?.value) || "ismeretlen szerző"}, ${clean(meta.LicenseShortName?.value)}, ${i.descriptionurl}\n`;
    await fs.writeFile(CREDITS, credits);
    console.log(`${exact ? "letöltve:" : "HASONLÓ: "} ${name}  ←  ${hit.title}`);
    await new Promise((r) => setTimeout(r, 500));
  } catch (e) {
    console.log(`HIBA:     ${name}: ${e.message}`);
  }
}
console.log("\nKész. Nézd át a képeket; ami nem jó, töröld vagy cseréld le, aztán indítsd újra az oldalt (npm run dev).");
