import { ArrowUpRight } from 'lucide-react';
import { SocialIcon } from './social-icon';

const styles = [
  { name: 'Kardashian', highlightId: '18113477243213731', accent: 'rose' },
  { name: 'Brasileiro', highlightId: '18113805044283358', accent: 'peach' },
  { name: 'Fox', highlightId: '18126765923063442', accent: 'berry' },
  { name: 'Clássico', highlightId: '18032791835878093', accent: 'sand' },
] as const;

export function LashStyles({ whatsapp }: { whatsapp: string }) {
  const guidance = whatsapp + '?text=' + encodeURIComponent('Oi, Luiza! Vi os estilos no site da Lua Lash e queria ajuda para escolher o que combina mais comigo.');
  return (
    <section className="lash-styles" id="estilos" aria-labelledby="lash-styles-title">
      <div className="lash-styles-inner">
        <header className="lash-styles-intro">
          <p className="eyebrow">TRABALHOS DA LUIZA</p>
          <h2 id="lash-styles-title">Encontre seu estilo de cílios</h2>
          <p>Compare os resultados nos Destaques da Lua Lash no Instagram. Se estiver em dúvida, a Luiza ajuda você a escolher.</p>
        </header>
        <ul className="lash-style-grid">
          {styles.map(({ name, highlightId, accent }, index) => (
            <li key={highlightId}>
              <a className="lash-style-card" data-accent={accent}
                href={`https://www.instagram.com/stories/highlights/${highlightId}/`}
                target="_blank" rel="noopener noreferrer"
                aria-label={`Ver o destaque ${name} no Instagram`}>
                <span className="lash-card-top" aria-hidden="true"><span>0{index + 1}</span><SocialIcon name="instagram" size={19} /></span>
                <h3>{name}</h3>
                <span className="lash-style-link">Ver destaque <ArrowUpRight size={15} aria-hidden="true" /></span>
              </a>
            </li>
          ))}
        </ul>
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
