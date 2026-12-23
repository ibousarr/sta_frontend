import { useEffect, useState } from "react";

/** Vrai sur téléphone et petite tablette (même seuil que responsive.css et mobile.css). */
export function useEstMobile(seuil = 768) {
  const requete = `(max-width: ${seuil}px)`;
  const [mobile, setMobile] = useState(() => window.matchMedia?.(requete).matches ?? false);

  useEffect(() => {
    const media = window.matchMedia?.(requete);
    if (!media) return;
    const maj = () => setMobile(media.matches);
    maj();
    media.addEventListener("change", maj);
    return () => media.removeEventListener("change", maj);
  }, [requete]);

  return mobile;
}
