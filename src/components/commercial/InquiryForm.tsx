import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { commercialCaptureEnabled, inquirySchema, submitCommercialInquiry, type CommercialInquiry } from '@/services/commercial/contracts';

const formatLabels = { radio_spot: 'Inserções no rádio', program_sponsorship: 'Patrocínio de programa', digital: 'Canais digitais', studio_tv: 'TVs do estúdio', custom: 'Projeto personalizado' };
const empty = (): CommercialInquiry => ({ schemaVersion: 1, contact: { name: '', email: '', company: '', city: '', phone: null, role: null }, campaign: { programId: null, format: null, desiredPeriod: null, message: null }, preferences: { commercialUpdatesRequested: false }, privacyVersion: 'commercial-v1' });
export function InquiryForm({ interest, programs }: { interest: { programId: string | null; format: CommercialInquiry['campaign']['format']; revision: number }; programs: { id: string; name: string }[] }) {
  const [draft, setDraft] = useState(empty), [step, setStep] = useState(0), [error, setError] = useState(''), [busy, setBusy] = useState(false), [receipt, setReceipt] = useState('');
  const title = useRef<HTMLHeadingElement>(null), key = useRef(''), keyPayload = useRef(''), controller = useRef<AbortController>();
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (!interest.revision) return;
    setDraft(old => ({ ...old, campaign: { ...old.campaign, programId: interest.programId, format: interest.format } }));
    setStep(0); setReceipt(''); setError('');
  }, [interest]);
  const contact = (field: keyof CommercialInquiry['contact'], value: string | null) => setDraft(old => ({ ...old, contact: { ...old.contact, [field]: value } }));
  const campaign = (field: keyof CommercialInquiry['campaign'], value: string | null) => setDraft(old => ({ ...old, campaign: { ...old.campaign, [field]: value } }));
  const go = (value: number) => { setStep(value); setError(''); requestAnimationFrame(() => title.current?.focus()); };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    if (step < 2) { go(step + 1); return; }
    const parsed = inquirySchema.safeParse(draft);
    if (!parsed.success) { setError('Confira os dados de contato e da empresa.'); return; }
    if (!commercialCaptureEnabled) { setError('O formulário ainda não está disponível. Fale diretamente com o Comercial pelos contatos abaixo.'); return; }
    const payload = JSON.stringify(parsed.data);
    if (payload !== keyPayload.current) { key.current = crypto.randomUUID(); keyPayload.current = payload; }
    controller.current = new AbortController(); setBusy(true); setError('');
    try {
      const result = await submitCommercialInquiry(parsed.data, key.current, controller.current.signal);
      setReceipt(result.receipt); setDraft(empty()); requestAnimationFrame(() => title.current?.focus());
    } catch (cause) { if (!controller.current.signal.aborted) setError(cause instanceof Error ? cause.message : 'Não foi possível registrar a proposta.'); }
    finally { setBusy(false); }
  }
  const field = (label: string, name: keyof CommercialInquiry['contact'], type = 'text', optional = false, maxLength = 120) => <div className="commercial-field"><Label htmlFor={`commercial-${name}`}>{label}{optional ? ' (opcional)' : ''}</Label><Input id={"commercial-" + name} name={name} spellCheck={type === "email" ? false : undefined} type={type} required={!optional} minLength={optional ? undefined : 2} maxLength={maxLength} value={draft.contact[name] || ''} onChange={event => contact(name, event.target.value)} autoComplete={({ name: 'name', email: 'email', company: 'organization', city: 'address-level2', phone: 'tel' } as Record<string, string>)[name]} /></div>;
  return <form className="commercial-form" onSubmit={submit} aria-labelledby="commercial-form-title" aria-busy={busy}>
    <div className="commercial-form-head"><h3 id="commercial-form-title">Dados</h3><ol aria-label="Etapas da proposta">{['Contato', 'Empresa e campanha', 'Revisão'].map((label, i) => <li key={label} aria-current={step === i ? 'step' : undefined}><span>{i + 1}</span><span className="sr-only">{label}</span></li>)}</ol></div>
    {receipt ? <div role="status"><h4 ref={title} tabIndex={-1}>Pedido recebido</h4><p>Seu pedido foi registrado. Guarde o protocolo <strong>{receipt}</strong>.</p><Button type="button" variant="outline" onClick={() => { setReceipt(''); key.current = ''; keyPayload.current = ''; go(0); }}>Nova proposta</Button></div> : <>
      <h4 ref={title} tabIndex={-1}>{['Seu contato', 'Empresa e campanha', 'Revise sua proposta'][step]}</h4>
      <p className="commercial-caption">Campos sem indicação de opcional são obrigatórios.</p>
      {step === 0 && <div className="commercial-fields">{field('Nome completo', 'name')}{field('E-mail para retorno', 'email', 'email', false, 254)}{field('WhatsApp', 'phone', 'tel', true, 24)}<div className="commercial-field"><Label htmlFor="commercial-role">Você representa (opcional)</Label><Select value={draft.contact.role || 'none'} onValueChange={value => contact('role', value === 'none' ? null : value)}><SelectTrigger id="commercial-role"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">A definir</SelectItem><SelectItem value="advertiser">Anunciante</SelectItem><SelectItem value="agency">Agência</SelectItem><SelectItem value="exploring">Estou conhecendo</SelectItem></SelectContent></Select></div></div>}
      {step === 1 && <><div className="commercial-fields">{field('Empresa ou marca', 'company', 'text', false, 180)}{field('Cidade de interesse', 'city')}<div className="commercial-field"><Label htmlFor="commercial-program">Programa (opcional)</Label><Select value={draft.campaign.programId || 'none'} onValueChange={value => campaign('programId', value === 'none' ? null : value)}><SelectTrigger id="commercial-program"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">A definir com o Comercial</SelectItem>{programs.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select></div><div className="commercial-field"><Label htmlFor="commercial-format">Formato (opcional)</Label><Select value={draft.campaign.format || 'none'} onValueChange={value => campaign('format', value === 'none' ? null : value)}><SelectTrigger id="commercial-format"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">A definir com o Comercial</SelectItem>{Object.entries(formatLabels).map(([id, label]) => <SelectItem key={id} value={id}>{label}</SelectItem>)}</SelectContent></Select></div><div className="commercial-field"><Label htmlFor="commercial-period">Período desejado (opcional)</Label><Input id="commercial-period" maxLength={180} value={draft.campaign.desiredPeriod || ''} onChange={event => campaign('desiredPeriod', event.target.value)} /></div></div><div className="commercial-field"><Label htmlFor="commercial-message">O que você quer divulgar? (opcional)</Label><Textarea id="commercial-message" maxLength={2000} value={draft.campaign.message || ''} onChange={event => campaign('message', event.target.value)} /></div></>}
      {step === 2 && <><dl className="commercial-review">{[['Nome', draft.contact.name], ['E-mail', draft.contact.email], ['Empresa', draft.contact.company], ['Cidade', draft.contact.city], ['Programa', programs.find(p => p.id === draft.campaign.programId)?.name || 'A definir'], ['Formato', draft.campaign.format ? formatLabels[draft.campaign.format] : 'A definir'], ['Período', draft.campaign.desiredPeriod || 'A definir'], ['Contexto', draft.campaign.message || 'Não informado']].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="commercial-caption">Usaremos seus dados para atender este pedido, conforme a <a href="#privacidade-comercial">privacidade comercial</a>. O pedido não reserva horário nem inscreve você em novidades.</p><label className="commercial-optin"><input type="checkbox" checked={draft.preferences.commercialUpdatesRequested} onChange={event => setDraft(old => ({ ...old, preferences: { commercialUpdatesRequested: event.target.checked } }))} />Quero solicitar novidades comerciais por e-mail. A ativação depende de confirmação e vínculo de anunciante ativo validado pelo Comercial.</label></>}
      {error && <p role="alert" className="commercial-error">{error}</p>}
      {!commercialCaptureEnabled && <p className="commercial-caption">Captação em preparação. Nenhum dado será enviado neste ambiente; use o contato comercial para atendimento.</p>}
      <div className="commercial-form-actions">{step > 0 && <Button type="button" disabled={busy} variant="outline" onClick={() => go(step - 1)}>Voltar</Button>}<Button disabled={busy || (step === 2 && !commercialCaptureEnabled)}>{busy ? 'Registrando…' : step === 2 ? 'Pedir proposta' : 'Continuar'}</Button></div>
    </>}
  </form>;
}
