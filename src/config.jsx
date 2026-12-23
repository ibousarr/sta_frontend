import React, { createContext, useContext, useEffect, useState } from "react";
import { fetchConfig } from "./api";

export const ConfigContext = createContext(null);

/** Utilisation : const { annee, ecole, classe, titulaire } = useConfig(); */
export const useConfig = () => useContext(ConfigContext);

const ChangerConfigContext = createContext(() => {});
/** Remplace la configuration affichée partout (après une modification par le superadmin). */
export const useChangerConfig = () => useContext(ChangerConfigContext);

export function ConfigProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [erreur, setErreur] = useState(null);

  const charger = () => {
    setErreur(null);
    fetchConfig().then(setConfig).catch((e) => setErreur(e.message));
  };

  useEffect(charger, []);

  if (erreur) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <p>Impossible de joindre le serveur : {erreur}</p>
        <button className="tab-btn active" onClick={charger}>Réessayer</button>
      </div>
    );
  }
  if (!config) return <p style={{ padding: "24px", textAlign: "center" }}>Chargement...</p>;
  return (
    <ConfigContext.Provider value={config}>
      <ChangerConfigContext.Provider value={setConfig}>{children}</ChangerConfigContext.Provider>
    </ConfigContext.Provider>
  );
}
