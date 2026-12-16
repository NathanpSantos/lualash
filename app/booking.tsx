'use client';
import { useEffect,useRef,useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CalendarDays,MapPin,Clock3,Check,ChevronLeft,ChevronRight,ShieldCheck, List, ArrowUpRight, Copy } from 'lucide-react';
import { SocialIcon } from './social-icon';
import { LashStyles } from './lash-styles';

type Slot={minute:number;label:string};
type Service={id:string;category:string;name:string;description:string;duration:number;priceCents:number|null};
type Availability={date:string;slots:Slot[];service:Service};
const money=(cents:number|null)=>cents===null?'Valor sob consulta':new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);
const daySP=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const addDays=(date:string,days:number)=>{const x=new Date(date+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+days);return x.toISOString().slice(0,10)};
const pretty=(date:string,options:Intl.DateTimeFormatOptions)=>new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',...options}).format(new Date(date+'T12:00:00Z'));
const displayTime=(m:number)=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
type Result<T> = { status: 'ready'; value: T } | { status: 'error' };
type Receipt = { id: string; date: string; minute: number; service: string; status: 'pending' };
const instagram = 'https://www.instagram.com/luaa_lashh/';
const whatsapp = 'https://wa.me/5511920016687';
const whatsappCatalog = 'https://wa.me/c/5511920016687';
const localLabel = { espaco: 'Espaço da Luiza', domicilio: 'No meu endereço' };

