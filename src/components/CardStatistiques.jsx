export function CardStatistiques({ eleves }) {
  if (!eleves || eleves.length === 0) return null;

  const garcons = eleves.filter((e) => e.sexe === "M");
  const filles = eleves.filter((e) => e.sexe === "F");

  // A composé : au moins une note au-dessus de 0
  const composes = eleves.filter((e) => e.total_general > 0);
  const gComposes = composes.filter((e) => e.sexe === "M");
  const fComposes = composes.filter((e) => e.sexe === "F");

  // Moyenne >= 5/10 (soit total_general >= 160/320)
  const gMoy = garcons.filter((e) => e.total_general >= 160).length;
  const fMoy = filles.filter((e) => e.total_general >= 160).length;
  const tMoy = gMoy + fMoy;

  const pct = (part, total) => (total ? ((part / total) * 100).toFixed(2).replace(".", ",") + " %" : "0,00 %");

  const moyennes = composes.map((e) => Number(e.moyenne_10));
  const note = (valeur) => (moyennes.length ? valeur.toFixed(2).replace(".", ",") : "—");
  const moyenneClasse = note(moyennes.reduce((acc, m) => acc + m, 0) / moyennes.length);
  const plusForte = note(Math.max(...moyennes));
  const plusFaible = note(Math.min(...moyennes));

  return (
    <div style={{ marginTop: "20px", maxWidth: "450px" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", border: "3px solid #000", fontSize: "0.9rem" }}>
        <thead>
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
}