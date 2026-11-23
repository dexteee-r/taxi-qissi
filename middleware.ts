// Lien court taxiqissi.be/review → page « écrire un avis » de la fiche Google.
//
// C'est un Vercel Routing Middleware, pas le middleware d'Astro : il vit à la
// racine du projet, hors de src/, et Vercel l'exécute avant de servir les
// fichiers statiques — uniquement pour les adresses du `matcher`.
//
// Pourquoi pas une simple règle `redirects` dans vercel.json : Vercel n'ajoute
// pas les en-têtes de vercel.json aux réponses de redirection (vérifié le
// 2026-11-23), or il faut ici X-Robots-Tag et Cache-Control. C'est aussi
// l'endroit où brancher un compteur de visites plus tard.
//
// Aucune donnée du visiteur n'est lue ni conservée (README, « Contrainte
// d'architecture ») : on ne regarde que l'adresse demandée.
import { BUSINESS } from './src/config/business.js';

export const config = {
  matcher: ['/review', '/review/'],
};

const CHEMINS = new Set(config.matcher);

export default function middleware(request: Request): Response | undefined {
  // Garde-fou si le matcher n'était pas appliqué : toute autre adresse
  // continue vers le site statique, sans rien changer.
  if (!CHEMINS.has(new URL(request.url).pathname)) return undefined;

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  // 302 et non 301 : un 301 est mémorisé par les navigateurs, et la fiche
  // Google (donc ce lien) peut encore changer.
  return new Response(null, {
    status: 302,
    headers: {
      Location: BUSINESS.googleWriteReviewUrl,
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    },
  });
}
