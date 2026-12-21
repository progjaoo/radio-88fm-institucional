import { useMemo, useState } from 'react';
import { Download, Mail, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ADVERTISING_CONTACT, MEDIA_KIT } from '@/config/advertising';
import { useProgramming } from '@/services/programming/ProgrammingProvider';
import { Analytics } from '@/services/analytics/analytics';
import { InquiryForm } from '@/components/commercial/InquiryForm';
import { ProgramCarousel } from '@/components/commercial/ProgramCarousel';
import type { CommercialInquiry } from '@/services/commercial/contracts';
import mediaKitCover from '@/assets/anuncie/midia-kit-capa.jpg';
import headquarters from '@/assets/anuncie/sede-radio88.jpg';
import betinho from '@/assets/locutores-atual/betinho.png';
import leticia from '@/assets/locutores-atual/leticia.png';
import luciana from '@/assets/locutores-atual/lualves.png';
import dario from '@/assets/locutores-atual/dario.png';
import uelison from '@/assets/locutores-atual/uelison.png';
import './Anuncie.css';

const formats = [
  { id: 'radio_spot', label: 'Rádio', title: 'Sua marca no ar.', text: 'Converse sobre inserções ao longo da programação e sobre o período ideal para sua campanha.', image: betinho },
  { id: 'digital', label: 'Digital', title: 'A conversa continua em outros canais.', text: 'Explore possibilidades no site e nos canais digitais da rádio, conforme a disponibilidade comercial.', image: leticia },
  { id: 'studio_tv', label: 'TVs do estúdio', title: 'Sua campanha dentro do estúdio.', text: 'Consulte a exposição da sua marca nas TVs do estúdio. Formatos e condições serão definidos na proposta.', image: dario },
  { id: 'program_sponsorship', label: 'Patrocínio', title: 'Um programa perto da sua marca.', text: 'Escolha um contexto editorial e avalie oportunidades de patrocínio com a equipe.', image: luciana },
  { id: 'custom', label: 'Personalizados', title: 'Uma ideia feita para o seu projeto.', text: 'Apresente o evento ou a ação que você quer realizar. Nossa equipe avalia a viabilidade.', image: uelison },
] as const;

