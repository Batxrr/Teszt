import { useEffect, } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/lib/authContext";
import { isProtected } from "@/lib/protected";

// Védett oldalon belépés nélkül a belépő/regisztrációs oldalra visz, belépés után vissza az eredeti oldalra
export function AuthGate({ children }) {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const needsLogin = isProtected(pathname);

  useEffect(() => {
    if (ready && !user && needsLogin) {
      toast.info("A folytatáshoz jelentkezz be, vagy regisztrálj");
      navigate(`/belepes?redirect=${encodeURIComponent(pathname)}`, { replace: true });
    }
  }, [ready, user, needsLogin, pathname, navigate]);

  if (needsLogin && (!ready || !user)) return null;
  return <>{children}</>;
}
