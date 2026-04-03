import { useContent } from '../context/ContentContext';
import './CTAButton.css';

export default function CTAButton() {
  const { content } = useContent();
  return (
    <div className="cta-btn-wrap">
      <button className="cta-btn">
        <span>{content.ctaButton.text}</span>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M9 18L15 12L9 6" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    </div>
  );
}
