import { ArrowUpRight } from 'lucide-react';
import { SocialIcon } from './social-icon';
import { LashIllustration } from './lash-illustration';

const styles = [
  { name: 'Kardashian', serviceId: 'efeito-kardashian', highlightId: '18113477243213731', accent: 'rose' },
  { name: 'Brasileiro', serviceId: 'volume-brasileiro', highlightId: '18113805044283358', accent: 'peach' },
  { name: 'Fox', serviceId: 'efeito-fox', highlightId: '18126765923063442', accent: 'berry' },
  { name: 'Clássico', serviceId: 'efeito-classico', highlightId: '18032791835878093', accent: 'sand' },
] as const;

export function LashStyles({ whatsapp, activeServiceIds, onSelect, disabled }: {
  whatsapp: string;
  activeServiceIds: string[];
  onSelect: (id: string) => void;
  disabled: boolean;
}) {
  const guidance = whatsapp + '?text=' + encodeURIComponent('Oi, Luiza! Vi os estilos no site da Lua Lash e queria ajuda para escolher o que combina mais comigo.');
  return (
    <section className="lash-styles" id="estilos" aria-labelledby="lash-styles-title">
      <div className="lash-styles-inner">
        <header className="lash-styles-intro">
          <p className="eyebrow">TRABALHOS DA LUIZA</p>
          <h2 id="lash-styles-title">Encontre seu estilo de cílios</h2>
          <p>Compare os estilos e veja mais exemplos nos Destaques da Lua Lash. Se estiver em dúvida, a Luiza ajuda você a escolher.</p>
        </header>
        <ul className="lash-style-grid">
          {styles.map(({ name, serviceId, highlightId, accent }, index) => (
            <li key={highlightId}>
              <div className="lash-style-card" data-accent={accent}>
                <span className="lash-card-top" aria-hidden="true"><span>0{index + 1}</span><SocialIcon name="instagram" size={19} /></span>
                <h3>{name}</h3>
                <LashIllustration accent={accent} />
                <a className="lash-style-link" href={`https://www.instagram.com/stories/highlights/${highlightId}/`}
                  target="_blank" rel="noopener noreferrer" aria-label={`Ver o destaque ${name} no Instagram`}>
                  Ver destaque <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                {activeServiceIds.includes(serviceId) && <button type="button" className="lash-style-select" disabled={disabled}
                  aria-label={`Escolher ${name} na agenda`} onClick={() => onSelect(serviceId)}>Escolher na agenda</button>}
              </div>
            </li>
          ))}
        </ul>
        <p className="lash-drawing-note">Ilustrações de referência, não fotos de resultados. O efeito pode variar conforme o formato dos olhos e os cílios naturais.</p>
        <div className="lash-style-actions">
          <a className="lash-guidance" href={guidance} target="_blank" rel="noopener noreferrer">
            <SocialIcon name="whatsapp" size={18} /> Pedir ajuda para escolher
          </a>
          <a className="lash-style-book" href="#agendar">Solicitar agendamento</a>
        </div>
      </div>
    </section>
  );
}
