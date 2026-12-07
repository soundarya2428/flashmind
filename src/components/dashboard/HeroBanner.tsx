import React from 'react';
import { ArrowRight } from 'lucide-react';
import { GoldButton } from '../common/GoldButton';

interface HeroBannerProps {
  onContinueLearning: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onContinueLearning }) => (
  <section className="relative py-5 sm:py-7">
    <div className="max-w-xl">
      <h1 className="font-cormorant text-3xl font-semibold leading-[1.12] tracking-tight text-[var(--text-ivory)] sm:text-[2.65rem]">
        Welcome to Your
        <br />
        <span className="inline-flex items-center gap-2.5">
          Learning Sanctuary
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 text-[#D8B779]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2L13.9 8.6L20.5 10.5L13.9 12.4L12 19L10.1 12.4L3.5 10.5L10.1 8.6L12 2Z" />
          </svg>
        </span>
      </h1>

      <p className="font-cormorant mt-2 text-base italic text-[var(--text-cream)]/90 sm:text-lg">
        Every great discovery begins with a little curiosity.
      </p>

      <div className="mt-4">
        <GoldButton variant="outline" size="md" onClick={onContinueLearning}>
          <span>Continue Learning</span>
          <ArrowRight className="h-4 w-4 text-[#D8B779]" />
        </GoldButton>
      </div>
    </div>
  </section>
);
