import FadeIn from './FadeIn';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { useCountUp } from '../hooks/useCountUp';
import { useContent } from '../context/ContentContext';
import './CTASection.css';

function renderLines(text) {
  return text.split('\n').map((line, i, arr) => (
    <span key={i}>{line}{i < arr.length - 1 && <br />}</span>
  ));
}

export default function CTASection() {
  const { content } = useContent();
  const { ref, isInView } = useScrollAnimation();
  const {
    textBold, text, textBottom,
    youtubeId, count,
    videoTitleLine1prefix, videoTitleLine1suffix, videoTitleLine2, videoSub,
  } = content.cta;
  const animCount = useCountUp(count, 1800, isInView);

  return (
    <section className="cta-sec">
      <div className="cta-sec__inner">
        <FadeIn>
          <div className="cta-sec__texts">
            <p className="cta-sec__body cta-sec__body--bold">
              {renderLines(textBold)}
            </p>
            <p className="cta-sec__body">
              {renderLines(text)}
            </p>
            <p className="cta-sec__bold">
              {renderLines(textBottom)}
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="cta-sec__video-card">
            <div className="cta-sec__video-wrap">
              <iframe
                className="cta-sec__video-iframe"
                src={`https://www.youtube.com/embed/${youtubeId}`}
                title="우주 기자단 영상"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="cta-sec__video-body">
              <h3 ref={ref} className="cta-sec__video-title">
                {videoTitleLine1prefix}
                <span className="cta-sec__video-grad">
                  {animCount.toLocaleString()}명
                </span>
                {videoTitleLine1suffix}<br />
                {videoTitleLine2}
              </h3>
              <p className="cta-sec__video-sub">{videoSub}</p>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
