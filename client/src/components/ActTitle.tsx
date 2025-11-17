import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ActTitleProps {
  actNumber: number;
  title: string;
  subtitle: string;
}

export function ActTitle({ actNumber, title, subtitle }: ActTitleProps) {
  const actRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!actRef.current) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: actRef.current,
        start: 'top 80%',
        end: 'top 20%',
        toggleActions: 'play none none reverse',
      },
    });

    tl.from(actRef.current.querySelector('.act-number'), {
      opacity: 0,
      scale: 0.5,
      duration: 0.8,
      ease: 'back.out(1.7)',
    })
      .from(
        actRef.current.querySelector('.act-title'),
        {
          opacity: 0,
          y: 30,
          duration: 0.6,
          ease: 'power3.out',
        },
        '-=0.4'
      )
      .from(
        actRef.current.querySelector('.act-subtitle'),
        {
          opacity: 0,
          y: 20,
          duration: 0.5,
          ease: 'power2.out',
        },
        '-=0.3'
      );
  }, []);

  return (
    <div ref={actRef} className="relative py-20 px-4">
      <div className="container mx-auto text-center">
        {/* Act Number */}
        <div className="act-number inline-block mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-pill blur-2xl opacity-50"></div>
            <div className="relative text-8xl md:text-9xl font-black text-gradient opacity-20">
              {actNumber.toString().padStart(2, '0')}
            </div>
          </div>
        </div>

        {/* Act Title */}
        <h2 className="act-title text-4xl md:text-6xl font-black text-gradient mb-4">
          Act {actNumber}: {title}
        </h2>

        {/* Act Subtitle */}
        <p className="act-subtitle text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          {subtitle}
        </p>

        {/* Decorative Line */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <div className="h-px w-20 bg-gradient-to-r from-transparent to-primary"></div>
          <div className="w-2 h-2 rounded-full bg-primary soft-glow-pink"></div>
          <div className="h-px w-20 bg-gradient-to-l from-transparent to-primary"></div>
        </div>
      </div>
    </div>
  );
}
