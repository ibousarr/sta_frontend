import React, { useState } from "react";

const PRINCIPAUX = [
  ["saisie", "📝", "Notes"],
  ["merite", "🏆", "Mérite"],
  ["affiche", "📋", "Liste"],
  ["bulletin", "📄", "Bulletin"],
];

/** Barre de navigation en bas de l'écran (téléphone). */
export function MobileNav({ onglet, setOnglet, estSuperadmin, onImporter, onModele, importEnCours }) {
  const [menuOuvert, setMenuOuvert] = useState(false);

  const autres = [
    ["gestionEleves", "👥", "Gestion des élèves"],
    ["diplomes", "🎓", "Diplômes"],
    ["annuel", "📊", "Fin d'année"],
    ["presentation", "📽️", "Présentation"],
    ["groupes", "🧹", "Groupes de travail"],
    ...(estSuperadmin ? [["utilisateurs", "🔑", "Utilisateurs"], ["parametres", "⚙️", "Paramètres"]] : []),
  ];
  const dansMenu = autres.some(([cle]) => cle === onglet);

  const aller = (cle) => {
    setOnglet(cle);
    setMenuOuvert(false);
  };

  return (
    <>
      {menuOuvert && (
        <div className="m-voile no-print" onClick={() => setMenuOuvert(false)}>
          <div className="m-feuille" role="dialog" aria-label="Autres écrans" onClick={(e) => e.stopPropagation()}>
            <div className="m-poignee" aria-hidden="true" />
            {autres.map(([cle, icone, libelle]) => (
              <button key={cle} className={`m-lien ${onglet === cle ? "actif" : ""}`} onClick={() => aller(cle)}>
                <span aria-hidden="true">{icone}</span> {libelle}
              </button>
            ))}
            {estSuperadmin && (
              <>
                <hr />
                <button
                  className="m-lien"
                  disabled={importEnCours}
                  onClick={() => {
                    setMenuOuvert(false);
                    onImporter();
                  }}
                >
                  <span aria-hidden="true">📂</span> {importEnCours ? "Importation..." : "Importer un fichier CSV"}
                </button>
                <button className="m-lien" onClick={() => { setMenuOuvert(false); onModele(); }}>
                  <span aria-hidden="true">⬇️</span> Télécharger le modèle CSV
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <nav className="m-barre no-print" aria-label="Navigation principale">
        {PRINCIPAUX.map(([cle, icone, libelle]) => (
          <button
            key={cle}
            className={onglet === cle ? "actif" : ""}
            aria-current={onglet === cle ? "page" : undefined}
            onClick={() => aller(cle)}
          >
            <span aria-hidden="true">{icone}</span>
            {libelle}
          </button>
        ))}
        <button className={dansMenu || menuOuvert ? "actif" : ""} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(!menuOuvert)}>
          <span aria-hidden="true">☰</span>
          Plus
        </button>
      </nav>
    </>
  );
}
