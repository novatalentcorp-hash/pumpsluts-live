import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export function MorphingBlob() {
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!pathRef.current) return;

    const paths = [
      'M37.5,-65.3C47.5,-58.7,54.3,-45.9,60.1,-32.3C65.9,-18.7,70.7,-4.3,69.8,9.6C68.9,23.5,62.3,36.9,52.8,47.1C43.3,57.3,30.9,64.3,17.5,68.5C4.1,72.7,-10.3,74.1,-23.5,70.3C-36.7,66.5,-48.7,57.5,-57.9,45.9C-67.1,34.3,-73.5,20.1,-74.3,5.5C-75.1,-9.1,-70.3,-24.1,-61.9,-36.3C-53.5,-48.5,-41.5,-57.9,-28.5,-62.9C-15.5,-67.9,-1.5,-68.5,11.3,-66.3C24.1,-64.1,27.5,-71.9,37.5,-65.3Z',
      'M44.7,-76.4C56.9,-69.3,65.4,-56.1,70.1,-42.1C74.8,-28.1,75.7,-13.3,73.9,0.9C72.1,15.1,67.6,28.7,59.9,39.3C52.2,49.9,41.3,57.5,29.1,62.3C16.9,67.1,3.5,69.1,-10.5,68.9C-24.5,68.7,-39.1,66.3,-50.9,58.9C-62.7,51.5,-71.7,39.1,-75.9,25.3C-80.1,11.5,-79.5,-3.7,-74.7,-17.5C-69.9,-31.3,-60.9,-43.7,-49.3,-51.3C-37.7,-58.9,-23.5,-61.7,-9.7,-63.9C4.1,-66.1,32.5,-83.5,44.7,-76.4Z',
      'M39.3,-66.5C50.1,-60.3,58.1,-49.3,63.9,-37.1C69.7,-24.9,73.3,-11.5,72.5,1.5C71.7,14.5,66.5,27.1,58.9,37.9C51.3,48.7,41.3,57.7,29.7,62.9C18.1,68.1,5.1,69.5,-8.5,68.9C-22.1,68.3,-36.3,65.7,-47.9,58.9C-59.5,52.1,-68.5,41.1,-72.9,28.5C-77.3,15.9,-77.1,1.7,-73.3,-11.3C-69.5,-24.3,-62.1,-36.1,-51.9,-43.1C-41.7,-50.1,-28.7,-52.3,-16.5,-56.9C-4.3,-61.5,7.1,-68.5,18.5,-70.7C28.5,-72.7,28.5,-72.7,39.3,-66.5Z',
    ];

    let currentIndex = 0;

    const morphBlob = () => {
      currentIndex = (currentIndex + 1) % paths.length;
      
      gsap.to(pathRef.current, {
        attr: { d: paths[currentIndex] },
        duration: 3,
        ease: 'power1.inOut',
        onComplete: morphBlob,
      });
    };

    morphBlob();
  }, []);

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
      <svg
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-2xl"
      >
        <defs>
          <linearGradient id="blobGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: 'oklch(var(--neon-pink))', stopOpacity: 1 }} />
            <stop offset="50%" style={{ stopColor: 'oklch(var(--neon-purple))', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: 'oklch(var(--neon-cyan))', stopOpacity: 1 }} />
          </linearGradient>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"
              result="goo"
            />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
        <path
          ref={pathRef}
          d="M37.5,-65.3C47.5,-58.7,54.3,-45.9,60.1,-32.3C65.9,-18.7,70.7,-4.3,69.8,9.6C68.9,23.5,62.3,36.9,52.8,47.1C43.3,57.3,30.9,64.3,17.5,68.5C4.1,72.7,-10.3,74.1,-23.5,70.3C-36.7,66.5,-48.7,57.5,-57.9,45.9C-67.1,34.3,-73.5,20.1,-74.3,5.5C-75.1,-9.1,-70.3,-24.1,-61.9,-36.3C-53.5,-48.5,-41.5,-57.9,-28.5,-62.9C-15.5,-67.9,-1.5,-68.5,11.3,-66.3C24.1,-64.1,27.5,-71.9,37.5,-65.3Z"
          transform="translate(100 100)"
          fill="url(#blobGradient)"
          filter="url(#goo)"
        />
      </svg>
    </div>
  );
}
