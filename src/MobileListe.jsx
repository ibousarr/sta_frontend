import React from "react";

const nombre = (v) => String(v ?? 0).replace(".", ",");
const MEDAILLES = ["🥇", "🥈", "🥉"];

/** Liste des résultats sous forme de cartes (téléphone). */
export function MobileListe({ eleves, classement = false }) {
  if (eleves.length === 0) return <p className="m-vide">Aucun élève pour ce trimestre.</p>;

  return (
    <div className="m-liste">
      {eleves.map((el, i) => (
        <article key={el.id} className="m-carte">
          <div className="m-rang" aria-label={`Rang ${el.rang}`}>
            {classement && i < 3 && el.total_general > 0 ? MEDAILLES[i] : <>{el.rang}<sup>e</sup></>}
          </div>
          <div className="m-detail">
            <strong className="m-nom">{el.prenom} {el.nom}</strong>
            <div className="m-pastilles">
              <span>LC {nombre(el.total_lc)}</span>
              <span>Maths {nombre(el.total_maths)}</span>
              <span>DDM {nombre(el.total_ddm)}</span>
              <span>EDD {nombre(el.total_edd)}</span>
              <span>EPSA {nombre(el.total_epsa)}</span>
            </div>
          </div>
          <div className="m-score">
            <strong>{nombre(el.moyenne_10)}</strong>/10
            <small>{nombre(el.total_general)}/320</small>
          </div>
        </article>
      ))}
    </div>
  );
}
