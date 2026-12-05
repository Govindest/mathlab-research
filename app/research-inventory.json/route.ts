import manifest from '@/content/manifest.json';

export const dynamic = 'force-static';

export function GET() {
  return Response.json(manifest);
}
