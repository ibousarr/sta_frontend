const API_URL = import.meta.env.VITE_API_URL || "https://backend-sta.vercel.app";

// Valeurs attendues par le backend
export const TRIMESTRES = ["1er Trimestre", "2e Trimestre", "3e Trimestre"];

async function requete(chemin, { params, token, json, headers = {}, blob, brut, ...options } = {}) {
  const query = params ? `?${new URLSearchParams(params)}` : "";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(json);
  }

  const res = await fetch(`${API_URL}${chemin}${query}`, { ...options, headers });
  if (!res.ok) {
    const { detail } = await res.json().catch(() => ({}));
    // Erreur 422 : FastAPI renvoie une liste
    const message = Array.isArray(detail)
      ? detail.map((d) => `${d.loc.at(-1)} : ${d.msg}`).join("\n")
      : detail || `Erreur ${res.status}`;
    throw Object.assign(new Error(message), { status: res.status });
  }
  if (brut) return res;
  return blob ? res.blob() : res.json();
}

export const login = (username, password) =>
  requete("/api/auth/login", { method: "POST", body: new URLSearchParams({ username, password }) });

export const fetchEleves = (trimestre, token) =>
  requete("/api/eleves", { params: { trimestre }, token });

export const fetchEleve = (id, trimestre, token) =>
  requete(`/api/eleves/${id}`, { params: { trimestre }, token });

export const createEleve = (eleve, trimestre, tousLesTrimestres, token) =>
  requete("/api/eleves", {
    method: "POST",
    params: { trimestre, tous_les_trimestres: tousLesTrimestres },
    json: eleve,
    token,
  });

export const updateEleveInfos = (id, infos, trimestre, token) =>
  requete(`/api/eleves/${id}/infos`, { method: "PUT", params: { trimestre }, json: infos, token });

export const updateEleveNotes = (id, notes, trimestre, token) =>
  requete(`/api/eleves/${id}/notes`, { method: "PUT", params: { trimestre }, json: notes, token });

export const deleteEleve = (id, trimestre, partout, token) =>
  requete(`/api/eleves/${id}`, {
    method: "DELETE",
    params: { trimestre, tous_les_trimestres: partout },
    token,
  });

export const importerCsv = (fichier, trimestre, token) => {
  const body = new FormData();
  body.append("file", fichier);
  return requete("/api/eleves/import-csv", { method: "POST", params: { trimestre }, body, token });
};

export const fetchDiplomesPdf = (params, token) =>
  requete("/api/eleves/diplomes/pdf", { params, token, blob: true });

export const fetchUtilisateurs = (token) => requete("/api/utilisateurs", { token });

export const createUtilisateur = (utilisateur, token) =>
  requete("/api/utilisateurs", { method: "POST", json: utilisateur, token });

export const updateUtilisateur = (id, modifications, token) =>
  requete(`/api/utilisateurs/${id}`, { method: "PUT", json: modifications, token });

export const fetchSituationAnnuelle = (token) =>
  requete("/api/eleves/situation-annuelle", { token });

export const fetchConfig = () => requete("/api/config");

export const updateConfig = (valeurs, token) =>
  requete("/api/config", { method: "PUT", json: valeurs, token });

export const resetConfig = (token) => requete("/api/config", { method: "DELETE", token });

export async function fetchArchive(token) {
  const res = await requete("/api/annee/archive", { token, brut: true });
  const disposition = res.headers.get("Content-Disposition") || "";
  return {
    blob: await res.blob(),
    id: res.headers.get("X-Archive-Id"),
    nom: /filename="?([^";]+)"?/.exec(disposition)?.[1] || "archive.zip",
  };
}

export const demarrerNouvelleAnnee = (donnees, token) =>
  requete("/api/annee/nouvelle", { method: "POST", json: donnees, token });

export async function fetchCertificat(id, trimestre, token) {
  const res = await requete(`/api/eleves/${id}/certificat`, { params: { trimestre }, token, brut: true });
  const disposition = res.headers.get("Content-Disposition") || "";
  return {
    blob: await res.blob(),
    nom: /filename="?([^";]+)"?/.exec(disposition)?.[1] || "certificat.pdf",
    incomplet: res.headers.get("X-Certificat-Incomplet") === "1",
  };
}
