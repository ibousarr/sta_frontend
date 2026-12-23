// Mêmes règles que le serveur : « a la moyenne » à partir de 160/320 (5/10) ; « a composé » = au moins une note.
export const SEUIL_MOYENNE = 160;

// Tranches alignées sur les mentions du bulletin (Très Bien ≥ 9, Bien ≥ 8, Assez Bien ≥ 6, Passable ≥ 5)
export const TRANCHES = [
  { cle: "insuffisant", libelle: "< 5", mention: "Insuffisant", min: 0, couleur: "#E31B23" },
  { cle: "passable", libelle: "5 – 6", mention: "Passable", min: 5, couleur: "#F59E0B" },
  { cle: "assez-bien", libelle: "6 – 8", mention: "Assez bien", min: 6, couleur: "#84CC16" },
  { cle: "bien", libelle: "8 – 9", mention: "Bien", min: 8, couleur: "#22A55A" },
  { cle: "tres-bien", libelle: "≥ 9", mention: "Très bien", min: 9, couleur: "#00693E" },
];

export const MATIERES = [
  { cle: "total_lc", libelle: "Langue & communication", court: "LC", max: 110 },
  { cle: "total_maths", libelle: "Mathématiques", court: "Maths", max: 100 },
  { cle: "total_ddm", libelle: "DDM", court: "DDM", max: 40 },
  { cle: "total_edd", libelle: "EDD", court: "EDD", max: 40 },
  { cle: "total_epsa", libelle: "EPSA", court: "EPSA", max: 30 },
];

const moyenne = (valeurs) => (valeurs.length ? valeurs.reduce((a, v) => a + v, 0) / valeurs.length : null);
const pourcentage = (part, total) => (total ? (part / total) * 100 : null);

function statsSexe(composes, tous, sexe) {
  const groupe = composes.filter((e) => e.sexe === sexe);
  const reussis = groupe.filter((e) => e.total_general >= SEUIL_MOYENNE).length;
  return {
    effectif: tous.filter((e) => e.sexe === sexe).length,
    composes: groupe.length,
    reussis,
    taux: pourcentage(reussis, groupe.length),
  };
}

/** Toutes les statistiques d'une classe, calculées à partir de la liste renvoyée par /api/eleves. */
export function calculerStatistiques(eleves) {
  const tous = eleves ?? [];
  const composes = tous.filter((e) => e.total_general > 0);
  const moyennes = composes.map((e) => Number(e.moyenne_10));
  const reussis = composes.filter((e) => e.total_general >= SEUIL_MOYENNE).length;

  const tranches = TRANCHES.map((t) => ({ ...t, effectif: 0 }));
  for (const m of moyennes) {
    // la dernière tranche dont le minimum est atteint
    const index = tranches.reduce((trouve, t, i) => (m >= t.min ? i : trouve), 0);
    tranches[index].effectif += 1;
  }

  const matieres = MATIERES.map((m) => {
    const moy = moyenne(composes.map((e) => Number(e[m.cle] ?? 0)));
    return { ...m, moyenne: moy, taux: moy === null ? null : (moy / m.max) * 100 };
  });
  const avecTaux = matieres.filter((m) => m.taux !== null);
  const fort = avecTaux.length ? avecTaux.reduce((a, b) => (b.taux > a.taux ? b : a)).cle : null;
  const faible = avecTaux.length ? avecTaux.reduce((a, b) => (b.taux < a.taux ? b : a)).cle : null;

  return {
    effectif: tous.length,
    composes: composes.length,
    reussis,
    taux: pourcentage(reussis, composes.length),
    moyenneClasse: moyenne(moyennes),
    plusForte: moyennes.length ? Math.max(...moyennes) : null,
    plusFaible: moyennes.length ? Math.min(...moyennes) : null,
    garcons: statsSexe(composes, tous, "M"),
    filles: statsSexe(composes, tous, "F"),
    tranches,
    matieres: matieres.map((m) => ({ ...m, fort: m.cle === fort && fort !== faible, faible: m.cle === faible && fort !== faible })),
    podium: [...composes].sort((a, b) => b.total_general - a.total_general).slice(0, 3),
  };
}

/** Nombre à la française : 6,25 — « — » quand il n'y a pas de donnée. */
export const nombre = (v, decimales = 2) => (v === null || v === undefined ? "—" : v.toFixed(decimales).replace(".", ","));
export const pct = (v) => (v === null || v === undefined ? "—" : `${v.toFixed(v % 1 === 0 ? 0 : 1).replace(".", ",")} %`);
