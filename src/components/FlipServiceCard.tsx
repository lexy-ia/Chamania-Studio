import { useState } from 'react';
import { RotateCw } from 'lucide-react';
import type { ServiceCardData } from '../config/contact';
import aiAgentImg from '../assets/images/ai_agent_architecture_1796161942751.jpg';
import heroAtelierImg from '../assets/images/hero_chamania_atelier_1796161942131.jpg';

interface FlipServiceCardProps {
  card: ServiceCardData;
}

function CardArtwork({ variant, title }: { variant: ServiceCardData['variant']; title: string }) {
  if (variant === 'ai') {
    return (
      <img
        src={aiAgentImg}
        alt={title}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover"
      />
    );
  }

  if (variant === 'publish') {
    return (
      <img
        src={heroAtelierImg}
        alt={title}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover"
      />
    );
  }

  if (variant === 'offline') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden bg-[#13181D]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 80% 70% at 30% 25%, rgba(42, 157, 143, 0.28) 0%, transparent 65%), radial-gradient(ellipse 60% 60% at 80% 80%, rgba(197, 160, 89, 0.14) 0%, transparent 60%)',
        }}
      >
        <svg
          viewBox="0 0 320 320"
          fill="none"
          className="h-full w-full opacity-65"
        >
          <circle cx="160" cy="145" r="92" stroke="#48CFCB" strokeWidth="0.8" strokeOpacity="0.45" />
          <circle cx="160" cy="145" r="64" stroke="#C5A059" strokeWidth="0.9" strokeOpacity="0.65" />
          <circle cx="160" cy="145" r="34" stroke="#E5C67E" strokeWidth="1" strokeOpacity="0.8" />
          <path d="M160 32V258M47 145H273" stroke="#C5A059" strokeWidth="0.6" strokeOpacity="0.35" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden bg-[#15141B]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 75% 65% at 75% 25%, rgba(197, 160, 89, 0.22) 0%, transparent 65%), radial-gradient(ellipse 65% 60% at 25% 75%, rgba(72, 207, 203, 0.16) 0%, transparent 60%)',
      }}
    >
      <svg
        viewBox="0 0 320 320"
        fill="none"
        className="h-full w-full opacity-70"
      >
        <rect x="64" y="48" width="192" height="192" rx="96" stroke="#C5A059" strokeWidth="0.8" strokeOpacity="0.55" />
        <rect x="92" y="76" width="136" height="136" stroke="#E5C67E" strokeWidth="0.8" strokeOpacity="0.45" transform="rotate(45 160 144)" />
        <circle cx="160" cy="144" r="28" stroke="#48CFCB" strokeWidth="1" strokeOpacity="0.7" />
      </svg>
    </div>
  );
}

export function FlipServiceCard({ card }: FlipServiceCardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="h-[320px] [perspective:1100px]">
      <button
        type="button"
        onClick={() => setFlipped((prev) => !prev)}
        aria-pressed={flipped}
        aria-label={`${card.title}. Toca para ${flipped ? 'ver portada' : 'leer detalle'}`}
        className="relative h-full w-full cursor-pointer text-left [transform-style:preserve-3d] transition-transform duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059]"
        style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        {/* Front Face */}
        <div className="absolute inset-0 overflow-hidden rounded-sm border border-[#C5A059]/35 bg-[#15141B] [backface-visibility:hidden]">
          <CardArtwork variant={card.variant} title={card.title} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0C10]/95 via-[#0D0C10]/45 to-transparent"
          />
          <div className="relative flex h-full flex-col justify-end p-6">
            <h3 className="font-serif text-2xl font-semibold text-[#F5EFE6]">
              {card.title}
            </h3>
            <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#E5C67E]">
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tocar para leer</span>
            </span>
          </div>
        </div>

        {/* Back Face */}
        <div className="absolute inset-0 flex flex-col justify-between rounded-sm border border-[#C5A059]/45 bg-white dark:bg-[#15141B] p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#8F6B24] dark:text-[#E5C67E]">
              {card.title}
            </h3>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#3D3730] dark:text-[#D8D1C7]">
              {card.description}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A756D] dark:text-[#48CFCB]">
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver</span>
          </span>
        </div>
      </button>
    </div>
  );
}
