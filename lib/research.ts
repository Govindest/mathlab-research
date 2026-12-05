import data from '@/content/manifest.json';
export type Project = (typeof data.projects)[number];
export type Registration = (typeof data.formal)[number];
export const { projects, open, formal } = data;
export const findProject = (slug: string) => projects.find((p) => p.slug === slug);
export const titleDate = (date: string) =>
  new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date));
export const route = (slug: string) => '/research/' + slug + '/';
export const sections = [
  ['Mathematical Discovery','/mathematics/'],['Scientific Discovery','/science/'],
  ['Research Catalogue','/catalogue/'],['Formal Verification','/verification/'],
  ['Publications','/publications/'],['Open Research','/open-research/'],
  ['Methodology','/methodology/'],['Timeline','/timeline/'],
  ['About','/about/'],['Contact','/contact/'],
] as const;
export function citation(p: Project) {
  const year = p.date.slice(0,4);
  const avoidsLatex = (value: string) => value.replace(/[{}]/g, '');
  const url = p.artifacts.find(a => a.kind === 'release')?.url ?? p.artifacts[0].url;
  // These entries use a project label; they do not assign a scholarly human byline.
  return '@misc{mathlab-' + p.slug + '-' + year + ',\n  title = {' + avoidsLatex(p.title) +
    '},\n  organization = {MathLab},\n  year = {' + year + '},\n  url = {' + url + '}\n}\n';
}
export const siteUrl = process.env.SITE_URL?.replace(/\/$/, '');
