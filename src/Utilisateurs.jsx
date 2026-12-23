import React, { useState, useEffect } from "react";
import { fetchUtilisateurs, createUtilisateur, updateUtilisateur } from "./api";

const ROLES = ["superadmin", "directeur", "titulaire", "visiteur"];
const VIDE = { username: "", nom_complet: "", mot_de_passe: "", role: "visiteur" };

export function Utilisateurs({ token, moi, onErreur }) {
  const [liste, setListe] = useState([]);
  const [nouveau, setNouveau] = useState(VIDE);
  const [edition, setEdition] = useState(null);

  const charger = () => fetchUtilisateurs(token).then(setListe).catch(onErreur);

  useEffect(() => {
    charger();
  }, []);

  const ajouter = async (e) => {
    e.preventDefault();
    try {
      await createUtilisateur(nouveau, token);
      setNouveau(VIDE);
      await charger();
    } catch (err) {
      onErreur(err);
    }
  };

  const enregistrer = async (e) => {
    e.preventDefault();
    const { id, username, mot_de_passe, ...champs } = edition;
    if (mot_de_passe) champs.mot_de_passe = mot_de_passe;
    try {
      await updateUtilisateur(id, champs, token);
      setEdition(null);
      if (username === moi && mot_de_passe) {
        onErreur({ status: 401 }); // son propre mot de passe : il faut se reconnecter
        return;
      }
      await charger();
    } catch (err) {
      onErreur(err);
    }
  };

  const champs = (valeurs, modifier, soi = false) => (
    <>
      <input placeholder="Nom complet" aria-label="Nom complet" required value={valeurs.nom_complet}
        onChange={(e) => modifier({ ...valeurs, nom_complet: e.target.value })} />
      <input type="password" autoComplete="new-password" minLength={8} aria-label="Mot de passe"
        placeholder={valeurs.id ? "Nouveau mot de passe (facultatif)" : "Mot de passe (8 min.)"}
        required={!valeurs.id} value={valeurs.mot_de_passe}
        onChange={(e) => modifier({ ...valeurs, mot_de_passe: e.target.value })} />
      <select aria-label="Rôle" value={valeurs.role} disabled={soi}
        onChange={(e) => modifier({ ...valeurs, role: e.target.value })}>
        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
    </>
  );

  const ligne = { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "16px" };

  return (
    <div className="no-print">
      {edition ? (
        <form onSubmit={enregistrer} className="card" style={ligne}>
          <strong>Modifier {edition.username} :</strong>
          {champs(edition, setEdition, edition.username === moi)}
          <label>
            <input type="checkbox" checked={edition.actif} disabled={edition.username === moi}
              onChange={(e) => setEdition({ ...edition, actif: e.target.checked })} />
            {" "}Compte actif
          </label>
          <button type="submit" className="tab-btn active">Enregistrer</button>
          <button type="button" className="tab-btn" onClick={() => setEdition(null)}>Annuler</button>
        </form>
      ) : (
        <form onSubmit={ajouter} className="card" style={ligne}>
          <strong>Nouvel utilisateur :</strong>
          <input placeholder="Identifiant" aria-label="Identifiant" autoComplete="off" required value={nouveau.username}
            onChange={(e) => setNouveau({ ...nouveau, username: e.target.value })} />
          {champs(nouveau, setNouveau)}
          <button type="submit" className="tab-btn active">Ajouter</button>
        </form>
      )}

      <div className="table-scroll">
      <table>
        <thead>
          <tr><th>Identifiant</th><th>Nom complet</th><th>Rôle</th><th>État</th><th>Action</th></tr>
        </thead>
        <tbody>
          {liste.map((u) => (
            <tr key={u.id}>
              <td>{u.username}</td>
              <td>{u.nom_complet}</td>
              <td>{u.role}</td>
              <td>{u.actif ? "Actif" : "Désactivé"}</td>
              <td>
                <button type="button" onClick={() => setEdition({
                  id: u.id, username: u.username, nom_complet: u.nom_complet,
                  role: u.role, actif: Boolean(u.actif), mot_de_passe: "",
                })}>
                  Modifier
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
