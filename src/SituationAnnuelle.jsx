import React, { useState, useEffect } from "react";
import { fetchSituationAnnuelle } from "./api";
import { useConfig } from "./config.jsx";

const note = (v) => (v === null ? "—" : v.toFixed(2).replace(".", ","));

export function SituationAnnuelle({ token, onErreur }) {
  const { annee, classe, titulaire, directeur } = useConfig();
  const [lignes, setLignes] = useState(null);

  useEffect(() => {
    fetchSituationAnnuelle(token).then(setLignes).catch(onErreur);
  }, []);

  if (!lignes) return <p>Chargement...</p>;

  const compter = (decision) => lignes.filter((l) => l.decision === decision).length;

  return (
    <div>
      <div className="card no-print" style={{ marginBottom: "16px" }}>
        <button className="tab-btn active" onClick={() => window.print()}>🖨️ Imprimer la situation</button>
      </div>
      <h2 style={{ textAlign: "center" }}>Situation de fin d'année {annee} — {classe}</h2>
      <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Matricule</th><th>Prénom</th><th>Nom</th>
            <th>Moy. 1er trim.</th><th>Moy. 2e trim.</th><th>Moy. 3e trim.</th>
            <th>Moy. annuelle</th><th>Rang annuel</th><th>Décision du conseil</th>
          </tr>
        </thead>
        <tbody>
          {lignes.map((l, i) => (
            <tr key={i}>
              <td>{l.matricule || "—"}</td>
              <td style={{ textAlign: "left" }}>{l.prenom}</td>
              <td style={{ textAlign: "left" }}>{l.nom}</td>
              {l.moyennes.map((m, t) => <td key={t}>{note(m)}</td>)}
              <td><strong>{note(l.moyenne_annuelle)}</strong></td>
              <td>{l.rang ? <>{l.rang}<sup>{l.rang === 1 ? "er" : "e"}</sup></> : "—"}</td>
              <td><strong>{l.decision}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <p>
        Passent : <strong>{compter("Passe")}</strong> | Redoublent : <strong>{compter("Redouble")}</strong> |
        {" "}À examiner : <strong>{compter("À examiner")}</strong>
      </p>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "16px", padding: "20px 16px" }}>
        <div>La Titulaire<br /><strong>{titulaire}</strong></div>
        <div>Le Directeur<br /><strong>{directeur}</strong></div>
      </div>
    </div>
  );
}
