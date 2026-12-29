import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { UserRound, Menu, X } from "lucide-react";
import { startTransition, useEffect, useState } from "react";
import { useAuth } from "@/lib/authContext";
import { useCart } from "@/lib/cartContext";

const nav = [
  { to: "/berles", label: "Bérlés" },
  { to: "/vasarlas", label: "Vásárlás" },
  { to: "/alkatreszek", label: "Alkatrészek" },
  { to: "/elmenyrepules", label: "Élményrepülés" },
] ;

const userNav = [
  { to: "/foglalasaim", label: "Foglalásaim" },
  { to: "/kosar", label: "Kosár" },
] ;

export function Header() {
  const [open, setOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  // egy lépésben vált oldalt és léptet ki, különben a védett oldal a belépőre dobna
  const logout = () => startTransition(() => { navigate("/"); signOut(); });
  const { items: cartItems } = useCart();
  const label = (n) => (n.to === "/kosar" && cartItems.length ? `${n.label} (${cartItems.length})` : n.label);
  const items = user ? [...nav, ...userNav] : nav;
  // A kezdőoldalon a fejléc átlátszó és pirulagombos a fotó fölött, görgetés után sötétkék
  const isHome = useLocation().pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 40);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  const clear = isHome && !scrolled && !open;
  const pill = isHome ? "rounded-full border border-white/40 px-4 py-2 text-sm font-medium backdrop-blur-sm transition hover:bg-white hover:text-navy" : "border-b border-transparent py-2 text-sm font-medium opacity-90 transition hover:opacity-100";
  return (
    <header className={`top-0 z-50 text-navy-foreground transition-colors duration-300 ${isHome ? "fixed inset-x-0" : "sticky"} ${clear ? "bg-gradient-to-b from-navy/80 to-transparent" : "bg-navy"}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link to="/" className={`font-display text-xl font-extrabold tracking-tight transition-opacity ${clear ? "invisible opacity-0" : ""}`}>FlyZone</Link>
        <nav aria-label="Főmenü" className={`hidden items-center md:flex ${isHome ? "gap-2" : "gap-8"}`}>
          {items.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? `${pill} !border-accent !opacity-100` : pill)}>{label(n)}</NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          {user ? (
            <>
              <span className="hidden max-w-40 truncate px-2 text-sm font-semibold lg:block">{user.nev}</span>
              <button onClick={logout} className="min-h-11 px-3 text-sm font-semibold opacity-85 transition hover:text-accent hover:opacity-100">Kilépés</button>
            </>
          ) : (
            <Link to="/belepes" aria-label="Bejelentkezés / Regisztráció" className={`flex h-11 items-center gap-2 transition ${isHome ? "rounded-full bg-[#f5f1e8] px-4 text-navy hover:bg-white" : "px-2 opacity-90 hover:text-accent hover:opacity-100"}`}>
              <UserRound className="size-5" /><span className="hidden text-sm font-semibold lg:inline">Bejelentkezés / Regisztráció</span>
            </Link>
          )}
          <button className="grid size-11 place-items-center md:hidden" aria-label="Menü" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobilmenü" className="flex flex-col border-t border-navy-foreground/15 px-5 py-3 md:hidden">
          {items.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="py-3 font-display text-2xl font-bold">{label(n)}</Link>)}
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 bg-navy text-navy-foreground">
      <div className="mx-auto max-w-7xl px-5 py-14">
        <div className="flex flex-wrap items-end justify-between gap-8"><p className="font-display text-4xl font-extrabold md:text-5xl">FlyZone</p><nav aria-label="Lábléc menü" className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">{nav.map((n) => <Link key={n.to} to={n.to} className="underline-offset-4 hover:underline">{n.label}</Link>)}</nav></div>
        <div className="mt-10 flex flex-col gap-6 border-t border-navy-foreground/15 pt-6 text-sm opacity-80 md:flex-row md:justify-between">
          <p>Budaörs repülőtér, 2040 Budaörs</p>
          <p>info@flyzone.hu<br />+36 1 234 5678</p>
          <p>© 2026 FlyZone – vizsgaremek</p>
        </div>
      </div>
    </footer>
  );
}

export function PageBanner({ title, image }) {
  return (
    <section className="relative isolate flex min-h-[32svh] md:min-h-[300px] items-end overflow-hidden bg-navy text-navy-foreground">
      <img src={image} alt="" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-hero-fade" />
      <div className="mx-auto w-full max-w-7xl px-5 pb-8 pt-20">
        <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.02] md:text-6xl">{title}</h1>
      </div>
    </section>
  );
}
