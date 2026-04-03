import FadeIn from './FadeIn';
import { useContent } from '../context/ContentContext';
import './QuoteSection.css';

function renderLines(text) {
  return text.split('\n').map((line, i, arr) => (
    <span key={i}>{line}{i < arr.length - 1 && <br />}</span>
  ));
}

export default function QuoteSection() {
  const { content } = useContent();
  const { body1, bodyBold, body2, bold } = content.quote;

  return (
    <section className="quote">
      <div className="quote__inner">
        <FadeIn direction="up">
          <p className="quote__body">
            {renderLines(body1)}
            <strong>{bodyBold}</strong>
            {body2}
          </p>
        </FadeIn>
        <FadeIn delay={0.12}>
          <p className="quote__bold">
            {renderLines(bold)}
          </p>
        </FadeIn>
      </div>
    </section>
  );
}
