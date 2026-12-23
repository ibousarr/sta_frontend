import React, { useEffect, useState } from "react";
import { updateConfig, resetConfig } from "./api";
import { useConfig, useChangerConfig } from "./config.jsx";
import { NouvelleAnnee } from "./NouvelleAnnee.jsx";

const CHAMPS = [
  ["annee", "Année scolaire", "2026 - 2027"],
  ["ecole", "École", "Saint Thomas d'Aquin"],
  ["classe", "Classe", "CM2 A"],
  ["lieu", "Lieu (commune)", "Kafountine"],
  ["academie", "Académie (I.A. de …)", "Ziguinchor"],
  ["ief", "Inspection (I.E.F. de …)", "Bignona 2"],
  ["titulaire", "Titulaire de la classe", "Mme BADIANE"],
  ["directeur", "Directeur (facultatif)", "M. Prénom NOM"],
];

export function Parametres({ token, onErreur, onNouvelleAnnee }) {
  const actuels = useConfig();
  const changerConfig = useChangerConfig();
  const [valeurs, setValeurs] = useState(actuels);
  const [message, setMessage] = useState("");
  const [enCours, setEnCours] = useState(false);

  useEffect(() => setValeurs(actuels), [actuels]);

  const modifie = CHAMPS.some(([cle]) => valeurs[cle] !== actuels[cle]);

  const appliquer = async (action, texte) => {
    setEnCours(true);
    setMessage("");
    try {
      const nouveau = await action();
      changerConfig(nouveau);
      setValeurs(nouveau);
      setMessage(texte);
    } catch (err) {
      onErreur(err);
    } finally {
      setEnCours(false);
    }
  };

  const enregistrer = (e) => {
    e.preventDefault();
    appliquer(() => updateConfig(valeurs, token), "✅ Paramètres enregistrés et appliqués à toute l'application.");
  };

  const reinitialiser = () => {
    if (!window.confirm("Revenir aux valeurs par défaut du serveur ? Vos modifications seront perdues.")) return;
    appliquer(() => resetConfig(token), "Valeurs par défaut du serveur rétablies.");
  };

  return (
    <>
    <form onSubmit={enregistrer} className="card no-print">
      <h2 style={{ marginTop: 0 }}>Paramètres de l'établissement</h2>
      <p>
        Ces informations apparaissent sur la page d'accueil, les bulletins, les listes, les diplômes (PDF) et la situation
        annuelle. Un changement s'applique tout de suite pour tout le monde.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "14px" }}>
        {CHAMPS.map(([cle, libelle, exemple]) => (
          <label key={cle} style={{ display: "flex", flexDirection: "column", gap: "4px", fontWeight: 600 }}>
            {libelle}
            <input
              value={valeurs[cle] ?? ""}
              placeholder={exemple}
              maxLength={100}
              required={cle !== "directeur"}
              onChange={(e) => setValeurs({ ...valeurs, [cle]: e.target.value })}
              style={{ fontWeight: "normal" }}
            />
          </label>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", marginTop: "18px" }}>
        <button type="submit" className="tab-btn active" disabled={enCours || !modifie}>
          {enCours ? "⏳ Enregistrement..." : "💾 Enregistrer"}
        </button>
        <button type="button" className="tab-btn" disabled={enCours || !modifie} onClick={() => setValeurs(actuels)}>
          Annuler les changements
        </button>
        <button type="button" className="tab-btn" disabled={enCours} onClick={reinitialiser}>
          Valeurs par défaut du serveur
        </button>
        {message && <span role="status">{message}</span>}
      </div>
    </form>
    <NouvelleAnnee token={token} onErreur={onErreur} onTermine={onNouvelleAnnee} />
    </>
  );
}
