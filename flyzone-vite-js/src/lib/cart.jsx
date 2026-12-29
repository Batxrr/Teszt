import { useState } from "react";
import { CartContext } from "./cartContext";

const KEY = "fz_cart";
const same = (a, b) => a.tipus === b.tipus && a.id === b.id;
const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; }
};

// A kosár csak a böngészőben él (a terv szerint nincs hozzá végpont), oldalfrissítés után is megmarad
export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const save = (next) => {
    setItems(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* a tárhely nem elérhető */ }
  };
  const add = (item) => {
    if (items.some((x) => same(x, item))) return false;
    save([...items, item]);
    return true;
  };
  const remove = (item) => save(items.filter((x) => !same(x, item)));
  const clear = () => save([]);
  const total = items.reduce((sum, i) => sum + i.price, 0);

  return <CartContext.Provider value={{ items, add, remove, clear, total }}>{children}</CartContext.Provider>;
}
