import React, { useState, useEffect, useRef } from "react";
import {
  fetchEleves
} from "@/api";

export function CardStatistiques() {

  // const [eleves, setEleves] = useState([]);
  // const [elevesCharges, setElevesCharges] = useState(false); // évite d'annoncer « aucune note » pendant le chargement
  const [trimestre, setTrimestre] = useState("");
  const [auth, setAuth] = useState(() => {
    const sauvegarde = localStorage.getItem("session_ecole");
    return sauvegarde ? JSON.parse(sauvegarde) : null;
  });
  // const charger = async () => {
    
  //   try {
  //     const data = await fetchEleves(trimestre, auth?.access_token);
  //     setEleves(data.ordre_alphabetique);
  //     setElevesCharges(true);
  //   } catch (err) {
  //       alert(`Chargement impossible : ${err.message}`);
  //   }
  // };
  const TRIMESTRES = ['1er Trimestre', '2e Trimestre', '3e Trimestre'];

  const [elevesParTrimestre, setElevesParTrimestre] = useState({});
  const [elevesCharges, setElevesCharges] = useState(false);

  const charger = async () => {
    try {
      const reponses = await Promise.all(
        TRIMESTRES.map(async (t) => [
          t,
          (await fetchEleves(t, auth?.access_token)).ordre_alphabetique,
        ])
      );

      setElevesParTrimestre(Object.fromEntries(reponses));
      setElevesCharges(true);
    } catch (err) {
      alert(`Chargement impossible : ${err.message}`);
    }
  };


  // Aucune donnée n'est demandée tant que le visiteur n'est pas connecté
  useEffect(() => {
    if (auth) charger();
  }, [trimestre, auth?.access_token]);

  // const eleves = fetchEleves(trimestre="1er Trimestre")
  // {console.log(eleves)}
  // if (!eleves || eleves.length === 0) return null;

  // const garcons = eleves.filter((e) => e.sexe === "M");
  // const filles = eleves.filter((e) => e.sexe === "F");

  // // A composé : au moins une note au-dessus de 0
  // const composes = eleves.filter((e) => e.total_general > 0);
  // const gComposes = composes.filter((e) => e.sexe === "M");
  // const fComposes = composes.filter((e) => e.sexe === "F");

  // // Moyenne >= 5/10 (soit total_general >= 160/320)
  // const gMoy = garcons.filter((e) => e.total_general >= 160).length;
  // const fMoy = filles.filter((e) => e.total_general >= 160).length;
  // const tMoy = gMoy + fMoy;

  // const pct = (part, total) => (total ? ((part / total) * 100).toFixed(2).replace(".", ",") + " %" : "0,00 %");

  // const moyennes = composes.map((e) => Number(e.moyenne_10));
  // const note = (valeur) => (moyennes.length ? valeur.toFixed(2).replace(".", ",") : "—");
  // const moyenneClasse = note(moyennes.reduce((acc, m) => acc + m, 0) / moyennes.length);
  // const plusForte = note(Math.max(...moyennes));
  // const plusFaible = note(Math.min(...moyennes));

  // return (    
  //   <div style={{ marginTop: "20px", maxWidth: "450px" }}>
  //     <table style={{ width: "100%", borderCollapse: "collapse", border: "3px solid #000", fontSize: "0.9rem" }}>
  //       <thead>
  //         <tr style={{ backgroundColor: "#f3f4f6" }}>
  //           <th style={{ border: "1px solid #000", padding: "6px", textAlign: "left" }}>STATISTIQUES</th>
  //           <th style={{ border: "1px solid #000", padding: "6px", textAlign: "center" }}>G</th>
  //           <th style={{ border: "1px solid #000", padding: "6px", textAlign: "center" }}>F</th>
  //           <th style={{ border: "1px solid #000", padding: "6px", textAlign: "center" }}>T</th>
  //         </tr>
  //       </thead>
  //       <tbody>
  //         <tr>
  //           <td style={{ border: "1px solid #000", padding: "5px" }}>Effectif</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{garcons.length}</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{filles.length}</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{eleves.length}</strong></td>
  //         </tr>
  //         <tr>
  //           <td style={{ border: "1px solid #000", padding: "5px" }}>Ont composé</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{gComposes.length}</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{fComposes.length}</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{composes.length}</strong></td>
  //         </tr>
  //         <tr>
  //           <td style={{ border: "1px solid #000", padding: "5px" }}>Ont la moyenne</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{gMoy}</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{fMoy}</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{tMoy}</strong></td>
  //         </tr>
  //         <tr>
  //           <td style={{ border: "1px solid #000", padding: "5px" }}>Pourcentage</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{pct(gMoy, gComposes.length)}</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{pct(fMoy, fComposes.length)}</td>
  //           <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{pct(tMoy, composes.length)}</strong></td>
  //         </tr>
  //         <tr>
  //           <td style={{ border: "1px solid #000", padding: "5px" }}>Moyenne de classe</td>
  //           <td colSpan="3" style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{moyenneClasse}</strong></td>
  //         </tr>
  //         <tr>
  //           <td style={{ border: "1px solid #000", padding: "5px" }}>Plus forte moyenne</td>
  //           <td colSpan="3" style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{plusForte}</strong></td>
  //         </tr>
  //         <tr>
  //           <td style={{ border: "1px solid #000", padding: "5px" }}>Plus faible moyenne</td>
  //           <td colSpan="3" style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{plusFaible}</strong></td>
  //         </tr>
  //       </tbody>
  //     </table>
  //   </div>
  // );
  return (
  <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", marginTop: "20px" }}>
    {TRIMESTRES.map((trimestre) => {
      const eleves = elevesParTrimestre[trimestre] || [];

      // --- Vos calculs de statistiques pour ce trimestre ---
      const garcons = eleves.filter((e) => e.sexe === "M" || e.sexe === "G");
      const filles = eleves.filter((e) => e.sexe === "F");

      const gComposes = garcons.filter((e) => e.moyenne != null && e.moyenne > 0);
      const fComposes = filles.filter((e) => e.moyenne != null && e.moyenne > 0);
      const composes = [...gComposes, ...fComposes];

      const gMoy = gComposes.filter((e) => e.moyenne >= 10).length;
      const fMoy = fComposes.filter((e) => e.moyenne >= 10).length;
      const tMoy = gMoy + fMoy;

      const pct = (nb, total) => (total > 0 ? `${((nb / total) * 100).toFixed(2)}%` : "0%");

      const moyennes = composes.map((e) => Number(e.moyenne));
      const moyenneClasse = moyennes.length > 0
        ? (moyennes.reduce((a, b) => a + b, 0) / moyennes.length).toFixed(2)
        : "-";
      const plusForte = moyennes.length > 0 ? Math.max(...moyennes).toFixed(2) : "-";
      const plusFaible = moyennes.length > 0 ? Math.min(...moyennes).toFixed(2) : "-";
      // -----------------------------------------------------

      return (
        <div key={trimestre} style={{ flex: "1 1 320px", maxWidth: "450px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", border: "3px solid #000", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ backgroundColor: "#e5e7eb" }}>
                <th colSpan="4" style={{ border: "1px solid #000", padding: "6px", textAlign: "center", textTransform: "uppercase" }}>
                  {trimestre}
                </th>
              </tr>
              <tr style={{ backgroundColor: "#f3f4f6" }}>
                <th style={{ border: "1px solid #000", padding: "6px", textAlign: "left" }}>STATISTIQUES</th>
                <th style={{ border: "1px solid #000", padding: "6px", textAlign: "center" }}>G</th>
                <th style={{ border: "1px solid #000", padding: "6px", textAlign: "center" }}>F</th>
                <th style={{ border: "1px solid #000", padding: "6px", textAlign: "center" }}>T</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ border: "1px solid #000", padding: "5px" }}>Effectif</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{garcons.length}</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{filles.length}</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{eleves.length}</strong></td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000", padding: "5px" }}>Ont composé</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{gComposes.length}</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{fComposes.length}</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{composes.length}</strong></td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000", padding: "5px" }}>Ont la moyenne</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{gMoy}</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{fMoy}</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{tMoy}</strong></td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000", padding: "5px" }}>Pourcentage</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{pct(gMoy, gComposes.length)}</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}>{pct(fMoy, fComposes.length)}</td>
                <td style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{pct(tMoy, composes.length)}</strong></td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000", padding: "5px" }}>Moyenne de classe</td>
                <td colSpan="3" style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{moyenneClasse}</strong></td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000", padding: "5px" }}>Plus forte moyenne</td>
                <td colSpan="3" style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{plusForte}</strong></td>
              </tr>
              <tr>
                <td style={{ border: "1px solid #000", padding: "5px" }}>Plus faible moyenne</td>
                <td colSpan="3" style={{ border: "1px solid #000", padding: "5px", textAlign: "center" }}><strong>{plusFaible}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      );
    })}
  </div>
);

}