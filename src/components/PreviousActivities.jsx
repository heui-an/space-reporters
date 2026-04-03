import FadeIn from './FadeIn';
import defaultNews1 from '../assets/images/news-1.png';
import defaultNews2 from '../assets/images/news-2.png';
import defaultNews3 from '../assets/images/news-3.png';
import { useContent } from '../context/ContentContext';
import './PreviousActivities.css';

const defaultNewsImgs = [defaultNews1, defaultNews2, defaultNews3];

export default function PreviousActivities() {
  const { content } = useContent();
  const { title, subtitle, articles, btnText } = content.previousActivities;

  return (
    <section className="prev">
      <div className="prev__inner">
        <FadeIn>
          <div className="section-title-block">
            <h2 className="section-title section-title--purple">{title}</h2>
            <p className="section-sub section-sub--purple">{subtitle}</p>
          </div>
        </FadeIn>

        <div className="prev__list">
          {articles.map((item, i) => (
            <FadeIn key={i} delay={i * 0.08}>
              <div className="news-card">
                <div className="news-card__img-wrap">
                  <img src={item.img || defaultNewsImgs[i]} alt={item.title} className="news-card__img" />
                </div>
                <div className="news-card__body">
                  <div className="news-card__head">
                    <span
                      className="news-card__source"
                      style={{ background: item.sourceBg }}
                    >
                      {item.source}
                    </span>
                    <h3 className="news-card__title">{item.title}</h3>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.1}>
          <div className="prev__btn-wrap">
            <button className="prev__btn">{btnText}</button>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
