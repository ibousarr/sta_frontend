import React from "react";
import { IoIosStar } from "react-icons/io";
import { useConfig } from "./config.jsx";
import "./accueil.css";

export function Accueil({ identifiant, setIdentifiant, motDePasse, setMotDePasse, onConnexion }) {
  const { annee, academie, ief, ecole, classe, lieu } = useConfig();

  return (
    <main className="accueil">
      <div className="accueil-drapeau" aria-hidden="true">
        <span style={{ background: "#00853F" }} />
        <span style={{ background: "#FDEF42" }}><IoIosStar color="#00853F" size={22} /></span>
        <span style={{ background: "#E31B23" }} />
      </div>

      <section className="accueil-hero">
        <p className="accueil-admin">Académie de {academie} · IEF de {ief}</p>
        <h1>École {ecole}</h1>
        <p className="accueil-lieu">{lieu} · Année scolaire {annee}</p>
        <p className="accueil-texte">
          Gestion des notes, bulletins, résultats et diplômes de la classe de {classe}.
        </p>
      </section>

      <section className="accueil-carte">
        <h2>Espace réservé</h2>
        <p>Connectez-vous avec votre compte pour accéder aux résultats de la classe.</p>
        <form onSubmit={onConnexion}>
          <label>
            Identifiant
            <input
              type="text" autoComplete="username" required
              value={identifiant} onChange={(e) => setIdentifiant(e.target.value)}
            />
          </label>
          <label>
            Mot de passe
            <input
              type="password" autoComplete="current-password" required
              value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)}
            />
          </label>
          <button type="submit" className="tab-btn active">🔐 Connexion</button>
        </form>
        <small>
          Les données des élèves ne sont visibles qu'après connexion. Pas de compte ? Adressez-vous à la direction de l'école.
        </small>
      </section>
    </main>
  );
}
