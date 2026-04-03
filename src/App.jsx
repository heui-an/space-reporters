import { useState, useEffect } from 'react';
import { ContentProvider, ActiveContentProvider } from './context/ContentContext';
import AdminPage from './pages/AdminPage';
import Header from './components/Header';
import ScrollProgress from './components/ScrollProgress';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import QuoteSection from './components/QuoteSection';
import HowToApply from './components/HowToApply';
import BenefitsSection from './components/BenefitsSection';
import LiveSection from './components/LiveSection';
import PreviousActivities from './components/PreviousActivities';
import CTASection from './components/CTASection';
import PartnersSection from './components/PartnersSection';
import CTAButton from './components/CTAButton';

function AdminFloatBtn() {
  // iframe(관리자 미리보기 패널) 안에서는 표시하지 않음
  if (window.self !== window.top) return null;
  return (
    <button
      onClick={() => { window.location.hash = '#admin'; }}
      style={{
        position: 'fixed',
        bottom: '80px',
        right: '16px',
        zIndex: 9999,
        background: '#1a1a2e',
        color: '#fff',
        border: 'none',
        borderRadius: '24px',
        padding: '8px 14px',
        fontSize: '12px',
        fontWeight: '700',
        cursor: 'pointer',
        boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        opacity: 0.85,
      }}
    >
      ⚙️ 관리자로 돌아가기
    </button>
  );
}

function SiteContent({ isPreview }) {
  return (
    <div className="app">
      <ScrollProgress />
      <Header />
      <main>
        <HeroSection />
        <AboutSection />
        <QuoteSection />
        <HowToApply />
        <BenefitsSection />
        <LiveSection />
        <PreviousActivities />
        <CTASection />
        <PartnersSection />
      </main>
      <CTAButton />
      {isPreview && <AdminFloatBtn />}
    </div>
  );
}

export default function App() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const handler = () => setHash(window.location.hash);
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  return (
    <ContentProvider>
      {hash === '#admin' ? (
        <AdminPage />
      ) : hash === '#preview' ? (
        <ActiveContentProvider mode="draft">
          <SiteContent isPreview />
        </ActiveContentProvider>
      ) : (
        <ActiveContentProvider mode="published">
          <SiteContent />
        </ActiveContentProvider>
      )}
    </ContentProvider>
  );
}