export default function Anuncie() {
  const { snapshot, status } = useProgramming();
  const [period, setPeriod] = useState('week');
  const [interest, setInterest] = useState<{ programId: string | null; format: CommercialInquiry['campaign']['format']; revision: number }>({ programId: null, format: null, revision: 0 });
  const programs = useMemo(() => snapshot?.programs.filter(program => snapshot.slots.some(slot => slot.programId === program.id && (period === 'week' ? slot.weekday >= 1 && slot.weekday <= 5 : slot.weekday === 0 || slot.weekday === 6))) ?? [], [snapshot, period]);
  function choose(programId: string | null, format: CommercialInquiry['campaign']['format']) {
    setInterest(old => ({ programId, format, revision: old.revision + 1 }));
    document.getElementById('proposta')?.scrollIntoView({ behavior: 'auto' });
  }
  return <div className="commercial-page">
    <section className="commercial-hero" aria-labelledby="commercial-title"><div className="commercial-wrap commercial-hero-grid"><div><p className="commercial-eyebrow">Anuncie na Rádio 88 FM</p><h1 id="commercial-title">Sua marca no rádio,<br />no estúdio e no digital.</h1><p>Converse com quem faz parte da rotina do Sul Fluminense.</p><Button asChild><a href="#proposta">Pedir proposta</a></Button></div><div className="commercial-hero-photo"><img src={betinho} width={650} height={650} alt="Betinho Albertassi, apresentador da Rádio 88 FM" fetchPriority="high" /><span>Fato Popular · Rádio 88 FM</span></div></div></section>
    <section className="commercial-wrap commercial-intro"><img src={headquarters} width={960} height={640} alt="Sede da Rádio 88 FM" loading="lazy" /><div><p className="commercial-eyebrow">Conexão com a região</p><h2>Uma marca que faz parte da conversa.</h2><p>Jornalismo, música e encontros que acompanham diferentes momentos do dia. Encontre o contexto certo para apresentar sua empresa.</p><a href="#programas" className="commercial-text-link">Conhecer os programas</a></div></section>
    <section id="formatos" className="commercial-wrap commercial-section"><h2>Formas de anunciar</h2><Tabs defaultValue="radio_spot"><TabsList className="commercial-format-tabs" aria-label="Formatos comerciais">{formats.map(format => <TabsTrigger key={format.id} value={format.id}>{format.label}</TabsTrigger>)}</TabsList>{formats.map(format => <TabsContent key={format.id} value={format.id} className="commercial-format-panel"><img src={format.image} width={600} height={340} alt="" loading="lazy" /><div><h3>{format.title}</h3><p>{format.text}</p><Button variant="outline" onClick={() => choose(null, format.id)}>Pedir proposta</Button></div></TabsContent>)}</Tabs></section>
    <section id="programas" className="commercial-program-section"><div className="commercial-wrap"><h2>Sua marca na programação da 88.</h2><p>Conheça os programas e encontre o contexto certo para sua campanha.</p><Tabs value={period} onValueChange={setPeriod}><TabsList aria-label="Período da programação" className="commercial-period"><TabsTrigger value="week">Segunda a sexta</TabsTrigger><TabsTrigger value="weekend">Fim de semana</TabsTrigger></TabsList></Tabs>
      {programs.length ? <ProgramCarousel key={period} programs={programs} slots={snapshot?.slots ?? []} onChoose={id => choose(id, 'program_sponsorship')} /> : <div className="commercial-empty" role="status"><p>{status === 'loading' ? 'Carregando a programação…' : 'A programação está indisponível no momento. O Comercial pode orientar sua escolha.'}</p><Button variant="outline" onClick={() => choose(null, null)}>Conversar sobre programas</Button></div>}
      <p className="commercial-caption">Horários editoriais não representam disponibilidade de espaço publicitário. Consulte as condições com o Comercial.</p>
    </div></section>
    <section className="commercial-wrap commercial-section"><h2>Uma proposta que começa pelo seu objetivo.</h2><div className="commercial-steps">{[['Apresente sua ideia', 'Conte o que sua empresa quer divulgar e em quais cidades.'], ['Escolha o contexto', 'Veja programas, formatos e períodos com a equipe.'], ['Combine as entregas', 'Receba uma proposta com investimento e condições.']].map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section id="proposta" className="commercial-lead-zone"><div className="commercial-wrap commercial-lead-grid"><div><p className="commercial-eyebrow">Fale com o Comercial</p><h2>Vamos planejar sua presença na 88?</h2><p>Conte um pouco sobre sua empresa. Você não precisa ter conta para pedir uma proposta.</p><div className="commercial-contact-links"><a href={`mailto:${ADVERTISING_CONTACT.email}`}><Mail size={18} aria-hidden="true" />{ADVERTISING_CONTACT.email}</a><a href={ADVERTISING_CONTACT.whatsappUrl} onClick={() => Analytics.track("whatsapp_click", {location:"anuncie_contact",current_page:"/anuncie"})} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true" />WhatsApp {ADVERTISING_CONTACT.phoneLabel}<span className="sr-only"> (nova aba)</span></a></div></div><InquiryForm interest={interest} programs={snapshot?.programs ?? []} /></div></section>
    <section id="midia-kit" className="commercial-wrap commercial-kit"><img src={mediaKitCover} width={1200} height={675} alt="Capa do mídia kit da Rádio 88 FM" loading="lazy" /><div><h2>Leve a 88 para a sua próxima reunião.</h2><p>Conheça a rádio, a estrutura e as praças apresentadas no nosso mídia kit.</p><Button asChild><a href={MEDIA_KIT.path} download={MEDIA_KIT.filename}><Download size={18} aria-hidden="true" />Baixar mídia kit</a></Button><p className="commercial-caption">PDF · {MEDIA_KIT.pages} páginas · {MEDIA_KIT.sizeLabel} · sem cadastro</p></div></section>
    <section id="privacidade-comercial" className="commercial-wrap commercial-privacy"><details><summary>Privacidade comercial</summary><p>A Rádio 88 FM veicula comerciais de empresas que pagam para anunciar na rádio. Dados de propostas são usados para atendimento comercial, sem vincular cadastros de ouvintes ou autorizar campanhas por e-mail.</p><p>Novidades exigem consentimento específico, confirmação de e-mail e vínculo de anunciante ativo validado pelo Comercial. Pedir uma proposta não garante a ativação desse canal.</p><p>Responsável: CNPJ 31.232.747/0001-07. Para dúvidas ou pedidos sobre dados: <a href={`mailto:${ADVERTISING_CONTACT.email}`}>{ADVERTISING_CONTACT.email}</a>. Consulte também a <a href="/privacidade">política de privacidade da rádio</a>.</p></details></section>
  </div>;
}
