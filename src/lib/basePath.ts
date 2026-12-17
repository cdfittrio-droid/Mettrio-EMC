import Constants from 'expo-constants';

// The app is deployed to a GitHub Pages *project* subpath (e.g. /Mettrio-EMC),
// configured via app.json's `expo.experiments.baseUrl`. Any fetch for a static
// asset under `public/` (not handled by expo-router's own navigation) must be
// prefixed with this same path, or it 404s under the subpath while working
// fine in local dev (where baseUrl is empty) — exactly the class of bug that
// broke this app's JS assets before experiments.baseUrl was added. Use this
// helper for every runtime fetch() of a public/ file and every raw image URL
// stored in content data (e.g. Study Library block.imageUrl).
export function getBasePath(): string {
  const configured = (Constants.expoConfig as any)?.experiments?.baseUrl;
  if (typeof configured === 'string' && configured.length > 0) {
    return configured.replace(/\/$/, '');
  }
  return '';
}

export function withBasePath(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const base = getBasePath();
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}
