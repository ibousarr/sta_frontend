export const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];

const nomComplet = (e) => `${e.nom} ${e.prenom}`.toLowerCase();
const parNom = (a, b) => nomComplet(a).localeCompare(nomComplet(b), "fr");

/** Nombre maximal d'élèves par groupe pour que les effectifs restent égaux à 1 près. */
function plafond(total) {
  const base = Math.ceil(total / JOURS.length);
  const pleins = total % JOURS.length === 0 ? JOURS.length : total % JOURS.length;
  return { base, pleins };
}

/**
 * Répartit les élèves en 5 groupes d'effectifs égaux (à 1 élève près),
 * avec garçons et filles répartis équitablement.
 * - "alphabetique" : distribution à tour de rôle dans l'ordre alphabétique (stable)
 * - "niveau"       : chaque élève, du plus fort au plus faible, rejoint le groupe
 *                    dont le total est le plus bas : les groupes ont une force comparable
 */
export function repartir(eleves, mode = "alphabetique") {
  const groupes = JOURS.map((jour) => ({ jour, membres: [], somme: 0 }));

  if (mode === "niveau") {
    const sexes = { M: plafond(eleves.filter((e) => e.sexe === "M").length), F: plafond(eleves.filter((e) => e.sexe === "F").length) };
    const total = plafond(eleves.length);
    // Un groupe est complet à "base" élèves ; quand les groupes qui peuvent avoir un élève de plus
    // sont tous servis, les autres sont complets à "base - 1".
    const complet = (g, limite, compte) => {
      const servis = groupes.filter((x) => compte(x) >= limite.base).length;
      return compte(g) >= limite.base || (servis >= limite.pleins && compte(g) >= limite.base - 1);
    };
    const effectif = (g) => g.membres.length;
    const effectifSexe = (sexe) => (g) => g.membres.filter((m) => m.sexe === sexe).length;

    const ordre = [...eleves].sort((a, b) => b.total_general - a.total_general || parNom(a, b));
    for (const eleve of ordre) {
      const places = groupes.filter((g) => !complet(g, total, effectif));
      const idealement = places.filter((g) => !complet(g, sexes[eleve.sexe] || total, effectifSexe(eleve.sexe)));
      const candidats = idealement.length ? idealement : places;
      const choisi = candidats.reduce((m, g) => (g.somme < m.somme || (g.somme === m.somme && effectif(g) < effectif(m)) ? g : m));
      choisi.membres.push(eleve);
      choisi.somme += eleve.total_general;
    }
  } else {
    let position = 0; // continue d'un sexe à l'autre pour équilibrer les effectifs
    for (const sexe of ["M", "F"]) {
      for (const eleve of eleves.filter((e) => e.sexe === sexe).sort(parNom)) {
        groupes[position % JOURS.length].membres.push(eleve);
        position++;
      }
    }
  }

  groupes.forEach((g) => g.membres.sort(parNom));
  return groupes.map(({ jour, membres }) => ({ jour, membres }));
}
