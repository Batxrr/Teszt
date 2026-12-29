import { usePageTitle } from "@/lib/title";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";
import { images } from "@/lib/data";
import { api, ApiError, SERVER_ERROR } from "@/lib/api";
import { useAuth } from "@/lib/authContext";
import { Dialog } from "@/components/Dialog";
import { redirectPaths } from "@/lib/protected";



const labels = { nev: "Név", email: "E-mail cím", telefon: "Telefonszám", jelszo: "Jelszó" };

export default function Login() {
  usePageTitle("Bejelentkezés és regisztráció – FlyZone");
  const [tab, setTab] = useState("in");
  const [values, setValues] = useState({ nev: "", email: "", telefon: "", jelszo: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [registered, setRegistered] = useState(false);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const wanted = params.get("redirect");
  const redirect = redirectPaths.includes(wanted) ? wanted : null;
  const { signIn } = useAuth();

  const fields = tab === "in" ? ["email", "jelszo"] : ["nev", "email", "telefon", "jelszo"];
  const set = (f, v) => { setValues((s) => ({ ...s, [f]: v })); setFieldErrors((e) => ({ ...e, [f]: undefined })); setFormError(""); };
  const switchTab = (t) => { setTab(t); setFieldErrors({}); setFormError(""); };

  async function submit(e) {
    e.preventDefault();
    setFieldErrors({}); setFormError(""); setBusy(true);
    try {
      if (tab === "in") {
        const r = await api.login({ email: values.email, jelszo: values.jelszo });
        signIn(r.token, r.user);
        toast.success("Sikeres bejelentkezés");
        navigate(redirect ?? "/"); // oda vissza, ahová a belépés előtt indult
      } else {
        await api.register(values);
        setRegistered(true);
      }
    } catch (err) {
      const e2 = err instanceof ApiError ? err : new ApiError(500, SERVER_ERROR);
      // 400 és a mezőhöz kötött 409: hibaszöveg a mező alatt. 401, 500, hálózati hiba: üzenet a gomb fölött.
      if (e2.field && (e2.status === 400 || e2.status === 409)) setFieldErrors({ [e2.field]: e2.message });
      else setFormError(e2.status >= 400 && e2.status < 500 ? e2.message : SERVER_ERROR);
    } finally {
      setBusy(false);
    }
  }

  const input = "fz-field mt-1";
  return (
    <div className="mx-auto grid min-h-[80vh] max-w-6xl items-center gap-10 px-5 py-12 md:grid-cols-2">
      <div className="relative hidden h-[560px] overflow-hidden md:block">
        <img src={images.glider} alt="" className="size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/90 to-transparent" />
        <p className="absolute bottom-8 left-8 right-8 font-display text-3xl font-extrabold text-navy-foreground">Bérlés, vásárlás és foglalás egy fiókkal.</p>
      </div>
      <div>
        <div className="flex gap-6 border-b">
          {([["in", "Bejelentkezés"], ["up", "Regisztráció"]] ).map(([t, l]) => <button key={t} type="button" onClick={() => switchTab(t)} className={`-mb-px min-h-11 border-b-2 pb-3 text-sm font-semibold transition ${tab === t ? "border-primary" : "border-transparent text-muted-foreground"}`}>{l}</button>)}
        </div>
        {redirect && <p className="mt-6 border-l-4 border-primary bg-primary/10 px-3 py-2 text-sm font-medium">A folytatáshoz jelentkezz be, vagy hozz létre egy fiókot.</p>}
        <h1 className="mt-6 text-4xl font-extrabold">{tab === "in" ? "Üdv újra!" : "Fiók létrehozása"}</h1>
        <form key={tab} noValidate className="mt-6 space-y-5" onSubmit={submit}>
          {fields.map((f) => (
            <div key={f}>
              <label htmlFor={f} className="text-sm font-semibold">{labels[f]}</label>
              <input id={f} name={f} value={values[f]} onChange={(e) => set(f, e.target.value)} aria-invalid={!!fieldErrors[f]} aria-describedby={fieldErrors[f] ? `${f}-hiba` : undefined}
                type={f === "jelszo" ? "password" : f === "email" ? "email" : f === "telefon" ? "tel" : "text"}
                autoComplete={f === "jelszo" ? (tab === "in" ? "current-password" : "new-password") : f === "email" ? "email" : f === "telefon" ? "tel" : "name"}
                className={input} />
              {fieldErrors[f] && <p id={`${f}-hiba`} className="mt-1 text-sm font-medium text-destructive">{fieldErrors[f]}</p>}
              {tab === "up" && f === "jelszo" && !fieldErrors[f] && <p className="mt-1 text-sm text-muted-foreground">Legalább 8 karakter.</p>}
            </div>
          ))}
          {formError && <p role="alert" className="border-l-4 border-destructive bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">{formError}</p>}
          <button disabled={busy} className="w-full bg-primary py-3 font-semibold text-primary-foreground transition hover:bg-secondary disabled:opacity-60">
            {busy ? "Egy pillanat…" : tab === "in" ? "Belépés" : "Regisztráció"}
          </button>
        </form>
      </div>

      {registered && (
        <Dialog eyebrow="Sikeres regisztráció" tone="success" title="Megvan a fiókod" onClose={() => { setRegistered(false); switchTab("in"); }}>
          <p className="mt-2 text-muted-foreground">Most már be tudsz lépni a megadott email címmel és jelszóval.</p>
          <button onClick={() => { setRegistered(false); setValues((s) => ({ ...s, nev: "", telefon: "", jelszo: "" })); switchTab("in"); }} className="mt-6 min-h-11 w-full bg-primary py-2.5 font-semibold text-primary-foreground hover:bg-secondary">Tovább a belépéshez</button>
        </Dialog>
      )}
    </div>
  );
}
