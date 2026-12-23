import React from 'react'

export default function AjouterEleve() {

  return (
    <div>
      <form onSubmit={handleAjouter} style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
        {/*<input
          type="text"
          placeholder="Prénom et Nom de l'élève..."
          value={nouveauNom}
          onChange={(e) => setNouveauNom(e.target.value)}
          style={{ padding: "8px", flex: 1, borderRadius: "4px", border: "1px solid #94a3b8" }}
        />
        <input
          type="text"
          placeholder="Matricule de l'élève..."
          value={nouveauMatricule}
          onChange={(e) => setNouveauMatricule(e.target.value)}
          style={{ padding: "8px", flex: 1/2, borderRadius: "4px", border: "1px solid #94a3b8" }}
        />
        <select
          value={nouveauSexe}
          onChange={(e) => setNouveauSexe(e.target.value)}
          style={{ padding: "8px", borderRadius: "4px" }}
        >
          <option value="M">Garçon (M)</option>
          <option value="F">Fille (F)</option>
        </select>
        <button type="submit" className="tab-btn active">+ Ajouter l'élève</button>
      </form>*/}

      {peutEditer && (
      <form
        onSubmit={ajouterEleve}
        className="card no-print"
        style={{
          marginBottom: "16px",
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          alignItems: "center",
        }}
      >
        <strong>➕ Nouvel élève ({trimestre}) :</strong>
        <label style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "0.9rem" }}>
          <input
            type="checkbox"
            checked={tousLesTrimestres}
            onChange={(e) => setTousLesTrimestres(e.target.checked)}
          />
          Inscrire dans les 3 trimestres
        </label>

        <input
          type="text"
          placeholder="Matricule (optionnel)"
          value={nouvelEleve.matricule}
          onChange={(e) => setNouvelEleve({ ...nouvelEleve, matricule: e.target.value })}
        />
        <input
          type="text"
          placeholder="Prénom *"
          value={nouvelEleve.prenom}
          onChange={(e) => setNouvelEleve({ ...nouvelEleve, prenom: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Nom *"
          value={nouvelEleve.nom}
          onChange={(e) => setNouvelEleve({ ...nouvelEleve, nom: e.target.value })}
          required
        />
        <select
          value={nouvelEleve.sexe}
          onChange={(e) => setNouvelEleve({ ...nouvelEleve, sexe: e.target.value })}
        >
          <option value="M">Garçon (M)</option>
          <option value="F">Fille (F)</option>
        </select>
        <input
          type="date"
          value={nouvelEleve.datnais}
          onChange={(e) => setNouvelEleve({ ...nouvelEleve, datnais: e.target.value })}
          title="Date de naissance"
        />
        <input
          type="text"
          placeholder="Lieu de naissance"
          value={nouvelEleve.lieunais}
          onChange={(e) => setNouvelEleve({ ...nouvelEleve, lieunais: e.target.value })}
        />
        <button type="submit" className="tab-btn active" disabled={ajoutEnCours}>
          {ajoutEnCours ? "⏳ Ajout..." : "Enregistrer l'élève"}
        </button>
      </form>
      )}
    </div>
  )
}


