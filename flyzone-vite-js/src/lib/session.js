import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ApiError } from "./api";
import { useAuth } from "./authContext";
import { redirectPaths } from "./protected";

// Ha a belépés lejárt (401), kiléptet; a védett oldal kapuja a belépő oldalra viszi, belépés után vissza ide
export function useSessionGuard() {
  const { signOut } = useAuth();
  return (err) => {
    if (err instanceof ApiError && err.status === 401) { signOut(); return true; }
    return false;
  };
}

// Műveletek (kosárba, bérlés, foglalás, hirdetés) előtt: ha nincs belépve, a belépő oldalra visz, és belépés után vissza ide
export function useRequireLogin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return () => {
    if (user) return true;
    toast.info("A folytatáshoz jelentkezz be, vagy regisztrálj");
    const back = (redirectPaths ).includes(pathname) ? pathname : undefined;
    navigate(back ? `/belepes?redirect=${encodeURIComponent(back)}` : "/belepes");
    return false;
  };
}
