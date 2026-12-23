import { useEffect, useState } from "react";
import { fetchEleves, createEleve, updateEleve, deleteEleve } from "./api";
import { FaBeer } from "react-icons/fa";
import { HiArrowNarrowRight } from "react-icons/hi";


export default function Examen() {
  const [eleves, setEleves] = useState([]);
  const [onglet, setOnglet] = useState("saisie"); // saisie | bulletin | affiche
  const [eleveSelectionne, setEleveSelectionne] = useState(null);
  const [nouveauMatricule, setNouveauMatricule] = useState("");
  const [nouveauNom, setNouveauNom] = useState("");
  const [nouveauSexe, setNouveauSexe] = useState("M");
  const [ecole, setEcole] = useState("Saint Thomas d'Aquin");
  const [trimestre, setTrimestre] = useState("Examen Blanc N°1");


  const charger = async () => {
    const data = await fetchEleves();
    setEleves(data);
    if (data.length > 0 && !eleveSelectionne) {
      setEleveSelectionne(data[0]);
    } else if (eleveSelectionne) {
      const updated = data.find((e) => e.id === eleveSelectionne.id);
      if (updated) setEleveSelectionne(updated);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  const handleAjouter = async (e) => {
    e.preventDefault();
    if (!nouveauMatricule.trim()) return;
    if (!nouveauNom.trim()) return;
    const response = await createEleve({ nom_complet: nouveauNom, sexe: nouveauSexe, matricule: nouveauMatricule });
    
    if (response.ok) {
      await charger(); // Recharge la liste depuis le serveur
    }
    setNouveauMatricule("");
    setNouveauNom("");
    charger();
  };

  const handleNoteChange = async (eleve, champ, valeur, max) => {
    let val = parseFloat(valeur);
    if (isNaN(val)) val = 0;
    val = Math.max(0, Math.min(max, val));

    const payload = { ...eleve, [champ]: val };
    await updateEleve(eleve.id, payload);
    charger();
  };

  const handleSupprimer = async (id) => {
    if (!confirm(`Supprimer cet élève dont le num est: ${id} ?`)) return;
    await deleteEleve(id);
    charger();
  };

  const admisCount = eleves.filter((e) => e.total_general >= 100).length;
  const tauxReussite = eleves.length ? ((admisCount / eleves.length) * 100).toFixed(1) : 0;

  return (
    <div className="container">
      <div className="h-4 w-full flex">
          <div className="w-1/3 bg-[#00853F]"></div>
          <div className="w-1/3 h-6 bg-[#FDEF42] text-center p-1">contact@kisarrweb.site</div>
          <div className="w-1/3 bg-[#E31B23]"></div>
      </div>
      <div className="header no-print">
        <div>
          <small style={{ margin: 0 }}>Académie : Ziguinchor -*- IEF : Bignona 2</small>
          <h2 style={{ margin: 0 }}><strong style={{ margin: 0 }}>Ecole : Saint Thomas d'Aquin</strong></h2>
          <h6 style={{ margin: 0 }}>Adresse : Commune de Kafountine</h6>
          <small>Barème officiel sur 200 points • Seuil d'admission : 100/200</small>
        </div>
        <div style={{ textAlign: "right" }}>
          <h2 style={{ margin: 0 }}><strong style={{ margin: 0 }}>Classe : CM2 A | Titulaire : Mme BADIANE</strong></h2>
          <h2 style={{ margin: 0 }}><strong style={{ margin: 0 }}>--</strong></h2>
          <strong>Effectif : {eleves.length}</strong> |{" "}
          <strong>Admis : {admisCount} ({tauxReussite}%)</strong>
        </div>
      </div>

      <div className="tabs no-print">
        <button
          className={`tab-btn ${onglet === "saisie" ? "active" : ""}`}
          onClick={() => setOnglet("saisie")}
        >
          1. Saisie des notes & Classement
        </button>
        <button
          className={`tab-btn ${onglet === "bulletin" ? "active" : ""}`}
          onClick={() => setOnglet("bulletin")}
        >
          2. Relevé Individuel de notes (Imprimable)
        </button>
        <button
          className={`tab-btn ${onglet === "affiche" ? "active" : ""}`}
          onClick={() => setOnglet("affiche")}
        >
          3. Liste des admis, our affichage (En construction)
        </button>
      </div>

      {onglet === "saisie" && (
        <div className="card">
          <form onSubmit={handleAjouter} style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
            <input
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
          </form>

          <table>
            <thead>
              <tr>
                <th rowSpan="2">Prénom & Nom</th>
                <th colSpan="3">Langue & Comm. (/60)</th>
                <th colSpan="2">Maths (/60)</th>
                <th colSpan="2">ESVS (/48)</th>
                <th colSpan="3">EPSA (/32)</th>
                <th rowSpan="2">Total<br />/200</th>
                <th rowSpan="2">Moy.<br />/20</th>
                <th rowSpan="2">Rang</th>
                <th rowSpan="2">Décision</th>
                <th rowSpan="2">Actions</th>
              </tr>
              <tr>
                <th>Comp<br />/10</th>
                <th>Ress<br />/30</th>
                <th>Prod<br />/20</th>
                <th>Ress<br />/40</th>
                <th>Prob<br />/20</th>
                <th>DM<br />/24</th>
                <th>EDD<br />/24</th>
                <th>Dess<br />/10</th>
                <th>Réc<br />/10</th>
                <th>EPS<br />/12</th>
              </tr>
            </thead>
            <tbody>
              {eleves.map((el) => (
                <tr key={el.id}>
                  <td style={{ textAlign: "left", fontWeight: "600" }}>{el.nom_complet}</td>
                  <td><input type="number" step="0.5" defaultValue={el.lc_comprehension} onBlur={(e) => handleNoteChange(el, "lc_comprehension", e.target.value, 10)} /></td>
                  <td><input type="number" step="0.5" defaultValue={el.lc_ressources} onBlur={(e) => handleNoteChange(el, "lc_ressources", e.target.value, 30)} /></td>
                  <td><input type="number" step="0.5" defaultValue={el.lc_production} onBlur={(e) => handleNoteChange(el, "lc_production", e.target.value, 20)} /></td>
                  <td><input type="number" step="0.5" defaultValue={el.maths_ressources} onBlur={(e) => handleNoteChange(el, "maths_ressources", e.target.value, 40)} /></td>
                  <td><input type="number" step="0.5" defaultValue={el.maths_problemes} onBlur={(e) => handleNoteChange(el, "maths_problemes", e.target.value, 20)} /></td>
                  <td><input type="number" step="0.5" defaultValue={el.esvs_dm} onBlur={(e) => handleNoteChange(el, "esvs_dm", e.target.value, 24)} /></td>
                  <td><input type="number" step="0.5" defaultValue={el.esvs_edd} onBlur={(e) => handleNoteChange(el, "esvs_edd", e.target.value, 24)} /></td>
                  <td><input type="number" step="0.5" defaultValue={el.epsa_dessin} onBlur={(e) => handleNoteChange(el, "epsa_dessin", e.target.value, 10)} /></td>
                  <td><input type="number" step="0.5" defaultValue={el.epsa_recitation} onBlur={(e) => handleNoteChange(el, "epsa_recitation", e.target.value, 10)} /></td>
                  <td><input type="number" step="0.5" defaultValue={el.epsa_eps} onBlur={(e) => handleNoteChange(el, "epsa_eps", e.target.value, 12)} /></td>
                  <td><strong>{el.total_general}</strong></td>
                  <td><strong>{el.moyenne_20}</strong></td>
                  <td>{el.rang}<sup>e</sup></td>
                  <td>
                    <span className={el.total_general >= 100 ? "badge-admis" : "badge-ajourne"}>
                      {el.decision}
                    </span>
                  </td>
                  <td>
                    <button className="icon-rouge" onClick={() => { setEleveSelectionne(el); setOnglet("bulletin"); }}><HiArrowNarrowRight /></button>{" "}
                    <button onClick={() => handleSupprimer(el.id)}><FaBeer /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {onglet === "bulletin" && eleveSelectionne && (
        <div>
          <div className="card no-print" style={{ marginBottom: "20px", display: "flex", gap: "12px", alignItems: "center" }}>
            <label>Élève :</label>
            <select
              value={eleveSelectionne.id}
              onChange={(e) => setEleveSelectionne(eleves.find((el) => el.id === Number(e.target.value)))}
              style={{ padding: "8px" }}
            >
              {eleves.map((el) => (
                <option key={el.id} value={el.id}>{el.nom_complet}</option>
              ))}
            </select>
            <input value={ecole} onChange={(e) => setEcole(e.target.value)} placeholder="Nom de l'école" style={{ padding: "8px" }} />
            <input value={trimestre} onChange={(e) => setTrimestre(e.target.value)} placeholder="Évaluation" style={{ padding: "8px" }} />
            <button className="tab-btn active" onClick={() => window.print()}>🖨️ Imprimer le Bulletin</button>
          </div>

          <div className="bulletin-a4">
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid #000", paddingBottom: "10px" }}>
              <div>
                <strong>RÉPUBLIQUE DU SÉNÉGAL</strong><br />
                <small>Ministère de l'Éducation Nationale</small><br />
                <strong>{ecole}</strong>
              </div>
              <div style={{ textAlign: "right" }}>
                <strong>ANNÉE SCOLAIRE : 2026 - 2027</strong><br />
                <span>Classe : <strong>CM2</strong> | Effectif : <strong>{eleves.length}</strong></span><br />
                <span>Session : <strong>{trimestre}</strong></span>
              </div>
            </div>

            <h2 style={{ textAlign: "center", margin: "18px 0", textTransform: "uppercase", textDecoration: "underline" }}>
              Bulletin de Notes — Format CFEE
            </h2>

            <p style={{ fontSize: "1.05rem" }}>
              <strong>Prénom et Nom de l'élève :</strong> {eleveSelectionne.nom_complet} ({eleveSelectionne.sexe})
            </p>

            <table>
              <thead>
                <tr>
                  <th style={{ textAlign: "left" }}>Domaines & Sous-épreuves</th>
                  <th>Note</th>
                  <th>Barème</th>
                  <th>Total Domaine</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ textAlign: "left" }}>1. Langue & Communication — Compréhension de texte</td>
                  <td>{eleveSelectionne.lc_comprehension}</td>
                  <td>/ 10</td>
                  <td rowSpan="3"><strong>{eleveSelectionne.total_lc} / 60</strong></td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>1. Langue & Communication — Contrôle des ressources</td>
                  <td>{eleveSelectionne.lc_ressources}</td>
                  <td>/ 30</td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>1. Langue & Communication — Production d'écrits</td>
                  <td>{eleveSelectionne.lc_production}</td>
                  <td>/ 20</td>
                </tr>

                <tr>
                  <td style={{ textAlign: "left" }}>2. Mathématiques — Contrôle des ressources</td>
                  <td>{eleveSelectionne.maths_ressources}</td>
                  <td>/ 40</td>
                  <td rowSpan="2"><strong>{eleveSelectionne.total_maths} / 60</strong></td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>2. Mathématiques — Résolution de problèmes</td>
                  <td>{eleveSelectionne.maths_problemes}</td>
                  <td>/ 20</td>
                </tr>

                <tr>
                  <td style={{ textAlign: "left" }}>3. ESVS — Découverte du Monde (Hist., Géo., IST)</td>
                  <td>{eleveSelectionne.esvs_dm}</td>
                  <td>/ 24</td>
                  <td rowSpan="2"><strong>{eleveSelectionne.total_esvs} / 48</strong></td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>3. ESVS — Éducation au Développement Durable (EDD)</td>
                  <td>{eleveSelectionne.esvs_edd}</td>
                  <td>/ 24</td>
                </tr>

                <tr>
                  <td style={{ textAlign: "left" }}>4. EPSA — Arts plastiques / Dessin</td>
                  <td>{eleveSelectionne.epsa_dessin}</td>
                  <td>/ 10</td>
                  <td rowSpan="3"><strong>{eleveSelectionne.total_epsa} / 32</strong></td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>4. EPSA — Récitation / Chant</td>
                  <td>{eleveSelectionne.epsa_recitation}</td>
                  <td>/ 10</td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>4. EPSA — Éducation Physique et Sportive (EPS)</td>
                  <td>{eleveSelectionne.epsa_eps}</td>
                  <td>/ 12</td>
                </tr>
              </tbody>
            </table>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginTop: "20px", border: "1px solid #000", padding: "12px" }}>
              <div>
                <p style={{ margin: "4px 0" }}><strong>TOTAL GÉNÉRAL :</strong> {eleveSelectionne.total_general} / 200</p>
                <p style={{ margin: "4px 0" }}><strong>MOYENNE SUR 20 :</strong> {eleveSelectionne.moyenne_20} / 20</p>
              </div>
              <div>
                <p style={{ margin: "4px 0" }}><strong>RANG :</strong> {eleveSelectionne.rang}<sup>e</sup> sur {eleves.length}</p>
                <p style={{ margin: "4px 0" }}><strong>DÉCISION :</strong> {eleveSelectionne.decision} ({eleveSelectionne.mention})</p>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "15px", textAlign: "center" }}>
              <div>Le Maître / La Maîtresse</div>
              <div>Le Directeur</div>
              <div>Les Parents</div>
            </div>
          </div>
        </div>
      )}

      {onglet === "affiche" && (
        <div>
          <div className="card no-print" style={{ marginBottom: "20px", display: "flex", gap: "12px", alignItems: "center" }}>
            <img 
                className="mx-auto"
                width={300}
                height={300}
                src="/jmj.jpeg" 
                alt="jmj Kafountine" 
            />
            <div style={{ border: 2, borderRadius: '12px'}}>
              <h2 style={{ margin: 0 }}><strong style={{ margin: 0 }}>Classe : CM2 A | Titulaire : Mme BADIANE</strong></h2>
              <h2 style={{ margin: 0 }}><strong style={{ margin: 0 }}>--</strong></h2>
              <strong>Effectif : {eleves.length}</strong> |{" "}
              <strong>Admis : {admisCount} ({tauxReussite}%)</strong>
            </div>
          </div>
        </div>   
      )}

    </div>
  );
}