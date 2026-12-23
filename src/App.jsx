import React, { useState, useEffect, useRef } from "react";
import {
  TRIMESTRES, login, fetchEleves, fetchEleve, createEleve, updateEleveInfos,
  updateEleveNotes, deleteEleve, importerCsv, fetchDiplomesPdf, fetchCertificat,
} from "./api";
import { IoIosStar } from "react-icons/io";
import { HiArrowNarrowRight } from "react-icons/hi";
import { CardStatistiques } from "./components/CardStatistiques.jsx"
import { PresentationEcole } from "./components/PresentationEcole.jsx"
import { Utilisateurs } from "./Utilisateurs.jsx";
import { Accueil } from "./Accueil.jsx";
import { enregistrerFichier } from "./fichier.js";
import { Groupes } from "./Groupes.jsx";
import { Parametres } from "./Parametres.jsx";
import StatistiqueCard from "./StatistiqueCard.jsx";
import { MobileNav } from "./MobileNav.jsx";
import { MobileSaisie } from "./MobileSaisie.jsx";
import { MobileListe } from "./MobileListe.jsx";
import { MobileGestion } from "./MobileGestion.jsx";
import { useEstMobile } from "./useEstMobile.js";
import { SituationAnnuelle } from "./SituationAnnuelle.jsx";
import { ConfigProvider, useConfig } from "./config.jsx";
import "./app.css";
import "./responsive.css";
import "./mobile.css";

