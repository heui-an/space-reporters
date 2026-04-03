import FadeIn from './FadeIn';
import defaultBenefit1 from '../assets/images/benefit-1.png';
import defaultBenefit2 from '../assets/images/benefit-2.png';
import defaultBenefit3 from '../assets/images/benefit-3.png';
import defaultBenefit4 from '../assets/images/benefit-4.png';
import { useContent } from '../context/ContentContext';
import './BenefitsSection.css';

const defaultImgs = [defaultBenefit1, defaultBenefit2, defaultBenefit3, defaultBenefit4];

export default function BenefitsSection() {
  const { content } = useContent();
  const { title, subtitle, items } = content.benefits;

  return (
    <section className="benefits">
      <div className="benefits__inner">
        <FadeIn>
          <div className="section-title-block">
            <h2 className="section-title section-title--dark">{title}</h2>
            <p className="section-sub section-sub--dark">{subtitle}</p>
          </div>
        </FadeIn>

        <div className="benefits__list">
          {items.map((item, i) => (
            <FadeIn key={i} delay={0.05} direction="up">
              <div className="benefit-card">
                <div className="benefit-card__img-wrap">
                  <img src={item.img || defaultImgs[i]} alt={item.title} className="benefit-card__img" />
                </div>
                <div className="benefit-card__body">
                  <div className="benefit-card__head">
                    <span className="benefit-card__badge">{item.badge}</span>
                    <h3 className="benefit-card__title">{item.title}</h3>
                  </div>
                  <div className="benefit-card__text">
                    {item.text.split('\n\n').map((para, pi) => (
                      <p key={pi}>{para}</p>
                    ))}
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
