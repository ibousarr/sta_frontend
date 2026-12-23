import React, { useEffect, useMemo, useRef, useState } from "react";
import { calculerStatistiques, nombre, pct } from "./statistiques.js";
import { useConfig } from "./config.jsx";
import "./statistique-card.css";

function Jauge({ valeur }) {
  const rayon = 42;
  const longueur = 2 * Math.PI * rayon;
  const rempli = ((valeur ?? 0) / 100) * longueur;
  return (
    <svg viewBox="0 0 100 100" className="sc-jauge" role="img" aria-label={`Taux de réussite : ${pct(valeur)}`}>
      <circle cx="50" cy="50" r={rayon} fill="none" stroke="#e2e8f0" strokeWidth="11" />
      <circle
        cx="50" cy="50" r={rayon} fill="none" stroke="#00853F" strokeWidth="11" strokeLinecap="round"
        strokeDasharray={`${rempli} ${longueur}`} transform="rotate(-90 50 50)"
      />
      <text x="50" y="50" textAnchor="middle" dominantBaseline="central" className="sc-jauge-texte">{pct(valeur)}</text>
    </svg>
  );
}

function BarreSexe({ libelle, couleur, stats }) {
  return (
    <div className="sc-sexe">
      <div className="sc-sexe-ligne">
        <span>{libelle}</span>
        <strong>{pct(stats.taux)}</strong>
      </div>
      <div className="sc-piste"><div style={{ width: `${stats.taux ?? 0}%`, background: couleur }} /></div>
      <small>{stats.reussis} sur {stats.composes} ont la moyenne · effectif {stats.effectif}</small>
    </div>
  );
}

/**
 * Carte de statistiques d'une classe, au format 16:9, pour une présentation.
 * eleves : liste renvoyée par /api/eleves ; trimestre : libellé affiché dans le titre.
 * afficherNoms : montre le podium nominatif (désactivé par défaut).
 */
export default function StatistiqueCard({ eleves, trimestre, afficherNoms = false }) {
  const config = useConfig() ?? {};
  const stats = useMemo(() => calculerStatistiques(eleves), [eleves]);
  const zone = useRef(null);
  const [pleinEcran, setPleinEcran] = useState(false);
  const plein = typeof document !== "undefined" && (document.fullscreenEnabled || document.webkitFullscreenEnabled);

  useEffect(() => {
    const maj = () => setPleinEcran((document.fullscreenElement ?? document.webkitFullscreenElement) === zone.current);
    document.addEventListener("fullscreenchange", maj);
    document.addEventListener("webkitfullscreenchange", maj);
    return () => {
      document.removeEventListener("fullscreenchange", maj);
      document.removeEventListener("webkitfullscreenchange", maj);
    };
  }, []);

  const basculer = () => {
    if (pleinEcran) (document.exitFullscreen ?? document.webkitExitFullscreen)?.call(document);
    else (zone.current.requestFullscreen ?? zone.current.webkitRequestFullscreen)?.call(zone.current);
  };

  const sousTitre = [config.ecole, config.classe, config.annee].filter(Boolean).join(" · ");
  const maxTranche = Math.max(1, ...stats.tranches.map((t) => t.effectif));

  return (
    <section className="sc-zone" ref={zone} aria-label={`Statistiques ${trimestre ?? ""}`}>
      <div className="sc-defilement">
        <div className="sc-cadre">
          <div className="sc-drapeau" aria-hidden="true"><i /><i /><i /></div>

          <header className="sc-entete">
            <div>
              <h2>Statistiques — {trimestre}</h2>
              {sousTitre && <p>{sousTitre}</p>}
            </div>
            <div className="sc-effectif">
              <strong>{stats.composes}</strong>
              <span>élève{stats.composes > 1 ? "s" : ""} ayant composé{stats.composes < stats.effectif ? ` sur ${stats.effectif}` : ""}</span>
            </div>
          </header>

          {stats.composes === 0 ? (
            <p className="sc-vide">Aucune note saisie pour ce trimestre.</p>
          ) : (
            <div className="sc-corps">
              <div className="sc-kpi sc-kpi-jauge">
                <Jauge valeur={stats.taux} />
                <span>Taux de réussite<small>{stats.reussis} élèves ≥ 5/10</small></span>
              </div>
              <div className="sc-kpi"><strong>{nombre(stats.moyenneClasse)}</strong><span>Moyenne de la classe /10</span></div>
              <div className="sc-kpi sc-haut"><strong>{nombre(stats.plusForte)}</strong><span>Plus forte moyenne</span></div>
              <div className="sc-kpi sc-bas"><strong>{nombre(stats.plusFaible)}</strong><span>Plus faible moyenne</span></div>

              <div className="sc-panneau sc-p-sexe">
                <h3>Réussite par sexe</h3>
                <BarreSexe libelle="Garçons" couleur="#2563EB" stats={stats.garcons} />
                <BarreSexe libelle="Filles" couleur="#DB2777" stats={stats.filles} />
                {afficherNoms && stats.podium.length > 0 && (
                  <ol className="sc-podium" aria-label="Podium">
                    {stats.podium.map((e, i) => (
                      <li key={e.id}>{["🥇", "🥈", "🥉"][i]} {e.prenom} {e.nom} <b>{nombre(Number(e.moyenne_10))}</b></li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="sc-panneau sc-p-tranches">
                <h3>Répartition des moyennes</h3>
                <div className="sc-histogramme">
                  {stats.tranches.map((t) => (
                    <div key={t.cle} className="sc-colonne" title={`${t.mention} : ${t.effectif}`}>
                      <b>{t.effectif}</b>
                      <div className="sc-colonne-zone">
                        <div style={{ height: `${(t.effectif / maxTranche) * 100}%`, background: t.couleur }} />
                      </div>
                      <span>{t.libelle}</span>
                      <small>{t.mention}</small>
                    </div>
                  ))}
                </div>
              </div>

              <div className="sc-panneau sc-p-matieres">
                <h3>Moyenne par matière</h3>
                {stats.matieres.map((m) => (
                  <div key={m.cle} className="sc-matiere">
                    <span>{m.libelle}{m.fort && <em className="sc-fort"> ▲ point fort</em>}{m.faible && <em className="sc-faible"> ▼ à renforcer</em>}</span>
                    <div className="sc-piste"><div style={{ width: `${m.taux ?? 0}%`, background: m.fort ? "#00693E" : m.faible ? "#E31B23" : "#64748B" }} /></div>
                    <strong>{pct(m.taux)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          <footer className="sc-pied">Réussite : moyenne ≥ 5/10 (160/320) · calculée sur les élèves ayant composé</footer>

          {plein && (
            <button type="button" className="sc-plein no-print" onClick={basculer}>
              {pleinEcran ? "✕ Quitter le plein écran" : "⛶ Plein écran"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export { StatistiqueCard };