function Application() {
  const { annee, academie, ief, lieu, ecole, classe, titulaire, directeur } = useConfig();
  const [eleves, setEleves] = useState([]);
  const [elevesCharges, setElevesCharges] = useState(false); // évite d'annoncer « aucune note » pendant le chargement
  const [afficherNoms, setAfficherNoms] = useState(false);
  const [elevesMerite, setElevesMerite] = useState([]);
  const [onglet, setOnglet] = useState("public"); // saisie | bulletin | affiche | merite
  const [idSelectionne, setIdSelectionne] = useState(null);
  const [trimestre, setTrimestre] = useState(TRIMESTRES[0]);
  // Toujours à jour, même après un appel réseau
  const trimestreActif = useRef(trimestre);
  trimestreActif.current = trimestre;
  const numeroDemande = useRef(0);
  const [chargementPdf, setChargementPdf] = useState(null);
  const mobile = useEstMobile();
  const inputCsvRef = useRef(null);
  const [importEnCours, setImportEnCours] = useState(false);
  const [tousLesTrimestres, setTousLesTrimestres] = useState(true);
  const [eleveEnEdition, setEleveEnEdition] = useState(null);
  const [majInfosEnCours, setMajInfosEnCours] = useState(false);

  const [nouvelEleve, setNouvelEleve] = useState({
    matricule: "",
    prenom: "",
    nom: "",
    sexe: "M",
    datnais: "",
    lieunais: "",
  });
  const [ajoutEnCours, setAjoutEnCours] = useState(false);

  const gererErreur = (err) => {
    if (err.status === 401) {
      seDeconnecter();
      alert("Session expirée : reconnectez-vous.");
    } else {
      alert(err.message);
    }
  };

  // La liste publique ne contient pas la date ni le lieu de naissance :
  // on lit la fiche complète, sinon l'enregistrement les effacerait.
  const ouvrirEditionEleve = async (el) => {
    try {
      const fiche = await fetchEleve(el.id, trimestre, auth?.access_token);
      setEleveEnEdition({
        id: fiche.id,
        matricule: fiche.matricule || "",
        prenom: fiche.prenom || "",
        nom: fiche.nom || "",
        sexe: fiche.sexe || "M",
        datnais: fiche.datnais ? fiche.datnais.slice(0, 10) : "",
        lieunais: fiche.lieunais || "",
      });
      setOnglet("gestionEleves");
    } catch (err) {
      gererErreur(err);
    }
  };

  const enregistrerInfosEleve = async (e) => {
    e.preventDefault();
    if (!peutEditer || !eleveEnEdition || majInfosEnCours) return;

    setMajInfosEnCours(true);
    try {
      const { id, ...infos } = eleveEnEdition;
      const data = await updateEleveInfos(id, infos, trimestre, auth?.access_token);
      alert(data.message);
      setEleveEnEdition(null);
      await charger();
    } catch (err) {
      gererErreur(err);
    } finally {
      setMajInfosEnCours(false);
    }
  };

  const ajouterEleve = async (e) => {
    e.preventDefault();
    if (!peutEditer || ajoutEnCours) return;

    setAjoutEnCours(true);
    try {
      const data = await createEleve(nouvelEleve, trimestre, tousLesTrimestres, auth?.access_token);
      alert(data.message);
      setNouvelEleve({ matricule: "", prenom: "", nom: "", sexe: "M", datnais: "", lieunais: "" });
      await charger();
      return true;
    } catch (err) {
      gererErreur(err);
      return false;
    } finally {
      setAjoutEnCours(false);
    }
  };

  const telechargerCertificat = async (eleve) => {
    try {
      const { blob, nom, incomplet } = await fetchCertificat(eleve.id, trimestre, auth?.access_token);
      enregistrerFichier(blob, nom);
      if (incomplet) {
        alert(
          `La date ou le lieu de naissance de ${eleve.prenom} ${eleve.nom} n'est pas renseigné : ` +
            "complétez les pointillés à la main, ou modifiez la fiche puis régénérez le certificat."
        );
      }
    } catch (err) {
      gererErreur(err);
    }
  };

  const supprimerEleve = async (eleve, supprimerPartout = false) => {
    if (!peutEditer) return;

    const messageConfirm = supprimerPartout
      ? `Confirmer la suppression définitive de ${eleve.prenom} ${eleve.nom} dans LES 3 TRIMESTRES ?`
      : `Confirmer la suppression de ${eleve.prenom} ${eleve.nom} pour le ${trimestre} ?`;

    if (!window.confirm(messageConfirm)) return;

    try {
      const data = await deleteEleve(eleve.id, trimestre, supprimerPartout, auth?.access_token);
      alert(data.message);
      setEleveEnEdition(null);
      await charger();
    } catch (err) {
      gererErreur(err);
    }
  };

  const [auth, setAuth] = useState(() => {
    const sauvegarde = localStorage.getItem("session_ecole");
    return sauvegarde ? JSON.parse(sauvegarde) : null;
  });
  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");

  // Vérifie si l'utilisateur connecté est Directeur ou Titulaire
  const estSuperadmin = auth?.utilisateur?.role === "superadmin";
  const peutEditer =
    estSuperadmin ||
    auth?.utilisateur?.role === "directeur" ||
    auth?.utilisateur?.role === "titulaire";

  const seConnecter = async (e) => {
    e.preventDefault();
    try {
      const data = await login(identifiant, motDePasse);
      localStorage.setItem("session_ecole", JSON.stringify(data));
      setAuth(data);
      setIdentifiant("");
      setMotDePasse("");
    } catch (err) {
      alert(err.message);
    }
  };

  const seDeconnecter = () => {
    localStorage.removeItem("session_ecole");
    setAuth(null);
    setOnglet("public");
    setEleves([]);
    setElevesMerite([]);
    setElevesCharges(false);
    setEleveEnEdition(null);
  };

  const telechargerModeleCsv = () => {
    const entetes = [
      "matricule",
      "prenom",
      "nom",
      "sexe",
      "datnais",
      "lieunais",
      "lc_ressources",
      "lc_competences",
      "lc_lecture",
      "maths_ressources",
      "maths_competences",
      "ddm_ressources",
      "ddm_competences",
      "edd_ressources",
      "edd_competences",
      "epsa_dessin",
      "epsa_recitation_chant",
      "epsa_eps",
      "observation",
    ];

    // Ligne d'exemple pour guider la saisie dans Excel
    const ligneExemple = [
      "MAT001",
      "Fatou",
      "Diallo",
      "F",
      "15/03/2015",
      "Kafountine",
      "34",
      "52",
      "8.5",
      "35",
      "50",
      "20",
      "14",
      "21",
      "13",
      "8",
      "9",
      "8.5",
      "Très bon travail",
    ];

    // \uFEFF (BOM UTF-8) garantit la bonne lecture des accents sous Excel
    const contenuCsv = "\uFEFF" + [entetes.join(";"), ligneExemple.join(";")].join("\n");

    const blob = new Blob([contenuCsv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const lien = document.createElement("a");
    lien.href = url;
    lien.download = "Modele_Import_Eleves.csv";
    document.body.appendChild(lien);
    lien.click();
    lien.remove();
    URL.revokeObjectURL(url);
  };

  const gererImportCsv = async (event) => {
    const fichier = event.target.files?.[0];
    if (!fichier) return;

    setImportEnCours(true);

    try {
      const data = await importerCsv(fichier, trimestre, auth?.access_token);
      const rejets = data.erreurs?.length ? `\n\n${data.erreurs.join("\n")}` : "";
      alert(data.message + rejets);
      await charger();
    } catch (err) {
      gererErreur(err);
    } finally {
      setImportEnCours(false);
      // Réinitialise l'input pour pouvoir réimporter le même fichier si besoin
      event.target.value = "";
    }
  };

  const telechargerPdfBackend = async (eleve = null) => {
    if (chargementPdf) return;

    const cleChargement = eleve ? eleve.id : "tous";
    setChargementPdf(cleChargement);

    try {
      const params = { trimestre };
      if (eleve) params.eleve_id = eleve.id;
      const blob = await fetchDiplomesPdf(params, auth?.access_token);
      const url = window.URL.createObjectURL(blob);
      const lien = document.createElement("a");
      lien.href = url;
      lien.download = eleve
        ? `Diplome_${eleve.rang}e_${eleve.prenom}_${eleve.nom}.pdf`.replace(/\s+/g, "_")
        : `Diplomes_Top3_${trimestre.replace(/\s+/g, "_")}.pdf`;

      document.body.appendChild(lien);
      lien.click();
      lien.remove();
      window.URL.revokeObjectURL(url);
    } catch (erreur) {
      console.error(erreur);
      alert("Impossible de générer le PDF pour le moment.");
    } finally {
      setChargementPdf(null);
    }
  };


  const charger = async () => {
    const numero = ++numeroDemande.current;
    try {
      const data = await fetchEleves(trimestreActif.current, auth?.access_token);
      if (numero !== numeroDemande.current) return; // réponse dépassée
      setEleves(data.ordre_alphabetique);
      setElevesMerite(data.ordre_de_merite);
      setElevesCharges(true);
    } catch (err) {
      if (err.status === 401) gererErreur(err);
      else alert(`Chargement impossible : ${err.message}`);
    }
  };

  // Aucune donnée n'est demandée tant que le visiteur n'est pas connecté
  useEffect(() => {
    if (auth) charger();
  }, [trimestre, auth?.access_token]);

  const changerTrimestre = (valeur) => {
    // Les id sont propres à chaque trimestre
    setEleves([]);
    setElevesMerite([]);
    setElevesCharges(false);
    setIdSelectionne(null);
    setEleveEnEdition(null);
    setTrimestre(valeur);
  };

  const handleNoteChange = async (eleve, champ, saisie, max) => {
    let val = parseFloat(saisie.value);
    if (isNaN(val)) val = 0;
    val = Math.max(0, Math.min(max, val));
    saisie.value = val;
    if (val === eleve[champ]) return;

    try {
      await updateEleveNotes(eleve.id, { [champ]: val }, trimestre, auth?.access_token);
      await charger();
    } catch (err) {
      saisie.value = eleve[champ];
      gererErreur(err);
    }
  };

  const eleveSelectionne = eleves.find((e) => e.id === idSelectionne) || eleves[0];

  const moyennesCount = eleves.filter((e) => e.total_general >= 160).length;
  const ontLaMoyenne = eleves.length ? ((moyennesCount / eleves.length) * 100).toFixed(1) : 0;
  const date = new Date();

  const getTailleNomDiplome = (prenom = "", nom = "") => {
    const longueur = `${prenom} ${nom}`.trim().length;

    if (longueur > 34) return "1.05rem"; // Très long nom (ex: 35+ caractères)
    if (longueur > 26) return "1.25rem"; // Nom long (ex: 27 à 34 caractères)
    if (longueur > 20) return "1.4rem";  // Nom moyen-long (ex: 21 à 26 caractères)
    return "1.55rem";                    // Taille standard
  };


  if (!auth) {
    return (
      <Accueil
        identifiant={identifiant} setIdentifiant={setIdentifiant}
        motDePasse={motDePasse} setMotDePasse={setMotDePasse}
        onConnexion={seConnecter}
      />
    );
  }

  return (
    <div className="container mx-auto max-w-7xl">
      {/*Liseré drapeau Sénégal*/}
      <div className="h-2 w-full flex no-print">
          <div className="w-1/3 bg-[#00853F]"></div>
          <div className="w-1/3 bg-[#FDEF42] flex items-center h-6">
            <span className="mx-auto "><IoIosStar color="#00853F" size={24} /></span>            
          </div>
          <div className="w-1/3 bg-[#E31B23]"></div>
      </div>
      <div className="header no-print">
        <div>
          <small style={{ margin: 0 }}>Académie : {academie} -*- IEF : {ief}</small>
          <h2 style={{ margin: 0 }}><strong style={{ margin: 0 }}>Ecole : {ecole}</strong></h2>
          <h6 style={{ margin: 0 }}>Adresse : Commune de {lieu}</h6>
          {/*<small>Barème officiel sur 200 points • Seuil d'admission : 100/200</small>*/}
        </div>
        <div style={{ textAlign: "right" }}>
          <h2 style={{ margin: 0 }}><strong style={{ margin: 0 }}>Classe : {classe} ---|--- Titulaire : {titulaire}</strong></h2>
          <h2 style={{ margin: 0 }}><strong style={{ margin: 0 }}>-----------------------------------------------------------------</strong></h2>
          <strong>Effectif : {eleves.length}</strong> |{" "}
          <strong>Ont la moyenne : {moyennesCount} ({ontLaMoyenne}%)</strong>
        </div>
      </div>
      <div className="card no-print" style={{ backgroundColor: "#fef3c7", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          Connecté : <strong>{auth.utilisateur.nom_complet}</strong> ({auth.utilisateur.role})
        </div>
        <button className="tab-btn" style={{ backgroundColor: "red", color: "white", borderRadius:"20px" }} onClick={seDeconnecter}>Se déconnecter</button>
      </div>

      <div className="card no-print" style={{ marginBottom: "16px" }}>
        <label>
          <strong>Trimestre : </strong>
          <select value={trimestre} onChange={(e) => changerTrimestre(e.target.value)}>
            {TRIMESTRES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>

      {mobile && peutEditer && (
        <MobileNav
          onglet={onglet} setOnglet={setOnglet} estSuperadmin={estSuperadmin}
          onImporter={() => inputCsvRef.current?.click()} onModele={telechargerModeleCsv} importEnCours={importEnCours}
        />
      )}

      <div className="tabs no-print">
        {peutEditer && (
          <div>
            {estSuperadmin && (
            <div className="no-print" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <button
                type="button"
                className="tab-btn"
                onClick={telechargerModeleCsv}
                title="Télécharger un fichier CSV vierge prêt pour Excel"

                style={{
                  opacity: importEnCours ? 0.65 : 1,
                  cursor: importEnCours ? "wait" : "pointer",
                  backgroundColor: "green",
                  color: "#fff",
                }}
              >
                📄 Modèle CSV
              </button>
              <input
                ref={inputCsvRef}
                type="file"
                accept=".csv,text/csv"
                onChange={gererImportCsv}
                style={{ display: "none" }}
              />
              <button
                type="button"
                className="tab-btn"
                disabled={importEnCours}
                onClick={() => inputCsvRef.current?.click()}
                style={{
                  opacity: importEnCours ? 0.65 : 1,
                  cursor: importEnCours ? "wait" : "pointer",
                  backgroundColor: "#1e293b",
                  color: "#fff",
                }}
              >
                {importEnCours ? "⏳ Importation..." : "📂 Importer CSV"}
              </button>
            </div>
            )}
            <button
              className={`tab-btn ${onglet === "gestionEleves" ? "active" : ""}`}
              onClick={() => setOnglet("gestionEleves")}
            >
              0. Elèves
            </button>
            <button
              className={`tab-btn ${onglet === "saisie" ? "active" : ""}`}
              onClick={() => setOnglet("saisie")}
            >
              1. Notes
            </button>
            <button
              className={`tab-btn ${onglet === "bulletin" ? "active" : ""}`}
              onClick={() => setOnglet("bulletin")}
            >
              2. Bulletins
            </button>
            <button
              className={`tab-btn ${onglet === "affiche" ? "active" : ""}`}
              onClick={() => setOnglet("affiche")}
            >
              3. Alphabétique
            </button>
            <button
              className={`tab-btn ${onglet === "merite" ? "active" : ""}`}
              onClick={() => setOnglet("merite")}
            >
              4. Mérite
            </button>
            <button
              className={`tab-btn ${onglet === "diplomes" ? "active" : ""}`}
              onClick={() => setOnglet("diplomes")}
            >
              5. Diplômes
            </button>
            <button
              className={`tab-btn ${onglet === "annuel" ? "active" : ""}`}
              onClick={() => setOnglet("annuel")}
            >
              6. Fin d'année
            </button>
            <button
              className={`tab-btn ${onglet === "presentation" ? "active" : ""}`}
              onClick={() => setOnglet("presentation")}
            >
              7. Présentation
            </button>
            <button
              className={`tab-btn ${onglet === "groupes" ? "active" : ""}`}
              onClick={() => setOnglet("groupes")}
            >
              8. Groupes
            </button>
            {estSuperadmin && (
              <button
                className={`tab-btn ${onglet === "utilisateurs" ? "active" : ""}`}
                onClick={() => setOnglet("utilisateurs")}
              >
                10. Utilisateurs
              </button>
            )}
            {estSuperadmin && (
              <button
                className={`tab-btn ${onglet === "parametres" ? "active" : ""}`}
                onClick={() => setOnglet("parametres")}
              >
                11. Paramètres
              </button>
            )}

            
          </div>
        )}
        <button
          className={`tab-btn ${onglet === "public" ? "active" : ""}`}
          onClick={() => setOnglet("public")}
        >
          09. Public
        </button>        
      </div>

      {onglet === "parametres" && estSuperadmin && (
        <Parametres token={auth.access_token} onErreur={gererErreur} onNouvelleAnnee={charger} />
      )}

      {onglet === "utilisateurs" && estSuperadmin && (
        <Utilisateurs token={auth.access_token} moi={auth.utilisateur.username} onErreur={gererErreur} />
      )}

      {onglet === "presentation" && peutEditer && (
        <div>
          <div className="card no-print" style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", marginBottom: "16px" }}>
            <div role="group" aria-label="Trimestre" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {TRIMESTRES.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={t === trimestre}
                  className={`tab-btn ${t === trimestre ? "active" : ""}`}
                  onClick={() => changerTrimestre(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <label>
              <input type="checkbox" checked={afficherNoms} onChange={(e) => setAfficherNoms(e.target.checked)} />
              {" "}Afficher le podium (noms des élèves)
            </label>
          </div>
          {elevesCharges ? (
            <StatistiqueCard eleves={eleves} trimestre={trimestre} afficherNoms={afficherNoms} />
          ) : (
            <p style={{ textAlign: "center", padding: "32px 0" }}>Chargement des résultats...</p>
          )}
        </div>
      )}

      {onglet === "groupes" && peutEditer && <Groupes eleves={eleves} />}

      {onglet === "annuel" && peutEditer && (
        <SituationAnnuelle token={auth.access_token} onErreur={gererErreur} />
      )}

      {onglet === "saisie" && mobile && (
        <MobileSaisie
          eleves={eleves}
          onNote={handleNoteChange}
          onCertificat={telechargerCertificat}
          onModifier={ouvrirEditionEleve}
          onBulletin={(el) => { setIdSelectionne(el.id); setOnglet("bulletin"); }}
        />
      )}

      {/*<button
          className={`tab-btn ${onglet === "public" ? "active" : ""}`}
          onClick={() => setOnglet("public")}
        >
          Public
        </button>*/}

      {onglet === "affiche" && mobile && <MobileListe eleves={eleves} />}
      {onglet === "merite" && mobile && (
        <>
          <MobileListe eleves={elevesMerite} classement />
          <CardStatistiques eleves={elevesMerite} />
        </>
      )}

      {onglet === "saisie" && !mobile && (
        <div className="card table-scroll">
          <table className="sticky-first">
            <thead>
              <tr>
                <th rowSpan="2">Prénom & Nom</th>
                <th colSpan="3">Langue & Comm. (/110)</th>
                <th colSpan="2">Maths (/100)</th>
                <th colSpan="2">DDM (/40)</th>
                <th colSpan="2">EDD (/40)</th>
                <th colSpan="3">EPSA (/30)</th>
                <th rowSpan="2">Total<br />/320</th>
                <th rowSpan="2">Moy.<br />/10</th>
                <th rowSpan="2">Rang</th>
                {/*<th rowSpan="2">Décision</th>*/}
                <th rowSpan="2">Actions</th>
              </tr>
              <tr>
                <th>Ress<br />/40</th>
                <th>Comp<br />/60</th>
                <th>Lect<br />/10</th>
                <th>Ress<br />/40</th>
                <th>Comp<br />/60</th>
                <th>Ress<br />/24</th>
                <th>Comp<br />/16</th>
                <th>Ress<br />/24</th>
                <th>Comp<br />/16</th>
                <th>Re-Ch<br />/10</th>
                <th>Dess<br />/10</th>
                <th>EPS<br />/10</th>
              </tr>
            </thead>
            <tbody>
              {eleves.map((el) => (
                <tr key={`${trimestre}-${el.id}`}>
                  <td style={{ textAlign: "left", fontWeight: "600" }}>{el.prenom} {el.nom}</td>
                  <td><input type="number" defaultValue={el.lc_ressources} onBlur={(e) => handleNoteChange(el, "lc_ressources", e.target, 40)} /></td>
                  <td><input type="number" defaultValue={el.lc_competences} onBlur={(e) => handleNoteChange(el, "lc_competences", e.target, 60)} /></td>
                  <td><input type="number" defaultValue={el.lc_lecture} onBlur={(e) => handleNoteChange(el, "lc_lecture", e.target, 10)} /></td>
                  <td><input type="number" defaultValue={el.maths_ressources} onBlur={(e) => handleNoteChange(el, "maths_ressources", e.target, 40)} /></td>
                  <td><input type="number" defaultValue={el.maths_competences} onBlur={(e) => handleNoteChange(el, "maths_competences", e.target, 60)} /></td>
                  <td><input type="number" defaultValue={el.ddm_ressources} onBlur={(e) => handleNoteChange(el, "ddm_ressources", e.target, 24)} /></td>
                  <td><input type="number" defaultValue={el.ddm_competences} onBlur={(e) => handleNoteChange(el, "ddm_competences", e.target, 16)} /></td>
                  <td><input type="number" defaultValue={el.edd_ressources} onBlur={(e) => handleNoteChange(el, "edd_ressources", e.target, 24)} /></td>
                  <td><input type="number" defaultValue={el.edd_competences} onBlur={(e) => handleNoteChange(el, "edd_competences", e.target, 16)} /></td>
                  <td><input type="number" defaultValue={el.epsa_recitation_chant} onBlur={(e) => handleNoteChange(el, "epsa_recitation_chant", e.target, 10)} /></td>
                  <td><input type="number" defaultValue={el.epsa_dessin} onBlur={(e) => handleNoteChange(el, "epsa_dessin", e.target, 10)} /></td>
                  <td><input type="number" defaultValue={el.epsa_eps} onBlur={(e) => handleNoteChange(el, "epsa_eps", e.target, 10)} /></td>
                  <td><strong>{el.total_general}</strong></td>
                  <td><strong>{el.moyenne_10}</strong></td>
                  <td>{el.rang}<sup>e</sup></td>
                  {/*<td>
                    <span className={el.total_general >= 160 ? "badge-admis" : "badge-ajourne"}>
                      {el.decision}
                    </span>
                  </td>*/}
                  <td>
                    <button className="icon-rouge" onClick={() => { setIdSelectionne(el.id); setOnglet("bulletin"); }}><HiArrowNarrowRight /></button>
                  </td>
                  {peutEditer && (
                    <td className="no-print" style={{ whiteSpace: "nowrap" }}>
                      <button
                        type="button"
                        onClick={() => ouvrirEditionEleve(el)}
                        title="Modifier les informations de l'élève"
                        style={{ backgroundColor: "#e0f2fe", color: "#0369a1", border: "1px solid #7dd3fc", borderRadius: "6px", padding: "4px 8px", marginRight: "6px", cursor: "pointer", fontSize: "0.85rem" }}
                      >
                        ✏️ Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => telechargerCertificat(el)}
                        title="Télécharger le certificat de scolarité de cet élève"
                        style={{ backgroundColor: "#ecfdf5", color: "#047857", border: "1px solid #6ee7b7", borderRadius: "6px", padding: "4px 8px", marginRight: "6px", cursor: "pointer", fontSize: "0.85rem" }}
                      >
                        📄 Certificat
                      </button>
                      <button
                        type="button"
                        onClick={() => supprimerEleve(el, Boolean(el.matricule))}
                        title="Supprimer cet élève"
                        style={{ backgroundColor: "#fee2e2", color: "#b91c1c", border: "1px solid #fca5a5", borderRadius: "6px", padding: "4px 8px", cursor: "pointer", fontSize: "0.85rem" }}
                      >
                        🗑️ Supprimer
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {onglet === "bulletin" && eleveSelectionne && (
        <div>
          <div
            className="card no-print"
            style={{
              marginBottom: "20px",
              display: "flex",
              gap: "12px",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <label>
              Choisir un élève :
              <select
                value={eleveSelectionne?.id || ""}
                onChange={(e) => setIdSelectionne(Number(e.target.value))}
                style={{
                  marginLeft: "5px",
                  padding: "8px",
                  background: "gray",
                  borderRadius: "10px",
                  color: "white",
                }}
              >
                {eleves.map((el) => (
                  <option key={el.id} value={el.id}>
                    {el.prenom} {el.nom}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <button className="tab-btn active" onClick={() => window.print()}>
                🖨️ Imprimer le Bulletin
              </button>
            </div>
          </div>


          <div className="apercu-scroll">
<div className="bulletin-a4">
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid #000", paddingBottom: "10px" }}>
              <div>
                <small>I.A. de {academie}</small><br />
                <small>I.E.F. de {ief}</small><br />
                <strong>{ecole}</strong>
              </div>
              <div style={{ textAlign: "right" }}>
                <span>Année scolaire : {annee}</span><br />
                <span>Classe : <strong>{classe}</strong> | Effectif : <strong>{eleves.length}</strong></span><br />
                {/*<span>Période : <strong>{trimestre}</strong></span>*/}
              </div>
            </div>

            <h2 style={{ textAlign: "center", margin: "18px 0", textTransform: "uppercase", textDecoration: "underline" }}>
              Bulletin de Notes — {trimestre}
            </h2>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid #000", paddingBottom: "10px" }}>
            <p style={{ fontSize: "1.05rem", marginBottom: "10px" }}>
             Prénom et Nom :<strong style={{ fontSize: "1.15" }}> {eleveSelectionne.prenom} {eleveSelectionne.nom} ({eleveSelectionne.sexe}) </strong>
            </p>
            </div>

            <table style={{border: "3px solid #000",}}>
              <thead>
                <tr  style={{border: "1px solid #000",}}>
                  <th style={{ textAlign: "left" }}>Domaines</th>
                  <th style={{ textAlign: "left" }}>Epreuves</th>
                  <th>Note</th>
                  <th>Barème</th>
                  <th>Total Domaine</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td rowSpan="3" style={{ textAlign: "left" , marginBottom: "2px"}}>Langue & Communication</td>
                  <td style={{ textAlign: "left" }}>Cont. ressources</td>
                  <td>{eleveSelectionne.lc_ressources}</td>
                  <td>/40</td>                  
                  <td rowSpan="3"><strong>{eleveSelectionne.total_lc} / 110</strong></td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>Cont. compétences</td>
                  <td>{eleveSelectionne.lc_competences}</td>
                  <td>/60</td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>Lecture</td>
                  <td>{eleveSelectionne.lc_lecture}</td>
                  <td>/10</td>
                </tr>                

                <tr>
                  <td rowSpan="2" style={{ textAlign: "left" }}>Mathématiques</td> 
                  <td style={{ textAlign: "left" }}>Cont. ressource</td>
                  <td>{eleveSelectionne.maths_ressources}</td>
                  <td>/40</td>
                  <td rowSpan="2"><strong>{eleveSelectionne.total_maths} / 100</strong></td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>Cont. compétences</td>
                  <td>{eleveSelectionne.maths_competences}</td>
                  <td>/60</td>
                </tr>

                <tr>
                  <td rowSpan="2" style={{ textAlign: "left" }}>ESVS — Découverte du Monde (Hist., Géo., IST)</td> 
                  <td style={{ textAlign: "left" }}>Cont. ressource</td>
                  <td>{eleveSelectionne.ddm_ressources}</td>
                  <td>/24</td>
                  <td rowSpan="2"><strong>{eleveSelectionne.total_ddm} / 40</strong></td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>Cont. compétences</td>
                  <td>{eleveSelectionne.ddm_competences}</td>
                  <td>/16</td>
                </tr>
                <tr>
                  <td rowSpan="2" style={{ textAlign: "left" }}>ESVS — Éducation au Développement Durable (EDD)</td> 
                  <td style={{ textAlign: "left" }}>Cont. ressource</td>
                  <td>{eleveSelectionne.edd_ressources}</td>
                  <td>/24</td>
                  <td rowSpan="2"><strong>{eleveSelectionne.total_edd} / 40</strong></td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>Cont. compétences</td>
                  <td>{eleveSelectionne.edd_competences}</td>
                  <td>/16</td>
                </tr>

                <tr>
                  <td rowSpan="3" style={{ textAlign: "left" }}>EPSA — Arts plastiques / Dessin</td> 
                  <td style={{ textAlign: "left" }}>Récit-Chant</td>
                  <td>{eleveSelectionne.epsa_recitation_chant}</td>
                  <td>/10</td>
                  <td rowSpan="3"><strong>{eleveSelectionne.total_epsa} / 30</strong></td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>Dessin</td>
                  <td>{eleveSelectionne.epsa_dessin}</td>
                  <td>/10</td>
                </tr>
                <tr>
                  <td style={{ textAlign: "left" }}>E.P.S.</td>
                  <td>{eleveSelectionne.epsa_eps}</td>
                  <td>/10</td>
                </tr>
              </tbody>
            </table>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginTop: "10px", border: "1px solid #000", padding: "12px" }}>
              <div>
                <p style={{ margin: "4px 0" }}>TOTAL GÉNÉRAL :<strong> {eleveSelectionne.total_general} / 320</strong></p>
                <p style={{ margin: "4px 0" }}>MOYENNE SUR 10 :<strong> {eleveSelectionne.moyenne_10} / 10</strong></p>
                <p style={{ margin: "4px 0" }}>MENTION :<strong> {eleveSelectionne.mention} </strong></p>
              </div>
              <div>
                <p style={{ margin: "4px 0" }}>RANG :<strong> {eleveSelectionne.rang}<sup>e</sup> sur {eleves.length} élèves</strong></p>
                <p style={{ margin: "4px 0" }}>DÉCISION :<strong> {eleveSelectionne.decision} </strong></p>
               
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px", textAlign: "center", height: "150px" }}>
              <div>Le Maître / La Maîtresse</div>
              <div>
                Le Directeur
                {directeur && <div style={{ marginTop: "90px" }}><strong>{directeur}</strong></div>}
              </div>
              <div>Les Parents</div>
            </div>
          </div>
</div>
        </div>
      )}

      {onglet === "affiche" && !mobile && (
        <div>
            <div className="card" style={{ marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                {/*<div style={{ padding: "8px" }}>{ecole} </div>
                <input value={trimestre} style={{ padding: "8px" }} />*/}
                <button className="tab-btn active no-print" onClick={() => window.print()}>🖨️ Imprimer la liste</button>
            </div>
            <div className="table-scroll">
<table>
            <thead>
              <tr>
                <th rowSpan="2">N° </th>
                <th rowSpan="2">Prénom & Nom</th>
                <th colSpan="3">Langue & Comm. (/110)</th>
                <th colSpan="2">Maths (/100)</th>
                <th colSpan="2">DDM (/40)</th>
                <th colSpan="2">EDD (/40)</th>
                <th colSpan="3">EPSA (/30)</th>
                <th colSpan="3">Résultat examen</th>
              </tr>
              <tr>
                <th>Comp<br />/60</th>
                <th>Ress<br />/40</th>
                <th>Lect<br />/10</th>
                <th>Comp<br />/60</th>
                <th>Ress<br />/40</th>
                <th>Comp<br />/16</th>
                <th>Ress<br />/24</th>
                <th>Comp<br />/16</th>
                <th>Ress<br />/24</th>
                <th>RéCh<br />/10</th>
                <th>Dess<br />/10</th>
                <th>EPS<br />/10</th>
                <th>Total<br />/320</th>
                <th>Moy.<br />/10</th>
                <th>Rang</th>
                {/*<th>Décision</th>*/}
              </tr>
            </thead>
            <tbody>
              {eleves.map((el) => (
                <tr key={el.id}>
                  <td style={{ textAlign: "left", fontWeight: "400" }}>{el.id}</td>
                  <td style={{ textAlign: "left", fontWeight: "400" }}>{el.prenom} {el.nom}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.lc_competences}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.lc_ressources}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.lc_lecture}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.maths_competences}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.maths_ressources}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.ddm_competences}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.ddm_ressources}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.edd_competences}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.edd_ressources}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.epsa_recitation_chant}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.epsa_dessin}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }} >{el.epsa_eps}</td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }}><strong>{el.total_general}</strong></td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }}><strong>{el.moyenne_10}</strong></td>
                  <td style={{ textAlign: "center", fontWeight: "400", width: "30px" }}><strong>{el.rang}<sup>e</sup></strong></td>
                  {/*<td style={{ textAlign: "left", fontWeight: "600", width: "9px" }}>
                    <span className={el.total_general >= 160 ? "badge-admis" : "badge-ajourne"}>
                      1
                    </span>
                  </td>*/}
                  
                </tr>
              ))}
            </tbody>
          </table>
</div>
          
          <div className="" style={{ marginTop: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", paddingLeft: "50px", paddingRight: "40px" }}>
              <div>{lieu}, le   <strong>{date.toLocaleDateString('fr-FR') } </strong></div>
              <div>
                Le Directeur
                {directeur && <div style={{ marginTop: "40px" }}><strong>{directeur}</strong></div>}
              </div>
          </div>
        </div>   
      )}

      {onglet === "merite" && !mobile && (
              <div>
                  <div className="card" style={{ marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      {/*<div style={{ padding: "8px" }}>{ecole} </div>
                      <input value={trimestre} style={{ padding: "8px" }} />*/}
                      <button className="tab-btn active no-print" onClick={() => window.print()}>🖨️ Imprimer l'ordre de mérite</button>
                  </div>
                  <div className="table-scroll">
<table>
                  <thead>
                    <tr>
                      <th rowSpan="2">N° </th>
                      <th style={{ width:"210px" }} rowSpan="2">Prénom & Nom</th>
                      <th colSpan="3">Langue & Comm. (/110)</th>
                      <th colSpan="2">Maths (/100)</th>
                      <th colSpan="2">DDM (/40)</th>
                      <th colSpan="2">EDD (/40)</th>
                      <th style={{ width:"90px" }} colSpan="3">EPSA (/30)</th>
                      <th colSpan="3">Résultat examen</th>
                    </tr>
                    <tr>
                      <th style={{ width:"30px" }}>Comp<br />/60</th>
                      <th style={{ width:"30px" }}>Ress<br />/40</th>
                      <th style={{ width:"30px" }}>Lect<br />/10</th>
                      <th style={{ width:"30px" }}>Comp<br />/60</th>
                      <th style={{ width:"30px" }}>Ress<br />/40</th>
                      <th style={{ width:"30px" }}>Comp<br />/16</th>
                      <th style={{ width:"30px" }}>Ress<br />/24</th>
                      <th style={{ width:"30px" }}>Comp<br />/16</th>
                      <th style={{ width:"30px" }}>Ress<br />/24</th>
                      <th style={{ width:"30px" }}>Chan<br />/10</th>
                      <th style={{ width:"30px" }}>Dess<br />/10</th>
                      <th style={{ width:"30px" }}>EPS<br />/10</th>
                      <th style={{ width:"30px" }}>Total<br />/320</th>
                      <th style={{ width:"30px" }}>Moy.<br />/10</th>
                      <th style={{ width:"30px" }}>Rang</th>
                      {/*<th>Décision</th>*/}
                    </tr>
                  </thead>
                  <tbody>
                    {elevesMerite.map((el) => (
                      <tr key={el.id}>
                        <td style={{ textAlign: "left", fontWeight: "400", width: "40px"}}>{el.id}</td>
                        <td style={{ textAlign: "left", fontWeight: "600" }}>{el.prenom} {el.nom}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.lc_competences}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.lc_ressources}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.lc_lecture}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.maths_competences}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.maths_ressources}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.ddm_competences}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.ddm_ressources}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.edd_competences}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.edd_ressources}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.epsa_recitation_chant}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.epsa_dessin}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }} >{el.epsa_eps}</td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }}><strong>{el.total_general}</strong></td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }}><strong>{el.moyenne_10}</strong></td>
                        <td style={{ textAlign: "center", fontWeight: "400", width: "22px" }}><strong>{el.rang}<sup>e</sup></strong></td>
                        {/*<td style={{ textAlign: "left", fontWeight: "600", width: "9px" }}>
                          <span className={el.total_general >= 160 ? "badge-admis" : "badge-ajourne"}>
                            1
                          </span>
                        </td>*/}
                        
                      </tr>
                    ))}
                  </tbody>
                </table>
