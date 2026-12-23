import React, { useState } from "react";
import { fetchArchive, demarrerNouvelleAnnee } from "./api";
import { useConfig, useChangerConfig } from "./config.jsx";

const anneeSuivante = (annee) => annee.replace(/\d{4}/g, (a) => String(Number(a) + 1));

export function NouvelleAnnee({ token, onErreur, onTermine }) {
  const config = useConfig();
  const changerConfig = useChangerConfig();
  const [archive, setArchive] = useState(null); // { id, nom } une fois téléchargée
  const [nouvelle, setNouvelle] = useState(anneeSuivante(config.annee));
  const [conserver, setConserver] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [enCours, setEnCours] = useState(false);

  const telecharger = async () => {
    setEnCours(true);
    try {
      const { blob, id, nom } = await fetchArchive(token);
      const url = window.URL.createObjectURL(blob);
      const lien = document.createElement("a");
      lien.href = url;
      lien.download = nom;
      document.body.appendChild(lien);
      lien.click();
      lien.remove();
      window.URL.revokeObjectURL(url);
      setArchive({ id, nom });
    } catch (err) {
      onErreur(err);
    } finally {
      setEnCours(false);
    }
  };

  const demarrer = async (e) => {
    e.preventDefault();
    setEnCours(true);
    try {
      const data = await demarrerNouvelleAnnee(
        { nouvelle_annee: nouvelle, archive_id: archive.id, confirmation, conserver_eleves: conserver },
        token
      );
      changerConfig({ ...config, annee: data.annee });
      setArchive(null);
      setConfirmation("");
      setNouvelle(anneeSuivante(data.annee));
      alert(`${data.message}\n\nPensez à mettre à jour la classe et la titulaire dans les paramètres.`);
      onTermine?.();
    } catch (err) {
      if (err.status === 409) setArchive(null); // l'archive n'est plus à jour : il faut la refaire
      onErreur(err);
    } finally {
      setEnCours(false);
    }
  };

  const bloc = { display: "flex", flexDirection: "column", gap: "10px", marginTop: "14px" };

  return (
    <div className="card no-print" style={{ marginTop: "20px", borderTop: "4px solid #b91c1c" }}>
      <h2 style={{ marginTop: 0 }}>Passer à l'année suivante</h2>
      <p>
        Année en cours : <strong>{config.annee}</strong>. Cette opération est <strong>définitive</strong> : l'archive de
        l'année est donc obligatoire, et elle doit être téléchargée juste avant.
      </p>

      <div style={bloc}>
        <strong>Étape 1 — Archiver l'année</strong>
        <span>Fiches des trois trimestres, situation annuelle et paramètres, au format CSV réimportable (fichier ZIP).</span>
        <div>
          <button type="button" className="tab-btn active" disabled={enCours} onClick={telecharger}>
            📦 {archive ? "Télécharger de nouveau l'archive" : "Télécharger l'archive"}
          </button>{" "}
          {archive && <span role="status">✅ {archive.nom} téléchargée. Conservez-la en lieu sûr.</span>}
        </div>
      </div>

      <form onSubmit={demarrer} style={{ ...bloc, opacity: archive ? 1 : 0.5 }}>
        <strong>Étape 2 — Ouvrir la nouvelle année</strong>
        <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontWeight: 600 }}>
          Nouvelle année scolaire
          <input required disabled={!archive} value={nouvelle} maxLength={100} onChange={(e) => setNouvelle(e.target.value)} />
        </label>

        <label>
          <input type="radio" name="mode" disabled={!archive} checked={!conserver} onChange={() => setConserver(false)} />{" "}
          Supprimer tous les élèves (nouvelle classe)
        </label>
        <label>
          <input type="radio" name="mode" disabled={!archive} checked={conserver} onChange={() => setConserver(true)} />{" "}
          Garder les élèves et effacer seulement les notes (redoublants ou même effectif)
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontWeight: 600 }}>
          Pour confirmer, tapez l'année en cours : {config.annee}
          <input required disabled={!archive} value={confirmation} autoComplete="off" onChange={(e) => setConfirmation(e.target.value)} />
        </label>

        <div>
          <button
            type="submit"
            disabled={!archive || enCours || confirmation.trim() !== config.annee}
            style={{ backgroundColor: "#b91c1c", color: "white", borderRadius: "6px", padding: "10px 16px", border: "none", cursor: "pointer" }}
          >
            {enCours ? "⏳ En cours..." : "Ouvrir la nouvelle année"}
          </button>
        </div>
      </form>
      <small>Les comptes utilisateurs et les paramètres sont conservés.</small>
    </div>
  );
}
