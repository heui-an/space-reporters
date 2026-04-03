import { motion, useAnimation } from 'framer-motion';
import { useEffect } from 'react';
import defaultPlanetImg from '../assets/images/planet.png';
import defaultSpaceshipImg from '../assets/images/spaceship.png';
import defaultStarSmallImg from '../assets/images/star-small.png';
import defaultStarLargeImg from '../assets/images/star-large.png';
import { useContent } from '../context/ContentContext';
import './HeroSection.css';

function FloatingDeco({ src, alt, className, entranceDelay = 0, floatAmplitude = 10, floatDuration = 3 }) {
  const controls = useAnimation();

  useEffect(() => {
    const run = async () => {
      await controls.start({
        opacity: 1,
        y: 0,
        transition: { delay: entranceDelay, duration: 0.55, ease: 'easeOut' },
      });
      controls.start({
        y: [0, -floatAmplitude, 0],
        transition: { duration: floatDuration, repeat: Infinity, ease: 'easeInOut' },
      });
    };
    run();
  }, []);

  return (
    <motion.img
      src={src}
      alt={alt}
      className={`hero__deco ${className}`}
      initial={{ opacity: 0, y: 16 }}
      animate={controls}
    />
  );
}

export default function HeroSection() {
  const { content } = useContent();
  const h = content.hero;

  return (
    <section className="hero">
      <FloatingDeco
        src={h.planetImg || defaultPlanetImg}
        alt="planet"
        className="hero__deco--planet"
        entranceDelay={0.3}
        floatAmplitude={8}
        floatDuration={4}
      />
      <FloatingDeco
        src={h.spaceshipImg || defaultSpaceshipImg}
        alt="spaceship"
        className="hero__deco--spaceship"
        entranceDelay={0.15}
        floatAmplitude={12}
        floatDuration={3.5}
      />
      <FloatingDeco
        src={h.starSmallImg || defaultStarSmallImg}
        alt="star"
        className="hero__deco--star-sm"
        entranceDelay={0.45}
        floatAmplitude={6}
        floatDuration={2.8}
      />
      <FloatingDeco
        src={h.starLargeImg || defaultStarLargeImg}
        alt="star"
        className="hero__deco--star-lg"
        entranceDelay={0.6}
        floatAmplitude={7}
        floatDuration={3.2}
      />

      <div className="hero__content">
        <motion.h1
          className="hero__title"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.55 }}
        >
          <span className="hero__title-grad">{h.titleGrad1}</span>
          {h.titleMid + '\n'}
          <span className="hero__title-grad">{h.titleGrad2}</span>
          {h.titleEnd}
        </motion.h1>
        <motion.p
          className="hero__sub"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
        >
          {h.subtitle}
        </motion.p>
      </div>
    </section>
  );
}
