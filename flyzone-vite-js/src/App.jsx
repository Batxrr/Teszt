import { useEffect } from "react";
import { BrowserRouter, Link, MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { AuthProvider } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import { Header, Footer } from "@/components/Header";
import { AuthGate } from "@/components/AuthGate";
import Home from "@/pages/index";
import Rent from "@/pages/berles";
import Buy from "@/pages/vasarlas";
import Parts from "@/pages/alkatreszek";
import Flights from "@/pages/elmenyrepules";
import Login from "@/pages/belepes";
import CartPage from "@/pages/kosar";
import Bookings from "@/pages/foglalasaim";

const queryClient = new QueryClient();
// Az egyfájlos előnézet nem tud valódi címeket használni, ott a memóriában tartott útvonal fut
const Router = import.meta.env.VITE_PREVIEW === "1" ? MemoryRouter : BrowserRouter;

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-24">
      <h1 className="text-4xl font-extrabold">Az oldal nem található</h1>
      <Link to="/" className="mt-6 inline-block font-semibold underline underline-offset-4">Vissza a kezdőoldalra</Link>
    </div>
  );
}

const toastClasses = {
  success: "!border-l-4 !border-l-success",
  error: "!border-l-4 !border-l-destructive",
  info: "!border-l-4 !border-l-primary",
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <CartProvider>
            <ScrollToTop />
            <a href="#tartalom" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-primary focus:px-4 focus:py-3 focus:font-semibold focus:text-primary-foreground">
              Ugrás a tartalomra
            </a>
            <Header />
            <main id="tartalom" tabIndex={-1}>
              <AuthGate>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/berles" element={<Rent />} />
                  <Route path="/vasarlas" element={<Buy />} />
                  <Route path="/alkatreszek" element={<Parts />} />
                  <Route path="/elmenyrepules" element={<Flights />} />
                  <Route path="/belepes" element={<Login />} />
                  <Route path="/kosar" element={<CartPage />} />
                  <Route path="/foglalasaim" element={<Bookings />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </AuthGate>
            </main>
            <Footer />
            <Toaster position="top-center" toastOptions={{ classNames: toastClasses }} />
          </CartProvider>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}
