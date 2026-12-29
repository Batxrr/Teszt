import { createContext, useContext } from "react";

export const CartContext = createContext({ items: [], add: () => false, remove: () => {}, clear: () => {}, total: 0 });
export const useCart = () => useContext(CartContext);
