// Le lien court /review (middleware.ts à la racine du projet).
import { describe, it, expect } from 'vitest';
import middleware, { config } from '../../middleware.ts';
import { BUSINESS } from '../../src/config/business.js';

const CIBLE = 'https://search.google.com/local/writereview?placeid=ChIJaWXrNF6m0a0RQpZFRfcvDbU';
const appel = (chemin, method = 'GET') =>
  middleware(new Request(`https://www.taxiqissi.be${chemin}`, { method }));

describe('/review', () => {
  it('redirige en 302 (jamais 301) vers la page « écrire un avis »', () => {
    const reponse = appel('/review');
    expect(reponse.status).toBe(302);
    expect(reponse.headers.get('location')).toBe(CIBLE);
  });

  it("prend l'adresse dans la configuration, pas en dur", () => {
    expect(BUSINESS.googleWriteReviewUrl).toBe(CIBLE);
    // Même fiche que le lien Maps des données structurées.
    expect(BUSINESS.googleMapsUrl).toContain('ChIJaWXrNF6m0a0RQpZFRfcvDbU');
  });

  it("n'est ni indexé ni mis en cache", () => {
    const reponse = appel('/review');
    expect(reponse.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(reponse.headers.get('cache-control')).toBe('no-store');
  });

  it('répond aussi à HEAD (curl -I) et à /review/', () => {
    expect(appel('/review', 'HEAD').status).toBe(302);
    expect(appel('/review/').headers.get('location')).toBe(CIBLE);
  });

  it('refuse les autres méthodes', () => {
    const reponse = appel('/review', 'POST');
    expect(reponse.status).toBe(405);
    expect(reponse.headers.get('allow')).toBe('GET, HEAD');
  });

  it('ne touche à aucune autre adresse, ni ne passe par une langue', () => {
    for (const chemin of ['/', '/nl/', '/fr/contact/', '/nl/review', '/fr/review/', '/reviews', '/review/x']) {
      expect(appel(chemin), chemin).toBeUndefined();
    }
  });

  it("n'est déclenché par Vercel que sur /review", () => {
    expect(config.matcher).toEqual(['/review', '/review/']);
  });
});
