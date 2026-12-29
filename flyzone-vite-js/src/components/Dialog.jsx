import { useEffect, useId, useRef, } from "react";



const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

// Hozzáférhető párbeszédablak: a fókusz bent marad, Escape bezárja, bezáráskor visszaadja a fókuszt
export function Dialog({ eyebrow, tone = "primary", title, onClose, children }) {
  const box = useRef(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const previous = document.activeElement ;
    const items = () => [...el.querySelectorAll(FOCUSABLE)];
    (items()[0] ?? el).focus();
    const onKey = (e) => {
      if (e.key === "Escape" && closeRef.current) { e.preventDefault(); closeRef.current(); return; }
      if (e.key !== "Tab") return;
      const list = items();
      if (!list.length) { e.preventDefault(); return; }
      const first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; previous?.focus?.(); };
  }, []);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-navy/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} onClick={(e) => e.stopPropagation()} className="w-full max-w-md animate-fly bg-card p-6">
        {eyebrow && <p className={`text-sm font-semibold ${tone === "success" ? "border-l-4 border-success pl-3 text-success" : "text-primary"}`}>{eyebrow}</p>}
        <h2 id={titleId} className="mt-2 text-2xl font-bold">{title}</h2>
        {children}
      </div>
    </div>
  );
}
