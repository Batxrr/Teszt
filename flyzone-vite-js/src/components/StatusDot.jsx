

const tone = { Elérhető: "bg-success", Bérelt: "bg-warning", Eladva: "bg-destructive", Karbantartás: "bg-muted-foreground" };

export function StatusDot({ status }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-foreground">
      <span className={`size-2 rounded-full ${tone[status]}`} />
      {status}
    </span>
  );
}
