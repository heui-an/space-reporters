import { useContent } from '../context/ContentContext';
import './Header.css';

export default function Header() {
  const { content } = useContent();
  return (
    <header className="header">
      <button className="header__back" aria-label="뒤로가기">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M20 12H4" stroke="#212121" strokeWidth="2" strokeLinecap="round"/>
          <path d="M10 18L4 12L10 6" stroke="#212121" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      <span className="header__title">{content.header.title}</span>
    </header>
  );
}
