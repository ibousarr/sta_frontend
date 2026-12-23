import React from 'react';

export default function ListeElevesCards({ eleves = [] }) {
  // Effectif total de la classe (33 par défaut si non passé)
  const effectif = eleves.length || 33;

  // Formatage du rang (1er, 2e, 3e...)
  const formaterRang = (rang) => {
    if (!rang) return '-';
    return rang === 1 ? '1er' : `${rang}e`;
  };

  // Couleur dynamique du badge selon la moyenne (/10 ou /20)
  const getBadgeMoyenne = (moyenne) => {
    if (moyenne >= 10) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (moyenne >= 8) return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  return (
    <div className="p-4 sm:p-6 bg-slate-50 min-h-screen">
      {/* En-tête de la classe */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Elèves et Résultats de la classe</h2>
          <p className="text-sm text-slate-500">Effectif total : <span className="font-semibold text-slate-700">{effectif} élèves</span></p>
        </div>
      </div>

      {/* Grille responsive : 1 colonne sur mobile, 2 sur tablette, 3 sur grand écran */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {eleves.map((eleve) => (
          <div
            key={eleve.matricule}
            className="bg-white rounded-xl border border-slate-900 shadow-sm hover:shadow-md transition-shadow duration-200 p-4 flex flex-col justify-between"
          >
            {/* Haut de la carte : Nom complet + Rang */}
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 leading-tight">
                  {eleve.prenom} <span className="uppercase">{eleve.nom}</span>
                </h3>
                <span className="inline-block mt-1 text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                  Matricule : <span className="font-bold text-gray-900">
                  {eleve.matricule}
                </span>
                </span>
              </div>
              <div className="text-xs text-slate-600">
                <span className="block text-gray-600 text-[11px]">Contact parent</span>
                <span className="font-medium text-gray-800">
                  {eleve.contact || 'Non renseigné'}
                </span>
              </div>
            </div>

            {/* Séparateur */}
            <hr className="border-green-900 my-2" />

            {/* Bas de la carte : Contact + Moyenne */}
            <div className="flex items-center justify-around p-3 rounded-md border bg-green-100/40">
              <div  className="block text-slate-600 text-[16px] mb-0.5">
                <span>Moyenne</span>
                <span
                  className="inline-block text-sm font-bold px-2.5 py-0.5 ">
                  {Number(eleve.moyenne_10).toFixed(2)}
                </span>
              </div>
              <div className="block text-slate-600 text-[16px] mb-0.5">
                <span>Rang</span>
                <span
                  className="inline-block text-sm font-bold px-2.5 py-0.5 ">
                  {formaterRang(eleve.rang)} / {effectif}
                </span>
                 
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
