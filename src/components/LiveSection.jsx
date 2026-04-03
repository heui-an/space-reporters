import FadeIn from './FadeIn';
import { useContent } from '../context/ContentContext';
import './LiveSection.css';

function renderLines(text) {
  return text.split('\n').map((line, i, arr) => (
    <span key={i}>{line}{i < arr.length - 1 && <br />}</span>
  ));
}

export default function LiveSection() {
  const { content } = useContent();
  const { title, titleYellow, badge, youtubeId, text1, text2 } = content.live;

  return (
    <section className="live">
      <div className="live__inner">
        <FadeIn>
          <div className="section-title-block live__title-block">
            <h2 className="section-title section-title--white live__title">
              {title}<br /><span className="live__title-yellow">{titleYellow}</span>
            </h2>
          </div>
        </FadeIn>

        <FadeIn delay={0.08} style={{ width: '100%', maxWidth: '500px' }}>
          <div className="live__card">
            <span className="live__badge">{badge}</span>
            <div className="live__video-wrap">
              <iframe
                className="live__video-iframe"
                src={`https://www.youtube.com/embed/${youtubeId}`}
                title="우주 기자단 튜토리얼 라이브"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.12}>
          <p className="live__text">{renderLines(text1)}</p>
        </FadeIn>

        <FadeIn delay={0.15}>
          <p className="live__text live__text--bold">{renderLines(text2)}</p>
        </FadeIn>
      </div>
    </section>
  );
}
