import FadeIn from './FadeIn';
import { useContent } from '../context/ContentContext';
import './HowToApply.css';

export default function HowToApply() {
  const { content } = useContent();
  const { steps, recruitInfo } = content.howToApply;

  return (
    <section className="how">
      <div className="how__inner">

        <FadeIn>
          <h2 className="section-title section-title--teal how__title">신청 방법</h2>
        </FadeIn>
        <div className="how__steps">
          {steps.map((s, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="how__step-card">
                <span className="how__step-badge">{s.step}</span>
                <p className={`how__step-label${s.bold ? ' how__step-label--bold' : ''}`}>
                  {s.label.split('\n').map((line, li, arr) => (
                    <span key={li}>{line}{li < arr.length - 1 && <br />}</span>
                  ))}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>

        <FadeIn>
          <h2 className="section-title section-title--teal how__title">모집 안내</h2>
        </FadeIn>
        <FadeIn delay={0.05}>
          <div className="how__info-card">
            {recruitInfo.map((item, i) => (
              <div key={i} className="how__info-row">
                <div className="how__info-main">
                  <span className="how__info-label">{item.label}</span>
                  <span className="how__info-divider" />
                  <span className="how__info-value">{item.value}</span>
                </div>
                {item.sub && (
                  <p className={`how__info-sub${item.subRed ? ' how__info-sub--red' : ''}`}>
                    {item.sub}
                  </p>
                )}
              </div>
            ))}
          </div>
        </FadeIn>

      </div>
    </section>
  );
}
