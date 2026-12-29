import { usePageTitle } from "@/lib/title";
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageBanner } from "@/components/Header";
import { images, ft, } from "@/lib/data";
import { useParts } from "@/lib/products";
import { api, ApiError, SERVER_ERROR } from "@/lib/api";
import { useSessionGuard, useRequireLogin } from "@/lib/session";
import { Dialog } from "@/components/Dialog";
import { useAuth } from "@/lib/authContext";
import { useCart } from "@/lib/cartContext";


const cats = ["Összes", "Motor", "Légcsavar", "Avionika", "Futómű", "Rotor", "Biztonság", "Ballon"];

export default function Parts() {
  usePageTitle("Repülőgép alkatrészek adás-vétele – FlyZone");
  const { data = [], isPending, isError, refetch } = useParts();
  const items = data;
  const { token } = useAuth();
  const cart = useCart();
  const addToCart = (p) => {
    if (!requireLogin()) return;
    if (cart.add({ tipus: "alkatresz", id: p.id, name: p.name, detail: `${p.manufacturer}, ${p.condition}`, price: p.price })) toast.success("A kosárba tetted");
    else toast.info("Ez már a kosaradban van");
  };
  const [cat, setCat] = useState("Összes");
  const [open, setOpen] = useState(false);
  const shown = items.filter((p) => cat === "Összes" || p.type === cat);

  const guard = useSessionGuard();
  const requireLogin = useRequireLogin();
  const [adError, setAdError] = useState("");
  const [adBusy, setAdBusy] = useState(false);
  const openAd = () => {
    if (!requireLogin()) return;
    setAdError(""); setOpen(true);
  };
  const add = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setAdError(""); setAdBusy(true);
    try {
      await api.addPart({ name: String(f.get("name")), manufacturer: String(f.get("manufacturer")), year: Number(f.get("year")), price: Number(f.get("price")), condition: String(f.get("condition")), type: String(f.get("type")) }, token);
      setOpen(false);
      toast.success("Hirdetés feladva!");
      await refetch();
    } catch (err) {
      if (guard(err)) { setOpen(false); return; }
      setAdError(err instanceof ApiError && err.status >= 400 && err.status < 500 ? err.message : SERVER_ERROR);
    } finally {
      setAdBusy(false);
    }
  };

  return (
    <>
      <PageBanner eyebrow="Alkatrészek" title="Alkatrész piactér – vedd meg vagy add el" image={images.parts} />
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {cats.map((c) => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className={`min-h-11 border-b-2 text-sm font-semibold transition ${cat === c ? "border-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{c}</button>)}
          </div>
          <button onClick={openAd} className="inline-flex min-h-11 items-center gap-2 bg-foreground px-5 py-2.5 font-semibold text-background transition hover:bg-primary"><Plus className="size-4" />Alkatrész eladása</button>
        </div>
        {isPending && <p className="py-12 text-muted-foreground">Alkatrészek betöltése…</p>}
        {isError && (
          <div role="alert" className="mt-8 border-l-4 border-destructive bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            Hiba történt, próbáld újra később.
            <button onClick={() => refetch()} className="ml-3 font-semibold underline underline-offset-4">Újrapróbálom</button>
          </div>
        )}
        <div className="mt-8 border-t">
          {shown.map((p) => (
            <div key={p.id}>
              <div className="grid items-center gap-3 border-b py-5 md:grid-cols-[2fr_1fr_1fr_1fr_6rem]">
                <div><p className="font-bold">{p.name}</p><p className="text-sm text-muted-foreground">{p.manufacturer}, {p.year}</p></div>
                <span className="text-sm text-muted-foreground">{p.type}</span>
                <span className="text-sm">{p.condition}</span>
                <span className="font-bold">{ft(p.price)}</span>
                <button disabled={p.sold} onClick={() => addToCart(p)}
                  className="min-h-11 bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-secondary disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground md:justify-self-end">{p.sold ? "Eladva" : "Kosárba"}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {open && (
        <Dialog title="Új hirdetés" onClose={() => setOpen(false)}>
          <form onSubmit={add} className="mt-4 grid gap-4">
            <div><label htmlFor="ad-name" className="text-sm font-semibold">Alkatrész neve</label><input id="ad-name" required name="name" className="fz-field mt-1" /></div>
            <div><label htmlFor="ad-manufacturer" className="text-sm font-semibold">Gyártó</label><input id="ad-manufacturer" required name="manufacturer" className="fz-field mt-1" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label htmlFor="ad-year" className="text-sm font-semibold">Gyártási év</label><input id="ad-year" required name="year" type="number" min={1950} max={new Date().getFullYear()} className="fz-field mt-1" /></div>
              <div><label htmlFor="ad-price" className="text-sm font-semibold">Ár (Ft)</label><input id="ad-price" required name="price" type="number" min={1} className="fz-field mt-1" /></div>
              <div><label htmlFor="ad-type" className="text-sm font-semibold">Típus</label><select id="ad-type" name="type" className="fz-field mt-1">{cats.slice(1).map((c) => <option key={c}>{c}</option>)}</select></div>
              <div><label htmlFor="ad-condition" className="text-sm font-semibold">Állapot</label><select id="ad-condition" name="condition" className="fz-field mt-1"><option>Új</option><option>Használt</option><option>Felújított</option></select></div>
            </div>
            {adError && <p role="alert" className="border-l-4 border-destructive bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">{adError}</p>}
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => setOpen(false)} className="min-h-11 flex-1 border py-2.5 font-semibold">Mégse</button>
              <button disabled={adBusy} className="min-h-11 flex-1 bg-primary py-2.5 font-semibold text-primary-foreground hover:bg-secondary disabled:opacity-60">{adBusy ? "Egy pillanat…" : "Hirdetés feladása"}</button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}
