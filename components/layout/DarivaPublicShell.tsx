import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

export default function DarivaPublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="dr-public-app">
      <div className="dr-public-topline">DARIVA COMMUNITY COUNSELLING <span>·</span> PURPOSE, PEOPLE, PLANET <span>·</span> NAMIBIA</div>
      <header className="dr-public-header">
        <Link href="/" className="dr-public-brand" aria-label="Dariva home">
          <img src="/dariva-logo.svg" alt="Dariva.co — Purpose, People, Planet" />
        </Link>
        <nav aria-label="Primary navigation">
          <Link href="/#programmes">Programmes</Link>
          <Link href="/opportunities">Opportunities</Link>
          <Link href="/news">News</Link>
          <Link href="/#partner">Partners</Link>
          <Link href="/portal">Learning hub</Link>
        </nav>
        <Link className="dr-public-cta" href="/apply">Apply for a place <ArrowUpRight size={15}/></Link>
      </header>
      {children}
      <footer className="dr-public-footer">
        <div className="dr-public-footer-main">
          <div className="dr-public-footer-brand">
            <img src="/dariva-logo.svg" alt="Dariva.co"/>
            <p>Practical mental wellness, community learning and pathways to opportunity across Namibia.</p>
          </div>
          <div><b>Explore</b><Link href="/#programmes">Programmes</Link><Link href="/opportunities">Youth opportunities</Link><Link href="/news">News & updates</Link><Link href="/portal">Learning hub</Link></div>
          <div><b>Get involved</b><Link href="/apply">Apply for a place</Link><Link href="/#partner">Partner with Dariva</Link><Link href="/#donate">Support the work</Link></div>
          <div><b>Contact</b><a href="mailto:dariva.co001@gmail.com"><Mail size={14}/> dariva.co001@gmail.com</a><a href="tel:+264813404364"><Phone size={14}/> +264 81 340 4364</a><span><MapPin size={14}/> Windhoek, Namibia</span></div>
        </div>
        <div className="dr-public-footer-bottom"><span>© 2027 Dariva Community Counselling. Dariva.co is our brand name.</span><span>PURPOSE · PEOPLE · PLANET</span></div>
        <p className="dr-public-disclaimer">Dariva provides education and non-clinical mental wellness coaching, not therapy, diagnosis or emergency care. Coaches must work within their scope and refer people to qualified services when appropriate.</p>
      </footer>
    </div>
  );
}
