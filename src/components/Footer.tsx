import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import TikTokIcon from "@/components/icons/TikTokIcon";
import logoHeaderColor from "@/assets/logoheadsvgcolor.svg";
import logoHeaderwhite from "@/assets/logoheadsvg.svg";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { AdvertisementPreference } from './HeaderAdvertisement';

const Footer = () => {
  const [isHovered, setIsHovered] = useState(false);
  const shouldReduceMotion = usePrefersReducedMotion();
  const socialLinks = [
    { icon: Facebook, href: "https://www.facebook.com/radio88oficial/", label: "Facebook" },
    { icon: Instagram, href: "https://www.instagram.com/radio88fm", label: "Instagram" },
    { icon: Youtube, href: "https://www.youtube.com/@radio88oficial", label: "YouTube" },
    { icon: TikTokIcon, href: "https://www.tiktok.com/@radio88fm", label: "TikTok" },
  ];

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  };
  
  return (
    <footer className="bg-radio-dark text-primary-foreground">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo & About */}
          <div>
            <button
              type="button"
              onClick={scrollToTop}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="mb-4 inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-radio-blue focus-visible:ring-offset-2 focus-visible:ring-offset-radio-dark"
              aria-label="Voltar ao topo da página"
            >
              <img
                src={isHovered ? logoHeaderColor : logoHeaderwhite}
                alt="Rádio 88 FM"
                className={`h-16 w-16 object-contain transition-all duration-300 ${!isHovered ? "invert brightness-0" : ""}`}
              />
            </button>

          
            <p className="text-sm text-muted-foreground leading-relaxed">
              A Rádio que toca o som do céu! Desde 1994 levando amor e paz através da música e da palavra.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-lg font-bold mb-4 text-radio-blue">CONTATO</h3>
            <div className="space-y-3 text-sm">
              <a
                href="https://www.google.com/maps?q=Rua+Moacyr+de+Paula+Lobo,+104,+Limoeiro+-+Volta+Redonda+-+RJ"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 hover:text-primary transition-colors"
              >
                <MapPin size={16} className="mt-0.5 shrink-0" />
                Rua Moacyr de Paula Lobo, 104, Limoeiro – Volta Redonda – RJ
              </a>
              <div className="flex items-center gap-2">
                <Phone size={16} className="shrink-0" />
                <span>Dep. Comercial: (24) 3338-8820</span>
              </div>
              <a href="mailto:comercialvpd@gmail.com" className="flex items-center gap-2 hover:text-primary transition-colors">
                <Mail size={16} className="shrink-0" />
                comercialvpd@gmail.com
              </a>
              <div className="flex items-center gap-2">
                <Phone size={16} className="shrink-0" />
                <span>Atendimento: (24) 3338-8820 / 99868-0088</span>
              </div>
              <a href="https://wa.me/5524998680088" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary transition-colors">
                <Phone size={16} className="shrink-0" />
                WhatsApp: (24) 99868-0088
              </a>
              <a href="mailto:producao88fm@gmail.com" className="flex items-center gap-2 hover:text-primary transition-colors">
                <Mail size={16} className="shrink-0" />
                producao88fm@gmail.com
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-display text-lg font-bold mb-4 text-radio-blue">REDES SOCIAIS</h3>
            <div className="flex flex-col gap-3 text-sm">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-white"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-radio-blue transition-all duration-300 group-hover:scale-110 group-hover:bg-radio-brand-blue group-hover:text-white">
                    <Icon size={16} />
                  </span>
                  <span>{label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-muted/20 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Rádio 88 FM - Todos os direitos reservados.
        <nav aria-label="Ouvinte e privacidade" className="mt-1 flex flex-wrap justify-center gap-x-4">
          {[['/promocoes', 'Promoções'], ['/minhas-inscricoes', 'Minhas inscrições'], ['/privacidade', 'Política de Privacidade']].map(([to, label]) => <Link key={to} to={to} className="flex min-h-11 items-center px-3 text-xs text-white/75 underline underline-offset-4 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-radio-blue">{label}</Link>)}
        </nav>
        <AdvertisementPreference />
      </div>
    </footer>
  );
};

export default Footer;
