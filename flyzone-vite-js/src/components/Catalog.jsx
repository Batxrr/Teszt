import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { ft, localDate, } from "@/lib/data";
import { useVehicles } from "@/lib/products";
import { api, ApiError, SERVER_ERROR, } from "@/lib/api";
import { useAuth } from "@/lib/authContext";
import { useCart } from "@/lib/cartContext";
import { useSessionGuard, useRequireLogin } from "@/lib/session";
import { Dialog } from "@/components/Dialog";
import { VehicleCard } from "./VehicleCard";

const types = ["Kisrepülőgép", "Helikopter", "Vitorlázó", "Ultrakönnyű", "Hőlégballon"];

export function Catalog({ mode }) {
  const [selTypes, setSelTypes] = useState([]);
  const [onlyFree, setOnlyFree] = useState(false);
  const [seats, setSeats] = useState(1);
  const [sort, setSort] = useState("ar-novekvo");
  const [showFilters, setShowFilters] = useState(false);
  const [picked, setPicked] = useState(null);
  const today = localDate();
  const [kezdo, setKezdo] = useState("");
  const [zaro, setZaro] = useState("");
  const [rentErrors, setRentErrors] = useState({});
  const [rentError, setRentError] = useState("");
  const [rentBusy, setRentBusy] = useState(false);
  const [rented, setRented] = useState(null);
  const rentDays = kezdo && zaro && zaro >= kezdo ? Math.round((Date.parse(zaro) - Date.parse(kezdo)) / 86400000) + 1 : 0;
  const clearRent = (f) => { setRentErrors((e) => ({ ...e, [f]: undefined })); setRentError(""); };
  const { data: vehicles = [], isPending, isError, refetch } = useVehicles();
  const { token } = useAuth();
  const cart = useCart();
  const navigate = useNavigate();
  const guard = useSessionGuard();
  const requireLogin = useRequireLogin();

  const addToCart = (v) => {
    if (!requireLogin()) return;
    const added = cart.add({ tipus: "jarmu", id: v.id, name: `${v.manufacturer} ${v.model}`, detail: v.type, price: v.price });
    if (added) toast.success("A kosárba tetted"); else toast.info("Ez már a kosaradban van");
  };

  const list = useMemo(() => {
    const key = (v) => (mode === "rent" ? v.dailyFee : v.price);
    return vehicles
      .filter((v) => (selTypes.length ? selTypes.includes(v.type) : true))
      .filter((v) => (onlyFree ? v.status === "Elérhető" : true))
      .filter((v) => v.seats >= seats)
      .sort((a, b) => sort === "ar-novekvo" ? key(a) - key(b) : sort === "ar-csokkeno" ? key(b) - key(a) : b.year - a.year);
  }, [vehicles, selTypes, onlyFree, seats, sort, mode]);

  const openRent = (v) => {
    if (!requireLogin()) return;
    setPicked(v); setKezdo(""); setZaro(""); setRentErrors({}); setRentError("");
  };

  async function submitRent(e) {
    e.preventDefault();
    if (!picked) return;
    setRentErrors({}); setRentError(""); setRentBusy(true);
    try {
      setRented(await api.rent({ jarmu: picked.id, kezdo, zaro }, token));
    } catch (err) {
      if (guard(err)) return;
      const x = err instanceof ApiError ? err : new ApiError(500, SERVER_ERROR);
      if (x.field && (x.status === 400 || x.status === 409)) setRentErrors({ [x.field]: x.message });
      else setRentError(x.status >= 400 && x.status < 500 ? x.message : SERVER_ERROR);
    } finally {
      setRentBusy(false);
    }
  }

  const toggle = (t) => setSelTypes((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));
  const available = list.filter((v) => v.status === "Elérhető").length;

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 lg:grid-cols-[260px_1fr]">
      <aside className={`${showFilters ? "block" : "hidden"} h-fit lg:sticky lg:top-24 lg:block`}>
        <h2 className="border-b pb-3 text-lg font-bold">Szűrők</h2>
        <p className="mt-5 text-sm font-semibold text-muted-foreground">Típus</p>
        <div className="mt-2 space-y-2">
          {types.map((t) => (
            <label key={t} className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" checked={selTypes.includes(t)} onChange={() => toggle(t)} className="size-4 accent-primary" />{t}
            </label>
          ))}
        </div>
        <label htmlFor="ferohely" className="mt-6 block text-sm font-semibold text-muted-foreground">Férőhely: min. {seats} fő</label>
        <input id="ferohely" type="range" min={1} max={8} value={seats} onChange={(e) => setSeats(+e.target.value)} className="mt-2 w-full accent-primary" />
        <label className="mt-6 flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} className="size-4 accent-primary" />Csak elérhetők
        </label>
        <button onClick={() => { setSelTypes([]); setOnlyFree(false); setSeats(1); }} className="mt-6 text-sm font-semibold underline underline-offset-4 hover:text-primary">Szűrők törlése</button>
      </aside>

      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-extrabold">{available} elérhető légi jármű</h2>
          <div className="flex gap-2">
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-1 border-b border-foreground py-2 text-sm font-semibold lg:hidden"><SlidersHorizontal className="size-4" />Szűrők</button>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Rendezés" className="border-b border-foreground bg-transparent py-2 text-sm font-semibold">
              <option value="ar-novekvo">Ár szerint növekvő</option>
              <option value="ar-csokkeno">Ár szerint csökkenő</option>
              <option value="uj">Legújabb</option>
            </select>
          </div>
        </div>
        {isPending && <p className="py-16 text-muted-foreground">Járművek betöltése…</p>}
        {isError && (
          <div role="alert" className="border-l-4 border-destructive bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            Hiba történt, próbáld újra később.
            <button onClick={() => refetch()} className="ml-3 font-semibold underline underline-offset-4">Újrapróbálom</button>
          </div>
        )}
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2">
          {list.map((v) => <div key={v.id}><VehicleCard v={v} mode={mode} onAction={(x) => { if (mode === "buy") addToCart(x); else openRent(x); }} /></div>)}
        </div>
        {!isPending && !isError && list.length === 0 && <p className="py-16 text-muted-foreground">Nincs a szűrőknek megfelelő jármű.</p>}
      </div>

      {picked && !rented && (
        <Dialog eyebrow="Bérlés" title={`${picked.manufacturer} ${picked.model}`} onClose={() => setPicked(null)}>
          <form noValidate onSubmit={submitRent}>
            <p className="text-sm text-muted-foreground">{ft(picked.dailyFee)} / nap, pilótával: {picked.pilot}</p>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="kezdo" className="text-sm font-semibold">Mettől</label>
                <input id="kezdo" type="date" min={today} value={kezdo} onChange={(e) => { setKezdo(e.target.value); clearRent("kezdo"); }} aria-invalid={!!rentErrors.kezdo} className="fz-field mt-1" />
              </div>
              <div>
                <label htmlFor="zaro" className="text-sm font-semibold">Meddig</label>
                <input id="zaro" type="date" min={kezdo || today} value={zaro} onChange={(e) => { setZaro(e.target.value); clearRent("zaro"); }} aria-invalid={!!rentErrors.zaro} className="fz-field mt-1" />
              </div>
            </div>
            {(["kezdo", "zaro", "jarmu"] ).map((f) => rentErrors[f] && <p key={f} className="mt-2 text-sm font-medium text-destructive">{rentErrors[f]}</p>)}
            <div className="mt-5 flex justify-between border-y py-4">
              <span>{rentDays ? `Fizetendő (${rentDays} nap)` : "Fizetendő"}</span>
              <span className="font-bold">{rentDays ? ft(picked.dailyFee * rentDays) : "–"}</span>
            </div>
            {rentError && <p role="alert" className="mt-4 border-l-4 border-destructive bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">{rentError}</p>}
            <div className="mt-6 flex gap-2">
              <button type="button" onClick={() => setPicked(null)} className="min-h-11 flex-1 border py-2.5 font-semibold">Mégse</button>
              <button disabled={rentBusy} className="min-h-11 flex-1 bg-primary py-2.5 font-semibold text-primary-foreground hover:bg-secondary disabled:opacity-60">{rentBusy ? "Egy pillanat…" : "Bérlés"}</button>
            </div>
          </form>
        </Dialog>
      )}

      {rented && picked && (
        <Dialog eyebrow="Sikeres bérlés!" tone="success" title={`${picked.manufacturer} ${picked.model}`} onClose={() => { setRented(null); setPicked(null); navigate("/"); }}>
          <dl className="mt-5 divide-y border-y">
            <div className="flex justify-between py-3"><dt className="text-muted-foreground">Időszak</dt><dd className="font-bold">{new Date(kezdo).toLocaleDateString("hu-HU")} – {new Date(zaro).toLocaleDateString("hu-HU")}</dd></div>
            <div className="flex justify-between py-3"><dt className="text-muted-foreground">Napok</dt><dd className="font-bold">{rented.napok}</dd></div>
            <div className="flex justify-between py-3"><dt className="text-muted-foreground">Bérlés összege</dt><dd className="font-bold">{ft(rented.osszeg)}</dd></div>
          </dl>
          <button onClick={() => { setRented(null); setPicked(null); navigate("/"); }} className="mt-6 min-h-11 w-full bg-primary py-2.5 font-semibold text-primary-foreground hover:bg-secondary">Vissza a kezdőoldalra</button>
        </Dialog>
      )}
    </div>
  );
}