</div>
                <br />
                <CardStatistiques eleves={eleves} /> 
              </div>  

      )}

      {onglet === "diplomes" && (
        <div>
          {/* Barre d'action globale */}
          <div
            className="card no-print"
            style={{
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <strong>Diplômes d'Excellence</strong> — Format A5 Paysage (Top 3)
            </div>
            <button
              className="tab-btn active"
              onClick={() => telechargerPdfBackend(null)}
              disabled={chargementPdf !== null}
              style={{
                opacity: chargementPdf !== null ? 0.65 : 1,
                cursor: chargementPdf !== null ? "wait" : "pointer",
              }}
            >
              {chargementPdf === "tous"
                ? "⏳ Génération des 3 PDF..."
                : "📥 Télécharger les 3 Diplômes (PDF)"}
            </button>

          </div>

          {/* Conteneur global pour l'export groupé */}
          <div>
            {[...elevesMerite]
              .sort((a, b) => a.rang - b.rang)
              .slice(0, 3)
              .map((el, index) => {
                const distinctions = [
                  "1er PRIX D'EXCELLENCE",
                  "2e PRIX D'ENCOURAGEMENT",
                  "3e PRIX DE MÉRITE",
                ];

                return (
                  <div key={el.id} className="saut-page-pdf" style={{ marginBottom: "28px" }}>
                    {/* Barre d'action individuelle (exclue du PDF) */}
                    <div
                      className="no-print"
                      data-html2canvas-ignore="true"
                      style={{
                        width: "210mm",
                        margin: "0 auto 8px auto",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span style={{ fontWeight: "bold", color: "#334155" }}>
                        {el.rang}
                        <sup>{el.rang === 1 ? "er" : "e"}</sup> — {el.prenom} {el.nom}
                      </span>
                      <button
                        className="tab-btn"
                        style={{
                          fontSize: "0.85rem",
                          padding: "6px 12px",
                          opacity: chargementPdf !== null ? 0.65 : 1,
                          cursor: chargementPdf !== null ? "wait" : "pointer",
                        }}
                        disabled={chargementPdf !== null}
                        onClick={() => telechargerPdfBackend(el)}
                      >
                        {chargementPdf === el.id
                          ? "⏳ Génération en cours..."
                          : "📄 Télécharger ce diplôme uniquement"}
                      </button>

                    </div>

                    {/* Zone capturée pour le PDF individuel */}
                    <div
                      className="diplome-a5"
                      style={{ marginBottom: 0 }}
                    >
                      {/* En-tête administratif */}
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "0.85rem",
                          fontFamily: "sans-serif",
                        }}
                      >
                        <div>
                          <div>I.A. de {academie}</div>
                          <div>I.E.F. de {ief}</div>
                          <strong>{ecole}</strong>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div>Année scolaire : {annee}</div>
                          <div>
                            Classe : <strong>{classe}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Titre et distinction */}
                      <div style={{ textAlign: "center" }}>
                        <h1
                          style={{
                            margin: 0,
                            fontSize: "1.9rem",
                            color: "#92400e",
                            letterSpacing: "2px",
                            textTransform: "uppercase",
                          }}
                        >
                          Diplôme d'Honneur
                        </h1>
                        <div
                          style={{
                            display: "inline-block",
                            marginTop: "6px",
                            padding: "4px 16px",
                            backgroundColor: "#fef3c7",
                            border: "1px solid #d97706",
                            borderRadius: "20px",
                            fontWeight: "bold",
                            fontSize: "0.95rem",
                            color: "#78350f",
                            fontFamily: "sans-serif",
                          }}
                        >
                          {distinctions[index] || `${el.rang}e Prix`}
                        </div>
                      </div>

                      {/* Corps du diplôme */}
                      <div
                        style={{
                          textAlign: "center",
                          lineHeight: "1.6",
                          fontSize: "1.05rem",
                        }}
                      >
                        <div>Est décerné à l'élève :</div>
                        <div
                          style={{
                            fontSize: getTailleNomDiplome(el.prenom, el.nom),
                            fontWeight: "bold",
                            textTransform: "uppercase",
                            color: "#1e293b",
                            margin: "4px auto",
                            borderBottom: "1px dashed #94a3b8",
                            display: "inline-block",
                            padding: "0 20px",
                            maxWidth: "92%",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                          title={`${el.prenom} ${el.nom}`}
                        >
                          {el.prenom} {el.nom}
                        </div>

                        <div>
                          Pour ses brillants résultats scolaires lors du{" "}
                          <strong>{trimestre}</strong>
                        </div>
                        <div>
                          avec une moyenne de <strong>{el.moyenne_10} / 10</strong>{" "}
                          (Rang :{" "}
                          <strong>
                            {el.rang}
                            <sup>{el.rang === 1 ? "er" : "e"}</sup> sur{" "}
                            {eleves.length}
                          </strong>
                          ).
                        </div>
                      </div>

                      {/* Signatures */}
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-end",
                          fontSize: "0.9rem",
                          fontFamily: "sans-serif",
                          padding: "0 16px",
                        }}
                      >
                        <div style={{ textAlign: "center" }}>
                          <div>La Titulaire</div>
                          <div style={{ marginTop: "32px", fontWeight: "bold" }}>
                            {titulaire}
                          </div>
                        </div>
                        <div style={{ textAlign: "center" }}>
                          <div>{lieu}, le {date.toLocaleDateString("fr-FR")}</div>
                          <div style={{ marginTop: "6px" }}>Le Directeur</div>
                          <div style={{ marginTop: "24px", fontWeight: directeur ? "bold" : "normal" }}>
                            {directeur || "______________________"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
      
      {onglet === "gestionEleves" && mobile && peutEditer && (
        <MobileGestion
          eleves={eleves}
          nouvelEleve={nouvelEleve} setNouvelEleve={setNouvelEleve}
          tousLesTrimestres={tousLesTrimestres} setTousLesTrimestres={setTousLesTrimestres}
          onAjouter={ajouterEleve} ajoutEnCours={ajoutEnCours}
          eleveEnEdition={eleveEnEdition} setEleveEnEdition={setEleveEnEdition}
          onEnregistrer={enregistrerInfosEleve} majEnCours={majInfosEnCours}
          onModifier={ouvrirEditionEleve}
          onSupprimer={(el) => supprimerEleve(el, Boolean(el.matricule))}
          onCertificat={telechargerCertificat}
        />
      )}

      {onglet === "gestionEleves" && !mobile && (
        <div>
            {peutEditer && eleveEnEdition && (
              <form
                onSubmit={enregistrerInfosEleve}
                className="card no-print"
                style={{
                  marginBottom: "16px",
                  backgroundColor: "#f0f9ff",
                  border: "1px solid #7dd3fc",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "8px",
                  alignItems: "center",
                }}
              >
                <strong>✏️ Modifier la fiche :</strong>
                <input
                  type="text"
                  placeholder="Matricule"
                  value={eleveEnEdition.matricule}
                  onChange={(e) => setEleveEnEdition({ ...eleveEnEdition, matricule: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Prénom *"
                  value={eleveEnEdition.prenom}
                  onChange={(e) => setEleveEnEdition({ ...eleveEnEdition, prenom: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Nom *"
                  value={eleveEnEdition.nom}
                  onChange={(e) => setEleveEnEdition({ ...eleveEnEdition, nom: e.target.value })}
                  required
                />
                <select
                  value={eleveEnEdition.sexe}
                  onChange={(e) => setEleveEnEdition({ ...eleveEnEdition, sexe: e.target.value })}
                >
                  <option value="M">Garçon (M)</option>
                  <option value="F">Fille (F)</option>
                </select>
                <input
                  type="date"
                  value={eleveEnEdition.datnais}
                  onChange={(e) => setEleveEnEdition({ ...eleveEnEdition, datnais: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Lieu de naissance"
                  value={eleveEnEdition.lieunais}
                  onChange={(e) => setEleveEnEdition({ ...eleveEnEdition, lieunais: e.target.value })}
                />
                <button type="submit" className="tab-btn active" disabled={majInfosEnCours}>
                  {majInfosEnCours ? "⏳ Sauvegarde..." : "💾 Enregistrer"}
                </button>
                <button
                  type="button"
                  className="tab-btn"
                  onClick={() => setEleveEnEdition(null)}
                >
                  Annuler
                </button>
              </form>
            )}

            {peutEditer && (
              <form onSubmit={ajouterEleve} className="card no-print" style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                <strong>Nouvel élève :</strong>
                {[["matricule", "Matricule"], ["prenom", "Prénom *"], ["nom", "Nom *"], ["datnais", "Date de naissance", "date"], ["lieunais", "Lieu de naissance"]].map(([champ, libelle, type = "text"]) => (
                  <input
                    key={champ}
                    type={type}
                    placeholder={libelle}
                    aria-label={libelle}
                    required={champ === "prenom" || champ === "nom"}
                    value={nouvelEleve[champ]}
                    onChange={(e) => setNouvelEleve({ ...nouvelEleve, [champ]: e.target.value })}
                  />
                ))}
                <select value={nouvelEleve.sexe} onChange={(e) => setNouvelEleve({ ...nouvelEleve, sexe: e.target.value })}>
                  <option value="M">Garçon (M)</option>
                  <option value="F">Fille (F)</option>
                </select>
                <label>
                  <input type="checkbox" checked={tousLesTrimestres} onChange={(e) => setTousLesTrimestres(e.target.checked)} />
                  {" "}Inscrire dans les 3 trimestres
                </label>
                <button type="submit" className="tab-btn active" disabled={ajoutEnCours}>
                  {ajoutEnCours ? "⏳ Ajout..." : "Ajouter l'élève"}
                </button>
              </form>
            )}

        </div>
      )}

      {onglet === "public" &&(
        <PresentationEcole eleves={eleves} />
        )}
    </div>
  );
}

export default function App() {
  return (
    <ConfigProvider>
      <Application />
    </ConfigProvider>
  );
}
