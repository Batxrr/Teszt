import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useVehicles } from "@/lib/products";
import { vehicleImage, ft } from "@/lib/data";
import plane from "@/assets/hero-plane.webp";
import photo from "@/assets/hero-main.jpg";

/*
 * Kezdőkép három rétegben: háttérfotó, óriás „FlyZone” felirat, fölötte a kivágott repülőgép,
 * így a felirat a gép mögött van. Jobb alul kiemelt gép, bélyegképekkel váltható.
 */
export function HeroShowcase() {
  const { data: vehicles = [] } = useVehicles();
  // legfeljebb három elérhető gép, lehetőleg különböző típusból
  const picks = vehicles.filter((v) => v.status === "Elérhető").filter((v, i, all) => all.findIndex((x) => x.type === v.type) === i).slice(0, 3);
  const [index, setIndex] = useState(0);
  const pick = picks[index] ?? picks[0];

  // a fotó és a kivágott gép ugyanabban a 3:2 arányú dobozban van, így minden képernyőn pontosan fedik egymást;
  // telefonon a doboz kisebb (látsszon a gép), mögötte a fotó elmosott másolata tölti ki a képernyőt
  const art = "absolute max-w-none aspect-[3/2] w-[150cqw] left-[calc(50cqw-150cqw*0.39)] top-[24%] md:w-[max(100cqw,150cqh)] md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2";
  const fade = "[mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)] md:[mask-image:none]";

  return (
    <section className="relative h-svh min-h-[600px] overflow-hidden bg-navy text-navy-foreground [container-type:size]">
      <img src={photo} alt="" aria-hidden="true" className="absolute inset-0 size-full scale-125 object-cover blur-2xl md:hidden" />
      <img src={photo} alt="Utasszállító repülőgép a naplementében, felhők fölött" fetchPriority="high" className={`${art} ${fade}`} />
      <div className="absolute inset-x-0 top-[35%] md:top-[13%]">
        <h1 className="hero-rise select-none text-center font-display text-[24cqw] font-extrabold leading-none tracking-[-0.04em] text-navy">
          FlyZone<span className="sr-only">: repülőgép- és helikopterbérlés pilótával</span>
        </h1>
      </div>
      <img src={plane} alt="" aria-hidden="true" className={`${art} pointer-events-none`} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy/90 to-transparent" />

      <div className="hero-fade absolute inset-x-0 bottom-0 flex flex-col gap-4 p-4 md:flex-row md:items-end md:justify-between md:p-8">
        <div className="max-w-sm">
          {vehicles.length > 0 && <p className="border-b border-white/30 pb-2 text-sm">{vehicles.length} gép a flottában</p>}
          <p className="mt-3 text-lg leading-snug md:text-xl">Bérelj repülőgépet pilótával, napidíjra, Budaörsről, Fertőszentmiklósról vagy Siófokról.</p>
        </div>

        {pick && (
          <div className="w-full md:w-72">
            <div className="mb-2 flex gap-2 md:flex-col md:items-end" role="group" aria-label="Kiemelt gép választása">
              {picks.map((v, i) => (
                <button key={v.id} type="button" onClick={() => setIndex(i)} aria-pressed={v.id === pick.id} aria-label={`${v.manufacturer} ${v.model}`}
                  className={`h-12 w-20 overflow-hidden rounded-lg border-2 transition ${v.id === pick.id ? "border-white" : "border-white/25 opacity-70 hover:opacity-100"}`}>
                  <img src={vehicleImage(v)} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
            <div className="rounded-2xl bg-[#f5f1e8] p-4 text-navy">
              <p className="font-display text-lg font-bold leading-tight">{pick.manufacturer} {pick.model}</p>
              <p className="mt-1 text-sm">{pick.type}, {pick.seats} fő, {ft(pick.dailyFee)} / nap</p>
              <Link to="/berles" className="mt-3 flex min-h-11 items-center justify-between rounded-full bg-navy px-5 text-sm font-semibold text-navy-foreground transition hover:bg-primary">
                Megnézem <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
