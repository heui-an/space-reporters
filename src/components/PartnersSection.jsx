import FadeIn from './FadeIn';
import defaultLogoDonga1 from '../assets/images/logo-dongascience.png';
import defaultLogoKolon from '../assets/images/logo-kolon.png';
import defaultLogoKari from '../assets/images/logo-kari.png';
import defaultLogoKai from '../assets/images/logo-kai.png';
import defaultLogoTelepix from '../assets/images/logo-telepix.png';
import defaultLogoScientry from '../assets/images/logo-scientry.png';
import defaultLogoGist from '../assets/images/logo-gist.png';
import defaultLogoKaist from '../assets/images/logo-kaist.png';
import defaultLogoSpacemap from '../assets/images/logo-spacemap.png';
import { useContent } from '../context/ContentContext';
import './PartnersSection.css';

const defaultOrganizerImgs = [defaultLogoDonga1];
const defaultPartnerImgs = [
  defaultLogoKolon, defaultLogoKari, defaultLogoKai, defaultLogoTelepix,
  defaultLogoScientry, defaultLogoGist, defaultLogoKaist, defaultLogoSpacemap,
];

function LogoCard({ img, alt }) {
  return (
    <div className="logo-card">
      <img src={img} alt={alt} className="logo-card__img" />
    </div>
  );
}

export default function PartnersSection() {
  const { content } = useContent();
  const { organizersTitle, partnersTitle, organizers, partners } = content.partners;

  return (
    <section className="partners">
      <div className="partners__inner">
        <FadeIn>
          <div className="partners__group">
            <h3 className="partners__group-title">{organizersTitle}</h3>
            <div className="partners__logo-grid">
              {organizers.map((o, i) => (
                <LogoCard key={i} img={o.img || defaultOrganizerImgs[i]} alt={o.alt} />
              ))}
            </div>
          </div>
        </FadeIn>
        <FadeIn delay={0.08}>
          <div className="partners__group">
            <h3 className="partners__group-title">{partnersTitle}</h3>
            <div className="partners__logo-grid">
              {partners.map((p, i) => (
                <LogoCard key={i} img={p.img || defaultPartnerImgs[i]} alt={p.alt} />
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
