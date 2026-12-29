import { usePageTitle } from "@/lib/title";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { PageBanner } from "@/components/Header";
import { api, ApiError, SERVER_ERROR } from "@/lib/api";
import { useAuth } from "@/lib/authContext";
import { useVehicles } from "@/lib/products";
import { images, vehicleImage, flightPrice, localDate, ft } from "@/lib/data";
import { useSessionGuard, useRequireLogin } from "@/lib/session";
import { Dialog } from "@/components/Dialog";


const times = ["09:00", "11:00", "14:00", "16:30"];
const places = ["Budaörs repülőtér", "Fertőszentmiklós", "Siófok-Kiliti"];


const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return localDate(d); };

export default function Booking() {
  usePageTitle("Élményrepülés foglalása – FlyZone");
  const { token } = useAuth();
  const navigate = useNavigate();
  const guard = useSessionGuard();
  const requireLogin = useRequireLogin();
  const { data: vehicles = [], isPending, isError, refetch } = useVehicles();
  const [jarmu, setJarmu] = useState("");
  const [datum, setDatum] = useState("");
  const [ido, setIdo] = useState(times[0]);
  const [helyszin, setHelyszin] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const free = vehicles.filter((v) => v.status === "Elérhető");
  const v = free.find((x) => String(x.id) === jarmu);

  async function submit(e) {
    e.preventDefault();
    if (!requireLogin()) return;
    setErrors({}); setFormError(""); setBusy(true);
    try {
      await api.bookFlight({ jarmu: jarmu ? Number(jarmu) : null, datum, ido, helyszin }, token);
      setDone(true);
    } catch (err) {
      if (guard(err)) return;
      const x = err instanceof ApiError ? err : new ApiError(500, SERVER_ERROR);
      if (x.field && (x.status === 400 || x.status === 409)) setErrors({ [x.field]: x.message });
      else setFormError(x.status >= 400 && x.status < 500 ? x.message : SERVER_ERROR);
    } finally {
      setBusy(false);
    }
  }

  const clear = (f) => { setErrors((s) => ({ ...s, [f]: undefined })); setFormError(""); };
  const err = (f) => errors[f] && <p id={`${f}-hiba`} className="mt-1 text-sm font-medium text-destructive">{errors[f]}</p>;

  return (
    <>
      <PageBanner eyebrow="Élményrepülés" title="Foglald le a repülésed" image={images.balloon} />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 lg:grid-cols-[1fr_340px]">
        {(
          <form noValidate onSubmit={submit} className="space-y-6">
            {isError && (
              <p role="alert" className="border-l-4 border-destructive bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                Hiba történt, próbáld újra később.
                <button type="button" onClick={() => refetch()} className="ml-3 font-semibold underline underline-offset-4">Újrapróbálom</button>
              </p>
            )}
            <div>
              <label htmlFor="jarmu" className="text-sm font-semibold">Jármű</label>
              <select id="jarmu" value={jarmu} onChange={(e) => { setJarmu(e.target.value); clear("jarmu"); }} aria-invalid={!!errors.jarmu} className="fz-field mt-1">
                <option value="">{isPending ? "Járművek betöltése…" : "Válassz járművet"}</option>
                {free.map((x) => <option key={x.id} value={x.id}>{x.manufacturer} {x.model} ({x.type}, {x.seats} fő)</option>)}
              </select>
              {err("jarmu")}
            </div>
            <div>
              <label htmlFor="pilota" className="text-sm font-semibold">Pilóta</label>
              <input id="pilota" readOnly value={v ? v.pilot : ""} placeholder="A kiválasztott járműhöz tartozó pilóta" className="fz-field mt-1 text-muted-foreground" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="datum" className="text-sm font-semibold">Dátum</label>
                <input id="datum" type="date" min={tomorrow()} value={datum} onChange={(e) => { setDatum(e.target.value); clear("datum"); }} aria-invalid={!!errors.datum} className="fz-field mt-1" />
                {err("datum")}
              </div>
              <div>
                <label htmlFor="ido" className="text-sm font-semibold">Időpont</label>
                <select id="ido" value={ido} onChange={(e) => { setIdo(e.target.value); clear("ido"); }} className="fz-field mt-1">{times.map((t) => <option key={t}>{t}</option>)}</select>
                {err("ido")}
              </div>
            </div>
            <div>
              <label htmlFor="helyszin" className="text-sm font-semibold">Helyszín</label>
              <select id="helyszin" value={helyszin} onChange={(e) => { setHelyszin(e.target.value); clear("helyszin"); }} aria-invalid={!!errors.helyszin} className="fz-field mt-1">
                <option value="">Válassz helyszínt</option>
                {places.map((p) => <option key={p}>{p}</option>)}
              </select>
              {err("helyszin")}
            </div>
            {formError && <p role="alert" className="border-l-4 border-destructive bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">{formError}</p>}
            <button disabled={busy} className="w-full bg-primary py-3 font-semibold text-primary-foreground transition hover:bg-secondary disabled:opacity-60 sm:w-auto sm:px-10">{busy ? "Egy pillanat…" : "Foglalás"}</button>
          </form>
        )}

        <aside className="h-fit border-t-2 border-foreground pt-6 lg:sticky lg:top-24">
          <p className="text-sm font-semibold text-primary">Összegzés</p>
          {v ? (
            <>
              <img src={vehicleImage(v)} alt="" className="mt-3 aspect-[16/10] w-full object-cover" />
              <h2 className="mt-3 text-2xl font-bold">{v.manufacturer} {v.model}</h2>
              <p className="text-sm text-muted-foreground">{v.type}, {v.seats} férőhely</p>
              <dl className="mt-4 space-y-1 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Pilóta</dt><dd className="font-semibold">{v.pilot}</dd></div>
                {datum && <div className="flex justify-between"><dt className="text-muted-foreground">Időpont</dt><dd className="font-semibold">{new Date(datum).toLocaleDateString("hu-HU")} {ido}</dd></div>}
                {helyszin && <div className="flex justify-between"><dt className="flex items-center gap-1 text-muted-foreground"><MapPin className="size-4" />Helyszín</dt><dd className="font-semibold">{helyszin}</dd></div>}
              </dl>
              <div className="mt-5 flex items-end justify-between border-t pt-4"><span className="text-muted-foreground">Ár</span><span className="font-display text-3xl font-extrabold">{ft(flightPrice(v.dailyFee))}</span></div>
            </>
          ) : <p className="mt-3 text-muted-foreground">Válaszd ki a járművet, és itt látod az árat.</p>}
        </aside>
      </div>

      {done && (
        <Dialog eyebrow="Sikeres foglalás!" tone="success" title="Jó repülést!" onClose={() => { setDone(false); navigate("/"); }}>
          <p className="mt-2 text-muted-foreground">{v?.manufacturer} {v?.model}, {datum && new Date(datum).toLocaleDateString("hu-HU")} {ido}, {helyszin}.</p>
          <button onClick={() => { setDone(false); navigate("/"); }} className="mt-6 min-h-11 w-full bg-primary py-2.5 font-semibold text-primary-foreground hover:bg-secondary">Vissza a kezdőoldalra</button>
        </Dialog>
      )}
    </>
  );
}
