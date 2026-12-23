/** Déclenche l'enregistrement d'un fichier reçu du serveur. */
export function enregistrerFichier(blob, nom) {
  const url = window.URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = nom;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  window.URL.revokeObjectURL(url);
}
