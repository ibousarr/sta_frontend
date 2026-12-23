import React, { useMemo, useState } from "react";
import { repartir } from "./repartition";
import { useConfig } from "./config.jsx";

export function Groupes({ eleves }) {
  const { annee, classe } = useConfig();
  const [mode, setMode] = useState("alphabetique");
  const [tache, setTache] = useState("");
  const groupes = useMemo(() => repartir(eleves, mode), [eleves, mode]);

  if (eleves.length === 0) return <p>Aucun élève à répartir pour ce trimestre.</p>;

  return (
    <div>
      <div className="card no-print" style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", marginBottom: "16px" }}>
        <label>
          <strong>Répartition : </strong>
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="alphabetique">Par ordre alphabétique</option>
            <option value="niveau">Équilibrée par niveau</option>
          </select>
        </label>
        <input
          placeholder="Tâche (ex. nettoyage de la classe)"
          aria-label="Tâche"
          value={tache}
          onChange={(e) => setTache(e.target.value)}
          style={{ flex: "1 1 220px"}}
          className="border rounded-lg p-2"
        />
        <button className="tab-btn active" onClick={() => window.print()}>🖨️ Imprimer</button>
      </div>

      <h2 style={{ textAlign: "center" }}>
        Groupes de travail — {classe} — {annee}
        {tache && <div style={{ fontSize: "1.5rem", fontWeight: "normal" }}>{tache}</div>}
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "12px" }}>
        {groupes.map((g) => {
          const filles = g.membres.filter((m) => m.sexe === "F").length;
          return (
            <div key={g.jour} className="card groupe-card">
              <h3 style={{ margin: "0 0 2px", color: "#000" }}>{g.jour}</h3>
              <small>
                {g.membres.length} élèves — {g.membres.length - filles} G / {filles} F
              </small>
              <ol className="list-decimal pl-15 space-y-1 text-gray-800">
                {g.membres.map((m) => (
                  <li key={m.id}>{m.prenom} {m.nom.toUpperCase()}</li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </div>
  );
}
