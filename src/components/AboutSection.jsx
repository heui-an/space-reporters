import FadeIn from './FadeIn';
import { useContent } from '../context/ContentContext';
import './AboutSection.css';

export default function AboutSection() {
  const { content } = useContent();
  const { title, subtitle, activities } = content.about;

  return (
    <section className="about">
      <div className="about__inner">
        <FadeIn>
          <div className="section-title-block">
            <h2 className="section-title section-title--purple">{title}</h2>
            <p className="section-sub section-sub--purple">
              {subtitle.split('\n').map((line, i, arr) => (
                <span key={i}>{line}{i < arr.length - 1 && <br />}</span>
              ))}
            </p>
          </div>
        </FadeIn>

        <div className="about__list">
          {activities.map((item, i) => (
            <FadeIn key={i} delay={i * 0.08}>
              <div className="about__card">
                <span className="about__badge">{item.badge}</span>
                <p className="about__text">{item.text}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
