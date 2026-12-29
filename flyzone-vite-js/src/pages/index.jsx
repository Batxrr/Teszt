import { usePageTitle } from "@/lib/title";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useVehicles } from "@/lib/products";
import { images, routes, ft } from "@/lib/data";
import { VehicleCard } from "@/components/VehicleCard";
import { HeroShowcase } from "@/components/HeroShowcase";


const ways = [
  { to: "/berles", title: "Bérlés", text: "Napidíjas gépek, pilótával együtt.", img: images.heli },
  { to: "/vasarlas", title: "Vásárlás", text: "Lajstromozott repülők és helikopterek, átnézve.", img: images.main },
  { to: "/alkatreszek", title: "Alkatrészek", text: "Motor, avionika, légcsavar – vedd meg vagy hirdesd a sajátod.", img: images.parts },
  { to: "/elmenyrepules", title: "Élményrepülés", text: "Budapest, a Dunakanyar vagy a Balaton fölött, utasként.", img: images.balloon },
] ;


export default function Index() {
  usePageTitle("FlyZone – Repülőgép bérlés, vásárlás és élményrepülés");
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const { data: vehicles = [] } = useVehicles();
  const featured = (["Kisrepülőgép", "Helikopter", "Hőlégballon"] ).flatMap((t) => vehicles.find((v) => v.type === t && v.status === "Elérhető") ?? []);
  return (
    <>
      <HeroShowcase />

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:grid-cols-[5fr_6fr] md:gap-16 md:py-32">
        <div className="relative hidden aspect-[4/5] self-start overflow-hidden bg-muted md:sticky md:top-24 md:block">
          {ways.map((w, i) => <img key={w.to} src={w.img} alt="" loading="lazy" className={`absolute inset-0 size-full object-cover transition duration-700 ${i === active ? "scale-100 opacity-100" : "scale-105 opacity-0"}`} />)}
        </div>
        <div>
          <div><h2 className="max-w-md text-3xl font-extrabold md:text-5xl">Mit szeretnél csinálni?</h2></div>
          <ul className="mt-10 border-t">
            {ways.map((w, i) => (
              <li key={w.to} className="border-b">
                <Link to={w.to} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-6 md:py-8">
                  <span>
                    <span className="block font-display text-3xl font-extrabold transition-colors group-hover:text-primary md:text-5xl">{w.title}</span>
                    <span className="mt-2 block text-muted-foreground">{w.text}</span>
                  </span>
                  <ArrowUpRight className="size-7 shrink-0 text-muted-foreground transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 md:pb-32">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="text-3xl font-extrabold md:text-5xl">A flottából</h2></div>
          <Link to="/berles" className="font-semibold underline decoration-primary decoration-2 underline-offset-4 hover:text-primary">Mind a {vehicles.length} gép</Link>
        </div>
        <div className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-3">
          {featured.map((v) => <div key={v.id}><VehicleCard v={v} mode="rent" onAction={() => navigate("/berles")} /></div>)}
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-navy text-navy-foreground">
        <img src={images.balloon} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover opacity-45" />
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:grid-cols-2 md:gap-16 md:py-32">
          <div>
            <h2 className="text-4xl font-extrabold leading-[1] md:text-6xl">Nem kell pilótának lenned.</h2>
            <p className="mt-5 max-w-sm text-lg opacity-85">Ülj be mellénk, a többit mi intézzük. Három útvonal közül választhatsz.</p>
          </div>
          <ul className="self-end border-t border-navy-foreground/30">
            {routes.map((r) => (
              <li key={r.id} className="border-b border-navy-foreground/30">
                <Link to="/elmenyrepules" className="group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 py-5">
                  <span><span className="block font-display text-2xl font-bold transition group-hover:translate-x-1">{r.name}</span><span className="text-sm opacity-75">{r.minutes} perc, indulás: {r.location}</span></span>
                  <span className="font-semibold">{ft(r.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
