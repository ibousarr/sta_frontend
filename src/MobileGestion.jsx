import React, { useEffect, useMemo, useState } from "react";

const simplifier = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Champs d'identité d'un élève, partagés par l'ajout et la modification. */
function ChampsEleve({ valeurs, modifier }) {
  const champ = (cle, libelle, props = {}) => (
    <label className="m-etiquette">
      {libelle}
      <input value={valeurs[cle] ?? ""} onChange={(e) => modifier({ ...valeurs, [cle]: e.target.value })} {...props} />
    </label>
  );
  return (
    <>
      {champ("prenom", "Prénom *", { required: true, autoComplete: "off", enterKeyHint: "next" })}
      {champ("nom", "Nom *", { required: true, autoComplete: "off", enterKeyHint: "next" })}
      <div className="m-etiquette">
        Sexe
        <div className="m-segment" role="group" aria-label="Sexe">
          {[["M", "Garçon"], ["F", "Fille"]].map(([code, libelle]) => (
            <button type="button" key={code} aria-pressed={valeurs.sexe === code} onClick={() => modifier({ ...valeurs, sexe: code })}>
              {libelle}
            </button>
          ))}
        </div>
      </div>
      {champ("matricule", "Matricule", { autoComplete: "off" })}
      {champ("datnais", "Date de naissance", { type: "date" })}
      {champ("lieunais", "Lieu de naissance", { autoComplete: "off" })}
    </>
  );
}

function Formulaire({ titre, bouton, enCours, onSubmit, onFermer, children }) {
  // Empêche le défilement de la page derrière le formulaire
  useEffect(() => {
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = avant;
    };
  }, []);

  return (
    <form className="m-fiche" onSubmit={onSubmit} aria-label={titre}>
      <header>
        <button type="button" className="m-fermer" onClick={onFermer} aria-label="Fermer">✕</button>
        <strong>{titre}</strong>
      </header>
      <div className="m-fiche-corps">{children}</div>
      <footer>
        <button type="button" className="m-secondaire" onClick={onFermer}>Annuler</button>
        <button type="submit" disabled={enCours}>{enCours ? "⏳ En cours..." : bouton}</button>
      </footer>
    </form>
  );
}

/** Gestion des élèves sur téléphone : liste, ajout, modification, suppression, certificat. */
export function MobileGestion({
  eleves, nouvelEleve, setNouvelEleve, tousLesTrimestres, setTousLesTrimestres,
  onAjouter, ajoutEnCours, eleveEnEdition, setEleveEnEdition, onEnregistrer, majEnCours,
  onModifier, onSupprimer, onCertificat,
}) {
  const [recherche, setRecherche] = useState("");
  const [ajoutOuvert, setAjoutOuvert] = useState(false);
  const [actions, setActions] = useState(null); // élève dont on affiche les actions

  const visibles = useMemo(() => {
    const r = simplifier(recherche.trim());
    return r ? eleves.filter((e) => simplifier(`${e.prenom} ${e.nom} ${e.matricule || ""}`).includes(r)) : eleves;
  }, [eleves, recherche]);

  const ajouter = async (e) => {
    if ((await onAjouter(e)) === true) setAjoutOuvert(false);
  };

  return (
    <div className="m-saisie">
      <button className="m-ajout" onClick={() => setAjoutOuvert(true)}>➕ Nouvel élève</button>
      <input
        className="m-recherche"
        type="search"
        placeholder="🔍 Rechercher (nom, matricule)"
        aria-label="Rechercher un élève"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />
      <p className="m-compteur">{visibles.length} élève{visibles.length > 1 ? "s" : ""}</p>

      {visibles.map((el) => (
        <button key={el.id} className="m-carte m-carte-bouton" onClick={() => setActions(el)}>
          <span className="m-nom">
            {el.prenom} {el.nom}
            <small className="m-sous-titre">{el.matricule || "sans matricule"} · {el.sexe === "F" ? "Fille" : "Garçon"}</small>
          </span>
          <span className="m-fleche" aria-hidden="true">⋯</span>
        </button>
      ))}
      {visibles.length === 0 && <p className="m-vide">Aucun élève trouvé.</p>}

      {actions && (
        <div className="m-voile" onClick={() => setActions(null)}>
          <div className="m-feuille" role="dialog" aria-label={`Actions pour ${actions.prenom} ${actions.nom}`} onClick={(e) => e.stopPropagation()}>
            <div className="m-poignee" aria-hidden="true" />
            <p className="m-titre-feuille">{actions.prenom} {actions.nom}</p>
            <button className="m-lien" onClick={() => { const el = actions; setActions(null); onModifier(el); }}>
              <span aria-hidden="true">✏️</span> Modifier la fiche
            </button>
            <button className="m-lien" onClick={() => { const el = actions; setActions(null); onCertificat(el); }}>
              <span aria-hidden="true">🎓</span> Certificat de scolarité
            </button>
            <button className="m-lien m-danger" onClick={() => { const el = actions; setActions(null); onSupprimer(el); }}>
              <span aria-hidden="true">🗑️</span> Supprimer
            </button>
          </div>
        </div>
      )}

      {ajoutOuvert && (
        <Formulaire titre="Nouvel élève" bouton="Ajouter" enCours={ajoutEnCours} onSubmit={ajouter} onFermer={() => setAjoutOuvert(false)}>
          <ChampsEleve valeurs={nouvelEleve} modifier={setNouvelEleve} />
          <label className="m-case">
            <input type="checkbox" checked={tousLesTrimestres} onChange={(e) => setTousLesTrimestres(e.target.checked)} />
            Inscrire dans les 3 trimestres
          </label>
        </Formulaire>
      )}

      {eleveEnEdition && (
        <Formulaire
          titre={`Modifier ${eleveEnEdition.prenom} ${eleveEnEdition.nom}`.trim()}
          bouton="Enregistrer"
          enCours={majEnCours}
          onSubmit={onEnregistrer}
          onFermer={() => setEleveEnEdition(null)}
        >
          <ChampsEleve valeurs={eleveEnEdition} modifier={setEleveEnEdition} />
        </Formulaire>
      )}
    </div>
  );
}
