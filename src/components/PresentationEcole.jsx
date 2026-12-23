import React, { useState } from 'react';
import { CardStatistiques } from "./CardStatistiques.jsx"

export const PresentationEcole = ({eleves}) => {
  const [photoActive, setPhotoActive] = useState(null);

  const trimestres = [
    {
      titre: "Premier trimestre",
      description: "Un suivi rigoureux du CI au CM2 pour préparer chaque élève avec succès aux examens nationaux (CFEE / Entrée en 6e).",
      icone: (
        <svg className="w-6 h-6 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      ),
    },
    {
      titre: "Deuxième trimestre",
      description: "Une formation intégrale inspirée des valeurs de l'Évangile : respect, solidarité, partage et accueil de tous.",
      icone: (
        <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
    },
    {
      titre: "Troisième trimestre",
      description: "Des salles de classe aérées, des effectifs maîtrisés et une équipe pédagogique attentive à l'épanouissement de chaque enfant.",
      icone: (
        <svg className="w-6 h-6 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
  ];

  const valeurs = [
    {
      titre: "Excellence Académique",
      description: "Un suivi rigoureux du CI au CM2 pour préparer chaque élève avec succès aux examens nationaux (CFEE / Entrée en 6e).",
      icone: (
        <svg className="w-6 h-6 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      ),
    },
    {
      titre: "Éducation Humaine & Spirituelle",
      description: "Une formation intégrale inspirée des valeurs de l'Évangile : respect, solidarité, partage et accueil de tous.",
      icone: (
        <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
    },
    {
      titre: "Cadre Sain & Sécurisé",
      description: "Des salles de classe aérées, des effectifs maîtrisés et une équipe pédagogique attentive à l'épanouissement de chaque enfant.",
      icone: (
        <svg className="w-6 h-6 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
  ];

  // Remplacez ces chemins par les vraies photos de votre établissement (ex: /images/classe.jpg)
  const galeriePhotos = [
    {
      id: 1,
      titre: "Les salles de classe",
      description: "Des espaces lumineux et équipés favorisant la concentration.",
      url: "taureau.ico",
      categorie: "Infrastructures",
    },
    {
      id: 2,
      titre: "Apprentissage & Lecture",
      description: "Accompagnement personnalisé dès le CI et le CP.",
      url: "/jeanbaptiste.jpeg",
      categorie: "Pédagogie",
    },
    {
      id: 3,
      titre: "La cour de récréation",
      description: "Un espace sécurisé et ombragé pour la détente et le jeu.",
      url: "/drapeau-logo.png",
      categorie: "Vie scolaire",
    },
    {
      id: 4,
      titre: "Activités culturelles & Éveil",
      description: "Développement des talents artistiques et de l'esprit d'équipe.",
      url: "/ibou.jpeg",
      categorie: "Éveil",
    },
  ];

  return (
    <section className="bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* En-tête & Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Colonne Texte */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              Enseignement Catholique • Du CI au CM2
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight">
              École Privée Catholique <br />
              <span className="text-blue-900">Saint-Thomas d'Aquin</span>
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed">
              Éduquer l'esprit et former le cœur. Depuis plus de 30 ans, notre établissement accompagne chaque enfant sur le chemin de la réussite scolaire, de la discipline et des valeurs humaines universelles, dans un environnement bienveillant ouvert à tous.
            </p>

            {/* Boutons d'action */}
            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="#inscriptions"
                className="px-6 py-3 rounded-lg bg-blue-900 text-white font-semibold shadow-sm hover:bg-blue-800 transition-colors"
              >
                Demander une inscription
              </a>
              <a
                href="#projet-educatif"
                className="px-6 py-3 rounded-lg bg-white text-slate-800 font-semibold border border-slate-300 hover:bg-slate-100 transition-colors"
              >
                Découvrir notre projet
              </a>
            </div>

            {/* Chiffres clés */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-blue-900">98%</p>
                <p className="text-sm text-slate-600">Réussite au CFEE</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-blue-900">6</p>
                <p className="text-sm text-slate-600">Niveaux (CI à CM2)</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-blue-900">~35</p>
                <p className="text-sm text-slate-600">Élèves max / classe</p>
              </div>
            </div>
          </div>

          {/* Colonne Visuelle / Carte de présentation */}
          <div className="lg:col-span-5">
            <div className="relative bg-white p-4 rounded-2xl shadow-lg border border-slate-100">
              {/* Emplacement Photo de l'école */}
              <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 flex flex-col items-center justify-center text-white p-8 text-center relative overflow-hidden">
                <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mb-4">
                  {/* Symbole Croix stylisée */}
                  <svg className="w-8 h-8 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v18m-6-12h12" />
                  </svg>
                </div>
                <p className="font-serif italic text-xl text-amber-200">
                  « Foi, Savoir et Discipline »
                </p>
                <p className="text-xs text-blue-200 mt-2 uppercase tracking-wider">
                  Devise de l'établissement
                </p>
              </div>

              {/* Encart Mot de la Direction */}
              <div className="mt-4 p-4 bg-amber-50/70 rounded-xl border border-amber-100">
                <p className="text-sm text-slate-700 italic">
                  « Notre mission est de révéler les talents de chaque enfant en alliant exigence intellectuelle et écoute attentive. »
                </p>
                <p className="text-xs font-semibold text-slate-900 mt-2">
                  — La Direction de l'École
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Statistique année en cours */}
        {/* Section Nos 3 Piliers */}
        <div id="projet-educatif" className="mt-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Les Statistiques des compositions de l'année en cours
            </h2>
            <p className="text-slate-600 mt-2">
              Un accompagnement complet pour bâtir des bases solides dès le plus jeune âge.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {trimestres.map((valeur, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center mb-4">
                  {valeur.icone}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {valeur.titre}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {valeur.description}
                  <CardStatistiques eleves={eleves} />
                </p>
              </div>
            ))}
          </div>
        </div>
        {/* Section Nos 3 Piliers */}
        <div id="projet-educatif" className="mt-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Les piliers de notre pédagogie
            </h2>
            <p className="text-slate-600 mt-2">
              Un accompagnement complet pour bâtir des bases solides dès le plus jeune âge.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {valeurs.map((valeur, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center mb-4">
                  {valeur.icone}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {valeur.titre}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {valeur.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Section Galerie Photos */}
        <div id="galerie" className="mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-sm font-semibold text-amber-600 uppercase tracking-wider">
                Vie de l'établissement
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                L'école en images
              </h2>
            </div>
            <p className="text-sm text-slate-500">
              Cliquez sur une photo pour l'agrandir
            </p>
          </div>

          {/* Grille des photos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {galeriePhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setPhotoActive(photo)}
                className="group cursor-pointer bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
                  <img
                    src={photo.url}
                    alt={photo.titre}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-blue-950/80 backdrop-blur-sm text-white text-xs font-medium">
                    {photo.categorie}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="font-bold text-slate-900 group-hover:text-blue-900 transition-colors">
                    {photo.titre}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                    {photo.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Lightbox (Modale d'agrandissement au clic) */}
          {photoActive && (
            <div
              onClick={() => setPhotoActive(null)}
              className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl"
              >
                <div className="relative aspect-[16/10] bg-slate-900">
                  <img
                    src={photoActive.url}
                    alt={photoActive.titre}
                    className="w-full h-full object-contain"
                  />
                  <button
                    onClick={() => setPhotoActive(null)}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center font-bold hover:bg-white shadow"
                    aria-label="Fermer"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {photoActive.titre}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {photoActive.description}
                    </p>
                  </div>
                  <span className="self-start sm:self-center px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-semibold">
                    {photoActive.categorie}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>


      </div>
    </section>
  );
};
