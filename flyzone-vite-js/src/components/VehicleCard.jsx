import { vehicleImage, ft } from "@/lib/data";
import { StatusDot } from "./StatusDot";

export function VehicleCard({ v, mode, onAction }) {
  const disabled = mode === "rent" ? v.status === "Eladva" || v.status === "Karbantartás" : v.status !== "Elérhető";
  return (
    <article>
      <div className="aspect-[4/3] overflow-hidden bg-muted">
        <img src={vehicleImage(v)} alt={`${v.manufacturer} ${v.model}`} loading="lazy" style={{ objectPosition: `${(v.id * 37) % 100}% 50%` }} className="size-full object-cover" />
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <h3 className="text-xl font-bold">{v.manufacturer} {v.model}</h3>
        <StatusDot status={v.status} />
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-x-4 text-sm">
        <div><dt className="text-muted-foreground">Típus</dt><dd className="font-semibold">{v.type}</dd></div>
        <div><dt className="text-muted-foreground">Évjárat</dt><dd className="font-semibold">{v.year}</dd></div>
        <div><dt className="text-muted-foreground">Férőhely</dt><dd className="font-semibold">{v.seats} fő</dd></div>
      </dl>
      <p className="mt-2 text-sm text-muted-foreground">{mode === "rent" ? `Pilóta: ${v.pilot}` : `Lajstrom: ${v.registration}`}</p>
      <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
        <p className="text-lg font-extrabold">{ft(mode === "rent" ? v.dailyFee : v.price)}{mode === "rent" && <span className="font-normal text-muted-foreground"> / nap</span>}</p>
        <button disabled={disabled} onClick={() => onAction?.(v)}
          className="min-h-11 bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-secondary disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground">
          {mode === "rent" ? "Bérlés" : "Kosárba"}
        </button>
      </div>
    </article>
  );
}
