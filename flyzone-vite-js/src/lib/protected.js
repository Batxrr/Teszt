// Személyes oldalak: csak bejelentkezve érhetők el
export const protectedPaths = ["/foglalasaim", "/kosar"] ;
export const isProtected = (pathname) => protectedPaths.some((p) => pathname === p || pathname.startsWith(p + "/"));

// Belépés után ezekre az oldalakra lehet visszatérni (a böngészés nyitott, a műveletekhez kell belépés)
export const redirectPaths = ["/vasarlas", "/berles", "/alkatreszek", "/elmenyrepules", "/foglalasaim", "/kosar"] ;
