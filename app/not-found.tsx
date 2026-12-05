import { SectionHeader, TextLink } from '@/components/research';
export default function NotFound(){
  return <div className="shell interior"><SectionHeader kicker="MathLab" title="Page not found" description="This URL does not match a public research record."/><TextLink href="/catalogue/">Browse the catalogue</TextLink></div>;
}