export default function Booking() {
 const [catalog, setCatalog] = useState<{ attempt: number; result: Result<Service[]> }>();
 const [catalogAttempt, setCatalogAttempt] = useState(0);
 const [preferredService, setPreferredService] = useState('base-extension');
 const [date, setDate] = useState(daySP);
 const [refreshToken, setRefreshToken] = useState(0);
 const [lookup, setLookup] = useState<{ key: string; result: Result<Availability> }>();
 const [selection, setSelection] = useState<{ key: string; minute: number }>();
 const [mode, setMode] = useState<'espaco' | 'domicilio'>('espaco');
 const [name, setName] = useState('');
 const [phone, setPhone] = useState('');
 const [neighborhood, setNeighborhood] = useState('');
 const [submitting, setSubmitting] = useState(false);
 const [error, setError] = useState('');
 const [success, setSuccess] = useState<Receipt | null>(null);
 const [copyStatus, setCopyStatus] = useState('');
 const receiptHeading = useRef<HTMLHeadingElement>(null);
 const errorBanner = useRef<HTMLParagraphElement>(null);
 const catalogResult = catalog?.attempt === catalogAttempt ? catalog.result : undefined;
 const services = catalogResult?.status === 'ready' ? catalogResult.value : [];
 const selectedService = services.find(s => s.id === preferredService) ?? services[0];
 const serviceId = selectedService?.id;
 const max = addDays(daySP(), 45);
 const key = JSON.stringify([date, serviceId, refreshToken]);
 const availability = lookup?.key === key ? lookup.result : undefined;
 const data = availability?.status === 'ready' ? availability.value : undefined;
 const minute = selection?.key === key && data?.slots.some(s => s.minute === selection.minute) ? selection.minute : null;

 useEffect(() => {
  const controller = new AbortController();
  (async () => {
   try {
    const response = await fetch('/api/services', { cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw new Error('catalog');
    const { services }: { services: Service[] } = await response.json();
    if (!Array.isArray(services)) throw new Error('catalog');
    if (!controller.signal.aborted) setCatalog({ attempt: catalogAttempt, result: { status: 'ready', value: services } });
   } catch {
    if (!controller.signal.aborted) setCatalog({ attempt: catalogAttempt, result: { status: 'error' } });
   }
  })();
  return () => controller.abort();
 }, [catalogAttempt]);

 useEffect(() => {
  if (!serviceId) return;
  const controller = new AbortController();
  (async () => {
   try {
    const params = new URLSearchParams({ date, service: serviceId });
    const response = await fetch('/api/availability?' + params, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw new Error('availability');
    const value: Availability = await response.json();
    if (!Array.isArray(value.slots) || value.date !== date || value.service?.id !== serviceId) throw new Error('availability');
    if (!controller.signal.aborted) setLookup({ key, result: { status: 'ready', value } });
   } catch {
    if (!controller.signal.aborted) setLookup({ key, result: { status: 'error' } });
   }
  })();
  return () => controller.abort();
 }, [date, key, serviceId]);

 useEffect(() => {
  if (success) receiptHeading.current?.focus();
 }, [success]);
 useEffect(() => {
  if (error) errorBanner.current?.focus();
 }, [error]);

 function changeDate(next: string) {
  if (submitting || !next || next < daySP() || next > max) return;
  if (next === date) return;
  setDate(next); setSelection(undefined); setError(''); setRefreshToken(x => x + 1);
 }
 function chooseService(id: string) {
  if (submitting) return;
  if (id !== serviceId) {
   setPreferredService(id); setSelection(undefined); setError(''); setRefreshToken(x => x + 1);
  }
  document.getElementById('agendar')?.scrollIntoView();
 }
 async function submit(event: React.FormEvent) {
  event.preventDefault();
  if (minute === null || !serviceId || submitting) return;
  setSubmitting(true); setError('');
  try {
   const response = await fetch('/api/book', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, minute, serviceId, mode, name, phone, neighborhood: mode === 'domicilio' ? neighborhood : '', website: '' })
   });
   if (response.status === 409) {
    setSelection(undefined);
    setRefreshToken(x => x + 1);
    setError('Não foi possível reservar este horário. Escolha outro na lista atualizada. Seus dados continuam preenchidos.');
    return;
   }
   if (response.status >= 500) throw new Error();
   const result = await response.json();
   if (!response.ok) {
    setError(typeof result.error === 'string' ? result.error : 'Não foi possível enviar o pedido. Revise os dados e tente novamente.');
    return;
   }
   if (result.status !== 'pending' || typeof result.id !== 'string') throw new Error();
   setSuccess(result);
  } catch {
   setError('Não conseguimos verificar se o pedido foi recebido. Antes de enviar novamente, fale com a Luiza pelo WhatsApp.');
  } finally {
   setSubmitting(false);
  }
 }
 async function copyProtocol(id: string) {
  try {
   await navigator.clipboard.writeText(id);
   setCopyStatus('Protocolo copiado.');
  } catch {
   setCopyStatus('Não foi possível copiar. Você pode selecionar o protocolo acima.');
  }
 }
 function resetBooking() {
  setSuccess(null); setSelection(undefined); setName(''); setPhone(''); setNeighborhood('');
  setMode('espaco'); setCopyStatus(''); setError(''); setRefreshToken(x => x + 1);
 }
 return <div className="site-shell">
  <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header className="topbar"><Link className="brand" href="/" aria-label="Lua Lash — início"><span className="brand-moon">☾</span><span>Lua Lash</span></Link><a className="top-link" href="#agendar">Agendar horário</a></header>
  <main id="conteudo">
   <section className="hero"><div className="hero-inner"><div className="hero-copy"><p className="eyebrow">BELEZA DO OLHAR · GUARULHOS</p><h1>O seu olhar,<br/><em>no seu tempo.</em></h1><p className="hero-text">Extensão de cílios com a Luiza. Escolha um horário online, envie seu pedido e aguarde a confirmação pelo WhatsApp informado.</p><nav className="quick-actions social-hero" aria-label="Acesso rápido">
     <a className="hero-cta" href="#agendar"><CalendarDays size={19} aria-hidden="true"/> Agendar horário</a>
     <a className="quick-link quick-instagram" href={instagram} target="_blank" rel="noopener noreferrer"><SocialIcon name="instagram" size={19}/> Instagram <ArrowUpRight size={14} className="external-icon" aria-hidden="true"/></a>
     <a className="quick-link quick-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer"><SocialIcon name="whatsapp" size={19}/> WhatsApp <ArrowUpRight size={14} className="external-icon" aria-hidden="true"/></a>
     <div className="hero-text-links"><a className="procedures-link" href="#servicos"><List size={16} aria-hidden="true"/> Ver procedimentos</a><a className="procedures-link" href="#estilos">Ver estilos</a></div>
    </nav><p className="hero-detail"><MapPin size={16}/> Atendimento no espaço da Luiza ou no seu endereço</p></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><Image className="hero-logo" src="/logo-lua-lash.jpg" width={469} height={469} priority alt="Logo Lua Lash com lua, olho e cílios em tons rosé e dourado"/><span className="sparkle sparkle-one">✦</span><span className="sparkle sparkle-two">✧</span></div></div></section>
   <section className="catalog-section" id="servicos"><div className="section-intro"><p className="eyebrow">CATÁLOGO LUA LASH</p><h2>Escolha o seu procedimento</h2><p>Conheça as opções disponíveis, veja a duração e selecione o atendimento que combina com você.</p></div><div className="service-list">{services.length?services.map(service=><button key={service.id} type="button" className={'service-card'+(serviceId===service.id?' selected':'')} aria-pressed={serviceId===service.id} disabled={submitting} onClick={()=>chooseService(service.id)}><span className="service-top"><span className="service-category">{service.category}</span><span className="service-check" aria-hidden="true">{serviceId===service.id?'✓':'○'}</span></span><strong>{service.name}</strong><span className="service-description">{service.description}</span><span className="service-meta"><span>{service.duration} min</span><b>{money(service.priceCents)}</b></span></button>):catalogResult?.status==='error'?<div className="feedback-card"><p role="alert">Não foi possível carregar os procedimentos.</p><button type="button" className="text-button" onClick={()=>setCatalogAttempt(x=>x+1)}>Recarregar catálogo</button></div>:catalogResult?.status==='ready'?<p className="muted">Nenhum procedimento disponível online. Consulte a Luiza pelo WhatsApp.</p>:<p className="muted" role="status">Carregando catálogo…</p>}</div></section>
   <LashStyles whatsapp={whatsapp} activeServiceIds={services.map(s=>s.id)} onSelect={chooseService} disabled={submitting||Boolean(success)}/>
   <section className="booking-section" id="agendar"><div className="section-intro"><p className="eyebrow">AGENDAMENTO ONLINE</p><h2>Seu momento começa aqui</h2><p>Após escolher o procedimento, selecione data, horário e onde prefere ser atendida. A Luiza recebe o pedido na agenda dela e confirma a disponibilidade.</p></div>
   <div className="booking-layout">
    <div className="booking-card">
     {success ? <div className="success">
      <span className="success-icon" aria-hidden="true"><Check size={30}/></span>
      <p className="eyebrow">PEDIDO RECEBIDO · AGUARDANDO CONFIRMAÇÃO</p>
      <h3 ref={receiptHeading} tabIndex={-1}>Pedido de horário enviado</h3>
      <p>{success.service} · {pretty(success.date,{weekday:'long',day:'numeric',month:'long'})} às {displayTime(success.minute)}.</p>
      <div className="protocol"><span>Protocolo <strong>{success.id}</strong></span><button type="button" className="text-button" onClick={()=>copyProtocol(success.id)}><Copy size={16} aria-hidden="true"/>Copiar protocolo</button></div>
      <p className="copy-status" role="status">{copyStatus}</p>
      <div className="notice">O horário <strong>ainda não está confirmado</strong>. Aguarde o retorno da Luiza antes de se deslocar.</div>
      <div className="receipt-actions"><a href={whatsapp+'?text='+encodeURIComponent('Olá, Luiza! Gostaria de saber sobre meu pedido '+success.id+'.')} target="_blank" rel="noopener noreferrer"><SocialIcon name="whatsapp" size={15}/> Consultar pelo WhatsApp</a><button type="button" className="text-button" onClick={resetBooking}>Fazer outro pedido</button></div>
     </div>:
     <form onSubmit={submit} aria-busy={submitting}>
      <fieldset className="booking-fields" disabled={submitting}>
      <div className="selected-service"><span>Procedimento escolhido</span><strong>{selectedService?.name??'Selecione um procedimento'}</strong>{selectedService&&<small>{selectedService.duration} min · {money(selectedService.priceCents)}</small>}<a href="#servicos">Ver procedimentos</a></div>
      <div className="step-title"><span>01</span><div><h3>Escolha o dia</h3><p>Horários disponíveis nos próximos 45 dias</p></div></div>
      <div className="date-control"><button type="button" aria-label="Dia anterior" disabled={date<=daySP()} onClick={()=>changeDate(addDays(date,-1))}><ChevronLeft size={19}/></button><div><strong>{pretty(date,{weekday:'long'})}</strong><span>{pretty(date,{day:'numeric',month:'long',year:'numeric'})}</span></div><button type="button" aria-label="Próximo dia" disabled={date>=max} onClick={()=>changeDate(addDays(date,1))}><ChevronRight size={19}/></button></div>
      <label className="date-label" htmlFor="date">Ou selecione uma data</label><input className="date-input" type="date" id="date" min={daySP()} max={max} value={date} onChange={e=>changeDate(e.target.value)}/>
      <div className="step-title time-title"><span>02</span><div><h3 id="slot-title">Escolha o horário</h3><p>{selectedService ? selectedService.duration+' min · horário de Brasília' : 'O procedimento define a duração do atendimento'}</p></div></div>
      <div className="slots" role="group" aria-labelledby="slot-title">
       {!serviceId ? <p className="muted" role="status">Os horários aparecem quando um procedimento for carregado.</p>
        : !availability ? <p className="muted" role="status">Consultando horários…</p>
        : availability.status==='error' ? <div className="feedback-card"><p role="alert">Não foi possível consultar a agenda. Isso não quer dizer que o dia esteja lotado.</p><button type="button" className="text-button" onClick={()=>setRefreshToken(x=>x+1)}>Tentar novamente</button></div>
        : availability.value.slots.length ? availability.value.slots.map(s=><button type="button" key={s.minute} className={'slot'+(minute===s.minute?' selected':'')} aria-pressed={minute===s.minute} onClick={()=>{setSelection({key,minute:s.minute});setError('')}}>{s.label}</button>)
        : <div className="feedback-card"><p role="status">Sem horários livres nesta data.</p>{date<max&&<button type="button" className="text-button" onClick={()=>changeDate(addDays(date,1))}>Ver o próximo dia</button>}</div>}
      </div>
      <div className="step-title time-title"><span>03</span><div><h3>Onde será o atendimento?</h3><p>Escolha a opção que funciona para você</p></div></div>
      <div className="modes"><label className={'mode'+(mode==='espaco'?' selected':'')}><input type="radio" name="mode" checked={mode==='espaco'} onChange={()=>setMode('espaco')}/><strong>No espaço da Luiza</strong><small>Localização combinada após a confirmação</small></label><label className={'mode'+(mode==='domicilio'?' selected':'')}><input type="radio" name="mode" checked={mode==='domicilio'} onChange={()=>setMode('domicilio')}/><strong>No meu endereço</strong><small>Deslocamento sujeito à disponibilidade</small></label></div>
      <div className="step-title time-title"><span>04</span><div><h3>Seus dados</h3><p>Para a Luiza confirmar com você</p></div></div>
      <div className="fields"><label>Nome completo<input required maxLength={80} minLength={2} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Seu nome"/></label><label>WhatsApp com DDD<input required type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="(11) 99999-9999"/></label>{mode==='domicilio'&&<label>Bairro (opcional)<input maxLength={80} value={neighborhood} onChange={e=>setNeighborhood(e.target.value)} placeholder="Seu bairro em Guarulhos"/></label>}</div>
      {selectedService && <section className="request-summary" aria-label="Resumo do pedido">
       <h3>Resumo do pedido</h3>
       <dl><div><dt>Procedimento</dt><dd>{selectedService.name} · {selectedService.duration} min</dd></div><div><dt>Data e horário</dt><dd>{minute===null?'Selecione um horário':pretty(date,{day:'numeric',month:'short'})+' às '+displayTime(minute)}</dd></div><div><dt>Local</dt><dd>{localLabel[mode]}</dd></div><div><dt>Valor do procedimento</dt><dd>{money(selectedService.priceCents)}</dd></div></dl>
       {mode==='domicilio'&&<p>Combine os detalhes do deslocamento diretamente com a Luiza.</p>}
      </section>}
      {error&&<p className="error" role="alert" ref={errorBanner} tabIndex={-1}>{error}</p>}
      <button className="submit" type="submit" disabled={minute===null||submitting||!selectedService}>{submitting?'Enviando pedido…':'Solicitar agendamento'}</button><p className="fineprint"><ShieldCheck size={15} aria-hidden="true"/> Informe um WhatsApp válido para a Luiza retornar sobre este pedido.</p>
      </fieldset>
     </form>}
    </div>
    <aside className="aside"><div className="aside-panel"><span className="aside-icon"><Clock3 size={22}/></span><h3>Como funciona</h3><ol><li>Você escolhe o dia e horário livre.</li><li>A Luiza recebe seu pedido na agenda.</li><li>Ela confirma e combina os detalhes com você.</li></ol><p>O agendamento só está fechado depois da confirmação.</p></div><div className="aside-panel soft"><span className="aside-icon"><SocialIcon name="whatsapp" size={22}/></span><h3>Prefere conversar?</h3><p>Veja o catálogo ou tire suas dúvidas diretamente com a Luiza.</p><a href={whatsappCatalog} target="_blank" rel="noopener noreferrer">Ver catálogo no WhatsApp</a><a href={whatsapp} target="_blank" rel="noopener noreferrer">Falar com a Luiza</a></div></aside>
   </div></section>
   <section className="booking-faq" id="duvidas" aria-labelledby="faq-title">
    <div className="section-intro"><p className="eyebrow">ANTES DO ATENDIMENTO</p><h2 id="faq-title">Dúvidas frequentes</h2></div>
    <div className="faq-list">
     <details><summary>Recebi o protocolo. Meu horário está confirmado?</summary><p>Não. O protocolo mostra que o pedido chegou. Aguarde a confirmação da Luiza pelo contato que você informou.</p></details>
     <details><summary>Como funciona o atendimento em domicílio?</summary><p>Escolha a opção “No meu endereço” e, se quiser, informe seu bairro. A Luiza combina os detalhes com você, conforme a disponibilidade de deslocamento.</p></details>
     <details><summary>Preciso remarcar ou cancelar. O que eu faço?</summary><p><a href={whatsapp} target="_blank" rel="noopener noreferrer">Fale com a Luiza pelo WhatsApp</a> e tenha seu protocolo em mãos, se já tiver recebido um.</p></details>
    </div>
   </section>
   <section className="social-section" id="redes" aria-labelledby="social-title">
    <div className="social-intro">
     <p className="eyebrow">LUA LASH NAS REDES</p>
     <h2 id="social-title">Veja de perto o trabalho da Luiza</h2>
     <p>Conheça as publicações da Lua Lash ou fale direto com a Luiza para escolher seu procedimento.</p>
    </div>
    <div className="social-grid">
     <a className="social-card social-card-instagram" href={instagram} target="_blank" rel="noopener noreferrer">
      <span className="social-badge"><SocialIcon name="instagram" size={22}/></span><ArrowUpRight size={22} className="social-arrow" aria-hidden="true"/>
      <span className="social-platform">INSTAGRAM</span><strong>@luaa_lashh</strong><span className="social-description">Ver publicações e trabalhos da Lua Lash</span>
      <span className="social-action">Abrir Instagram <ArrowUpRight size={15} aria-hidden="true"/></span>
     </a>
     <a className="social-card social-card-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer">
      <span className="social-badge"><SocialIcon name="whatsapp" size={22}/></span><ArrowUpRight size={22} className="social-arrow" aria-hidden="true"/>
      <span className="social-platform">WHATSAPP</span><strong>Converse com a Luiza</strong><span className="social-description">Tire dúvidas sobre procedimentos e atendimento</span>
      <span className="social-action">Abrir WhatsApp <ArrowUpRight size={15} aria-hidden="true"/></span>
     </a>
    </div>
   </section>
  </main>
  <footer className="site-footer">
   <div><strong>Lua Lash</strong><span>Realçando sua beleza através do olhar ✨</span></div>
   <div><nav className="footer-social" aria-label="Redes sociais da Lua Lash">
    <a href={instagram} target="_blank" rel="noopener noreferrer"><SocialIcon name="instagram" size={18}/> Instagram</a>
    <a href={whatsapp} target="_blank" rel="noopener noreferrer"><SocialIcon name="whatsapp" size={18}/> WhatsApp</a>
   </nav><span>Guarulhos · São Paulo</span></div>
   <a className="admin-link" href="/admin">Área da Luiza</a>
  </footer>
 </div>
}
