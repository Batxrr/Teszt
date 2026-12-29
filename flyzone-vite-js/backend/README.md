# FlyZone backend

1. XAMPP-ban indítsd el a MySQL-t.
2. phpMyAdmin > Importálás: `database/jarmuberles.sql` (a meglévő `jarmuberles` adatbázist törli és újra létrehozza). Teszt belépés: `kovacs.lilla1@example.com`, jelszó: `Teszt1234`.
3. Terminál a `backend` mappában: `npm install`, majd `npm start` (http://localhost:3001)
4. A weboldal a főmappában: `npm install`, majd `npm run dev`
   (ha a backend máshol fut, másold a `.env.example`-t `.env` néven, és írd át a címet)

Más MySQL-beállításhoz: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME környezeti változók.
A régi tesztfelhasználók jelszava nem titkosított, velük a belépés nem fog menni; új fiókot a Regisztráció oldalon hozz létre.

## Végpontok
- POST /register, POST /login
- GET /jarmuvek, GET /alkatreszek (a Vásárlás, Bérlés és Alkatrészek oldal betöltésekor)
- POST /order (belépett felhasználó, a kosár tartalma): a járművek és alkatrészek Eladva státuszba kerülnek, a jármű vásárlás a Vasarol táblába is bekerül
- POST /elmenyrepules (belépett felhasználó: jármű, dátum, időpont, helyszín): a pilóta a járműhöz tartozik, az ár a jármű napidíjának 30%-a, ugyanazt a járművet 2 órán belül nem lehet kétszer lefoglalni
- POST /berles (belépett felhasználó: jármű, kezdő és záró dátum): a napok száma a két dátum között (a kezdő és a záró nap is számít) × a jármű napidíja, átfedő időszak esetén 409 „Ez az időpont már foglalt"; eladott vagy karbantartás alatt lévő jármű nem bérelhető
- GET /foglalasaim (belépett felhasználó): a saját bérlései és élményrepülései, a Foglalásaim oldalhoz
- POST /alkatreszek (belépett felhasználó): alkatrész eladásra kínálása, az eladó a Felhasznalo_ID; a saját alkatrészt nem lehet megvásárolni (409)

## Megjegyzések
- A régi, titkosítatlan jelszavak (pl. a tesztadatokban) belépéskor egyszer működnek, utána a rendszer titkosítva visszamenti őket.
- Foglalás és bérlés közben a jármű sora zárolva van, így két egyidejű kérés sem foglalhatja le ugyanazt az időpontot.
- JWT_SECRET környezeti változóval állítható be a belépési kulcs; élesben ne maradjon az alapértelmezett.
