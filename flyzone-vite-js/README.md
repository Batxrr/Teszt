# FlyZone

Légi járművek bérlése, vásárlása, alkatrész-piactér és élményrepülés-foglalás (vizsgaremek).

A weboldalon bárki böngészhet. Kosárba tenni, bérelni, foglalni és hirdetést feladni csak bejelentkezve lehet.

## Felépítés

| Rész | Technológia | Mappa |
|---|---|---|
| Weboldal (frontend) | Vite, React (JavaScript), React Router, TanStack Query, Tailwind CSS, ESLint | `src/` |
| Háttérrendszer (backend) | Node.js, Express, MySQL (XAMPP), JWT, bcrypt | `backend/` |
| Adatbázis | MySQL, `jarmuberles` | XAMPP / phpMyAdmin |

```
index.html         a Vite belépési pontja
src/main.jsx       az alkalmazás indítása
src/App.jsx        útvonalak és közös keret
src/pages/         oldalak (főoldal, bérlés, vásárlás, alkatrészek, élményrepülés, belépés, kosár, foglalásaim)
src/components/    közös elemek (fejléc, járműkártya, párbeszédablak, kezdőkép)
src/lib/           API-hívások, belépés, kosár, adatok és segédek
eslint.config.js   kódellenőrzés beállításai
backend/server.js  az összes végpont
backend/test/      automata tesztek a háttérrendszerhez
```

## Indítás

1. XAMPP-ban indítsd el a MySQL-t.
2. phpMyAdmin > Importálás: `database/jarmuberles.sql` (a meglévő `jarmuberles` adatbázist törli és újra létrehozza). Teszt belépés: `kovacs.lilla1@example.com`, jelszó: `Teszt1234`.
3. Háttérrendszer, a `backend` mappában:
   ```
   npm install
   npm start          (http://localhost:3001)
   ```
4. Weboldal, a főmappában:
   ```
   npm install
   npm run dev        (http://localhost:5173)
   npm run lint       (kódellenőrzés ESLinttel)
   npm run build      (kész változat a dist mappába)
   ```
   Ha a backend másik címen fut, másold a `.env.example` fájlt `.env` néven, és írd át a `VITE_API_URL` értékét.

Más MySQL-beállításhoz a backend környezeti változói: `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `PORT`, `JWT_SECRET`, `CORS_ORIGIN`.

## Funkciók

- **Belépés és regisztráció:** email, jelszó (legalább 8 karakter), regisztrációhoz név és telefonszám is. A jelszó titkosítva tárolódik.
- **Vásárlás:** járművek szűrhető listája, Kosárba gomb. Kosár oldal végösszeggel, Rendelés leadása.
- **Alkatrészek:** piactér, ahol belépett felhasználó hirdetést is feladhat. A saját alkatrészt nem lehet megvásárolni.
- **Bérlés:** jármű és időszak kiválasztása, az összeg a napok száma × napidíj. Az ütköző időszak elutasítva.
- **Élményrepülés:** jármű, dátum és helyszín. A pilóta a járműhöz tartozik, ugyanazt a járművet 2 órán belül nem lehet kétszer foglalni.
- **Foglalásaim:** a belépett felhasználó bérlései és élményrepülései.

## API

| Végpont | Mód | Belépés kell | Feladat |
|---|---|---|---|
| `/register` | POST | nem | regisztráció (nev, email, telefon, jelszo) |
| `/login` | POST | nem | belépés (email, jelszo), JWT tokent ad |
| `/jarmuvek` | GET | nem | járművek listája |
| `/alkatreszek` | GET | nem | alkatrészek listája |
| `/alkatreszek` | POST | igen | alkatrész hirdetése |
| `/order` | POST | igen | rendelés a kosár tartalmával |
| `/berles` | POST | igen | jármű bérlése (jarmu, kezdo, zaro) |
| `/elmenyrepules` | POST | igen | élményrepülés foglalása (jarmu, datum, ido, helyszin) |
| `/foglalasaim` | GET | igen | a felhasználó foglalásai |

Hibakódok: `400` hiányzó vagy hibás adat (a hibás mezővel), `401` nincs vagy rossz belépés, `409` ütközés (foglalt időpont, már elkelt termék, foglalt email), `429` túl sok belépési próbálkozás, `500` szerverhiba.

## Tesztelés

A háttérrendszer tesztjei (belépés, hibakódok, vásárlás, bérlés, egyidejű foglalások, jogosultságok):

```
cd backend
npm start          (egyik terminálban)
npm test           (másikban)
```

A tesztek új, egyedi felhasználókat hoznak létre, a meglévő adatokat nem módosítják.

## Kezdőképernyő

A főoldal teljes képernyős fotóval indul, az óriás „FlyZone” felirat a repülőgép mögött van. Három réteg fedi egymást: a háttérfotó, a felirat, és fölötte a fotóból kivágott repülőgép (`src/assets/hero-plane.webp`). Jobb alul a kiemelt gép kártyája látszik, bélyegképekkel váltható. A kód a `src/components/site/HeroShowcase.tsx` fájlban van.

- Betöltéskor a felirat a gép mögül emelkedik fel; görgetéskor a kezdőkép egyben mozog.
- Csökkentett mozgás beállításnál (`prefers-reduced-motion`) nincs animáció.
- A menü a fotó fölött átlátszó, görgetés után sötétkék.

## Biztonság

- Minden SQL-lekérdezés paraméterezett, a jelszavak bcrypt-tel titkosítottak.
- A belépés JWT-vel történik (7 nap), a rendelés ára mindig az adatbázisból jön, nem a böngészőből.
- A foglalás és a rendelés tranzakcióban fut, a jármű sorát zárolva, így két egyidejű kérés sem foglalhatja le ugyanazt.
- A belépés és a regisztráció próbálkozás-korláttal védett, a CORS csak a weboldal címére van engedve.
- Élesben állítsd be a `JWT_SECRET` környezeti változót, enélkül a backend éles módban nem indul el.

## Járműfotók

A járművek saját képét a `src/assets/vehicles` mappába tedd (`<azonosító>.jpg` vagy `<gyarto-modell>.jpg`). Ha nincs külön kép, a típusnak megfelelő általános kép látszik.

Szabad licencű fotók automatikus letöltése a Wikimedia Commonsról (internet kell hozzá): `npm run kepek`. A szerzőket a `src/assets/vehicles/KEPEK-FORRASA.md` fájlba írja.
