import React, { useEffect, useMemo, useRef, useState } from "react";

const MATIERES = [
  { titre: "Langue et communication", max: 110, total: "total_lc", champs: [["lc_ressources", "Ressources", 40], ["lc_competences", "Compétences", 60], ["lc_lecture", "Lecture", 10]] },
  { titre: "Mathématiques", max: 100, total: "total_maths", champs: [["maths_ressources", "Ressources", 40], ["maths_competences", "Compétences", 60]] },
  { titre: "DDM", max: 40, total: "total_ddm", champs: [["ddm_ressources", "Ressources", 24], ["ddm_competences", "Compétences", 16]] },
  { titre: "EDD", max: 40, total: "total_edd", champs: [["edd_ressources", "Ressources", 24], ["edd_competences", "Compétences", 16]] },
  { titre: "EPSA", max: 30, total: "total_epsa", champs: [["epsa_recitation_chant", "Récitation / chant", 10], ["epsa_dessin", "Dessin", 10], ["epsa_eps", "EPS", 10]] },
];

const simplifier = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const nombre = (v) => String(v ?? 0).replace(".", ",");

/** Saisie des notes sur téléphone : une carte par élève, puis une fiche plein écran. */
export function MobileSaisie({ eleves, onNote, onCertificat, onBulletin }) {
  const [recherche, setRecherche] = useState("");
  const [idOuvert, setIdOuvert] = useState(null);
  const formulaire = useRef(null);

  const visibles = useMemo(() => {
    const r = simplifier(recherche.trim());
    return r ? eleves.filter((e) => simplifier(`${e.prenom} ${e.nom}`).includes(r)) : eleves;
  }, [eleves, recherche]);

  const position = visibles.findIndex((e) => e.id === idOuvert);
  const eleve = position >= 0 ? visibles[position] : null;

  // Si l'élève ouvert disparaît (changement de trimestre, suppression), on ferme la fiche
  useEffect(() => {
    if (idOuvert !== null && !eleves.some((e) => e.id === idOuvert)) setIdOuvert(null);
  }, [eleves, idOuvert]);

  // Empêche le défilement de la page derrière la fiche
  useEffect(() => {
    if (!eleve) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = avant;
    };
  }, [eleve === null]);

  const naviguer = (decalage) => {
    const cible = visibles[position + decalage];
    if (cible) setIdOuvert(cible.id);
  };

  // « Entrée » passe à la note suivante (le champ quitté enregistre sa valeur)
  const toucheEntree = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const champs = [...formulaire.current.querySelectorAll("input")];
    const suivant = champs[champs.indexOf(e.target) + 1];
    if (suivant) suivant.focus();
    else e.target.blur();
  };

  return (
    <div className="m-saisie">
      <input
        className="m-recherche"
        type="search"
        placeholder="🔍 Rechercher un élève"
        aria-label="Rechercher un élève"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />
      <p className="m-compteur">
        {visibles.length} élève{visibles.length > 1 ? "s" : ""}
      </p>

      {visibles.map((el) => (
        <button key={el.id} className="m-carte m-carte-bouton" onClick={() => setIdOuvert(el.id)}>
          <span className="m-nom">{el.prenom} {el.nom}</span>
          <span className="m-score">
            {el.total_general > 0 ? (
              <>
                <strong>{nombre(el.moyenne_10)}</strong>/10 <small>· {nombre(el.total_general)}/320 · {el.rang}<sup>e</sup></small>
              </>
            ) : (
              <small>Aucune note</small>
            )}
          </span>
          <span className="m-fleche" aria-hidden="true">›</span>
        </button>
      ))}
      {visibles.length === 0 && <p className="m-vide">Aucun élève trouvé.</p>}

      {eleve && (
        <div className="m-fiche" role="dialog" aria-modal="true" aria-label={`Notes de ${eleve.prenom} ${eleve.nom}`}>
          <header>
            <button className="m-fermer" onClick={() => setIdOuvert(null)} aria-label="Fermer">✕</button>
            <div>
              <strong>{eleve.prenom} {eleve.nom}</strong>
              <small>
                {nombre(eleve.total_general)}/320 · moyenne {nombre(eleve.moyenne_10)}/10 · {eleve.rang}<sup>e</sup>
              </small>
            </div>
          </header>

          <div className="m-fiche-corps" ref={formulaire} key={eleve.id}>
            {MATIERES.map((m) => (
              <section key={m.titre} className="m-matiere">
                <h3>
                  {m.titre} <span>{nombre(eleve[m.total])}/{m.max}</span>
                </h3>
                {m.champs.map(([champ, libelle, max]) => (
                  <label key={champ} className="m-champ">
                    <span>{libelle} <small>/{max}</small></span>
                    <input
                      type="number"
                      inputMode="decimal"
                      enterKeyHint="next"
                      min="0"
                      max={max}
                      step="any"
                      defaultValue={eleve[champ]}
                      onFocus={(e) => e.target.select()}
                      onKeyDown={toucheEntree}
                      onBlur={(e) => onNote(eleve, champ, e.target, max)}
                    />
                  </label>
                ))}
              </section>
            ))}
            <div className="m-actions">
              <button onClick={() => onBulletin(eleve)}>📄 Bulletin</button>
              <button onClick={() => onCertificat(eleve)}>🎓 Certificat</button>
            </div>
          </div>

          <footer>
            <button disabled={position === 0} onClick={() => naviguer(-1)}>‹ Précédent</button>
            <span>{position + 1} / {visibles.length}</span>
            <button disabled={position === visibles.length - 1} onClick={() => naviguer(1)}>Suivant ›</button>
          </footer>
        </div>
      )}
    </div>
  );
}
