import { usePageTitle } from "@/lib/title";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { X } from "lucide-react";
import { api, ApiError, SERVER_ERROR, } from "@/lib/api";
import { useAuth } from "@/lib/authContext";
import { useCart } from "@/lib/cartContext";
import { ft } from "@/lib/data";
import { Dialog } from "@/components/Dialog";
import { useSessionGuard } from "@/lib/session";


export default function Cart() {
  usePageTitle("Kosár – FlyZone");
  const { user, token, ready } = useAuth();
  const cart = useCart();
  const navigate = useNavigate();
  const guard = useSessionGuard();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  if (!ready) return null;
  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <h1 className="text-4xl font-extrabold">Kosár</h1>
        <p className="mt-4">A kosár használatához <Link to="/belepes" className="font-semibold underline underline-offset-4">jelentkezz be</Link>.</p>
      </div>
    );
  }

  async function order() {
    setError(""); setBusy(true);
    try {
      const r = await api.order(cart.items.map((i) => ({ tipus: i.tipus, id: i.id })), token);
      setDone(r);
      cart.clear();
    } catch (err) {
      if (guard(err)) return;
      const e = err instanceof ApiError ? err : new ApiError(500, SERVER_ERROR);
      setError(e.status >= 400 && e.status < 500 ? e.message : SERVER_ERROR);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="text-4xl font-extrabold">Kosár</h1>
      {cart.items.length === 0 && !done ? (
        <p className="mt-6 text-muted-foreground">A kosarad üres. Nézz körül a <Link to="/vasarlas" className="font-semibold text-foreground underline underline-offset-4">Vásárlás</Link> vagy az <Link to="/alkatreszek" className="font-semibold text-foreground underline underline-offset-4">Alkatrészek</Link> oldalon.</p>
      ) : (
        <>
          <ul className="mt-8 border-t">
            {cart.items.map((i) => (
              <li key={i.tipus + i.id} className="flex items-center justify-between gap-4 border-b py-4">
                <div className="min-w-0"><p className="truncate font-bold">{i.name}</p><p className="text-sm text-muted-foreground">{i.detail}</p></div>
                <div className="flex items-center gap-4">
                  <p className="font-bold">{ft(i.price)}</p>
                  <button onClick={() => cart.remove(i)} aria-label={`${i.name} törlése a kosárból`} className="grid size-11 place-items-center border transition hover:bg-muted"><X className="size-4" /></button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-baseline justify-between"><span className="font-semibold">Végösszeg</span><span className="font-display text-3xl font-extrabold">{ft(cart.total)}</span></div>
          {error && <p role="alert" className="mt-5 border-l-4 border-destructive bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">{error}</p>}
          <button onClick={order} disabled={busy || cart.items.length === 0} className="mt-6 w-full bg-primary py-3 font-semibold text-primary-foreground transition hover:bg-secondary disabled:opacity-60">{busy ? "Egy pillanat…" : "Rendelés leadása"}</button>
        </>
      )}

      {done && (
        <Dialog eyebrow="Sikeres rendelés" tone="success" title="Köszönjük a rendelésed!" onClose={() => { setDone(null); navigate("/"); }}>
          <dl className="mt-5 divide-y border-y">
            <div className="flex justify-between py-3"><dt className="text-muted-foreground">Rendelésszám</dt><dd className="font-bold">{done.rendelesszam}</dd></div>
            <div className="flex justify-between py-3"><dt className="text-muted-foreground">Végösszeg</dt><dd className="font-bold">{ft(done.vegosszeg)}</dd></div>
          </dl>
          <button onClick={() => { setDone(null); navigate("/"); }} className="mt-6 min-h-11 w-full bg-primary py-2.5 font-semibold text-primary-foreground hover:bg-secondary">Vissza a kezdőoldalra</button>
        </Dialog>
      )}
    </div>
  );
}
