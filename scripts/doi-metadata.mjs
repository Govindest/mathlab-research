export function doiMetadataUrl(url) {
  const doi = new URL(url);
  if (doi.hostname !== 'doi.org') return;
  const id = doi.pathname.slice(1);
  const directory = id.startsWith('10.5281/') ? 'https://api.datacite.org/dois/' : 'https://api.crossref.org/works/';
  return directory+id;
}
