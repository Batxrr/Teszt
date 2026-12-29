import { usePageTitle } from "@/lib/title";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/authContext";
import { ft, localDate } from "@/lib/data";
import { useSessionGuard } from "@/lib/session";


const day = (s) => new Date(s.slice(0, 10)).toLocaleDateString("hu-HU");
const today = () => localDate();

function Status({ upcoming }) {
  return <span className={`text-sm font-semibold ${upcoming ? "text-success" : "text-muted-foreground"}`}>{upcoming ? "Közelgő" : "Lezárult"}</span>;
}

export default function Bookings() {
  usePageTitle("Foglalásaim – FlyZone");
  const { user, token, ready } = useAuth();
  const guard = useSessionGuard();
  const { data, error, isPending, isError, refetch } = useQuery({
    queryKey: ["foglalasaim", user?.id],
    queryFn: () => api.myBookings(token),
    enabled: !!user,
    retry: false,
    staleTime: 0,
  });

  useEffect(() => { if (error) guard(error); }, [error]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return null;
  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <h1 className="text-4xl font-extrabold">Foglalásaim</h1>
        <p className="mt-4">A foglalásaid megtekintéséhez <Link to="/belepes" className="font-semibold underline underline-offset-4">jelentkezz be</Link>.</p>
      </div>
    );
  }

  const rentals = data?.berlesek ?? [];
  const flights = data?.elmenyrepulesek ?? [];

  return (
    <div className="mx-auto max-w-4xl px-5 py-16">
      <h1 className="text-4xl font-extrabold">Foglalásaim</h1>
      {isPending && <p className="mt-8 text-muted-foreground">Foglalások betöltése…</p>}
      {isError && (
        <p role="alert" className="mt-8 border-l-4 border-destructive bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
          Hiba történt, próbáld újra később.
          <button onClick={() => refetch()} className="ml-3 font-semibold underline underline-offset-4">Újrapróbálom</button>
        </p>
      )}
      {data && rentals.length === 0 && flights.length === 0 && (
        <p className="mt-8 text-muted-foreground">Még nincs foglalásod. Bérelj járművet a <Link to="/berles" className="font-semibold text-foreground underline underline-offset-4">Bérlés</Link> oldalon, vagy foglalj <Link to="/elmenyrepules" className="font-semibold text-foreground underline underline-offset-4">élményrepülést</Link>.</p>
      )}

      {rentals.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">Bérlések</h2>
          <ul className="mt-4 border-t">
            {rentals.map((r) => (
              <li key={r.id} className="grid gap-x-6 gap-y-1 border-b py-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="font-bold">{r.jarmu}</p>
                  <p className="text-sm text-muted-foreground">{r.tipus}</p>
                  <p className="mt-1 text-sm">{day(r.kezdo)} – {day(r.zaro)} ({r.napok} nap)</p>
                </div>
                <div className="sm:text-right"><p className="font-bold">{ft(r.osszeg)}</p><Status upcoming={r.zaro >= today()} /></div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {flights.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">Élményrepülések</h2>
          <ul className="mt-4 border-t">
            {flights.map((f) => (
              <li key={f.id} className="grid gap-x-6 gap-y-1 border-b py-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="font-bold">{f.jarmu}</p>
                  <p className="text-sm text-muted-foreground">{f.tipus}, pilóta: {f.pilota}</p>
                  <p className="mt-1 text-sm">{day(f.idopont)} {f.idopont.slice(11, 16)}, {f.helyszin}</p>
                </div>
                <div className="sm:text-right"><p className="font-bold">{ft(f.ar)}</p><Status upcoming={f.idopont.slice(0, 10) >= today()} /></div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
