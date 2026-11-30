'use client';

import {
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react';

import Link from 'next/link';
import { useReducedMotion } from 'motion/react';

import {
  ChevronLeft,
  ChevronRight,
  PauseFill,
  PlayFill,
  Map,
  ChatSquareText,
  PlusCircle,
  InfoCircle,
  PersonCircle,
  PersonPlusFill,
  ArrowRight,
} from 'react-bootstrap-icons';

const quickLinks = [
  {
    title: 'CAMPUS MAP',
    description: 'Explore our campus',
    href: '/map',
    icon: Map,
  },
  {
    title: 'BROWSE REVIEWS',
    description: 'Discover accessible locations',
    href: '/list',
    icon: ChatSquareText,
  },
  {
    title: 'ADD A REVIEW',
    description: 'Make your voice heard',
    href: '/add',
    icon: PlusCircle,
  },
  {
    title: 'ABOUT US',
    description: 'Learn about our mission',
    href: '/about',
    icon: InfoCircle,
  },
  {
    title: 'MY PROFILE',
    description: 'Manage your account',
    href: '/profile',
    icon: PersonCircle,
  },
  {
    title: 'JOIN US',
    description: 'Create an account',
    href: '/auth/signup',
    icon: PersonPlusFill,
  },
];

const QuickLinks = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const reduceMotion = useReducedMotion();

  const scroll = useCallback((direction: number) => {
    const slider = scrollRef.current;

    if (!slider) return;

    const firstCard = slider.children[0];
    const secondCard = slider.children[1];

    if (!firstCard || !secondCard) return;

    const scrollAmount =
      secondCard.getBoundingClientRect().left -
      firstCard.getBoundingClientRect().left;

    const maxScroll =
      slider.scrollWidth - slider.clientWidth;

    if (maxScroll <= 0) return;

    const behavior = reduceMotion ? 'auto' : 'smooth';

    // Return to the beginning at the end
    if (
      direction === 1 &&
      slider.scrollLeft >= maxScroll - 5
    ) {
      slider.scrollTo({
        left: 0,
        behavior,
      });
    } else if (
      direction === -1 &&
      slider.scrollLeft <= 5
    ) {
      slider.scrollTo({
        left: maxScroll,
        behavior,
      });
    } else {
      slider.scrollBy({
        left: direction * scrollAmount,
        behavior,
      });
    }
  }, [reduceMotion]);

  // Automatic scrolling
  useEffect(() => {
    if (
      !isPlaying ||
      isHovered ||
      isFocused ||
      reduceMotion
    ) return;

    const interval = window.setInterval(() => {
      scroll(1);
    }, 3500);

    return () => window.clearInterval(interval);
  }, [
    isPlaying,
    isHovered,
    isFocused,
    reduceMotion,
    scroll,
  ]);

  return (
    <section className="quick-links-section">

      {/* Header and controls */}
      <div className="quick-links-header">
        <h4>Quick Links</h4>

        <div className="quick-links-divider" />

        <button
          type="button"
          className="quick-links-control"
          onClick={() => scroll(-1)}
          aria-label="Previous quick link"
        >
          <ChevronLeft />
        </button>

        <button
          type="button"
          className="quick-links-control"
          onClick={() => setIsPlaying(!isPlaying)}
          disabled={!!reduceMotion}
          aria-label={
            isPlaying && !reduceMotion
              ? 'Pause automatic scrolling'
              : 'Play automatic scrolling'
          }
        >
          {isPlaying && !reduceMotion
            ? <PauseFill />
            : <PlayFill />}
        </button>

        <button
          type="button"
          className="quick-links-control"
          onClick={() => scroll(1)}
          aria-label="Next quick link"
        >
          <ChevronRight />
        </button>
      </div>

      {/* Scrollable cards */}
      <div
        ref={scrollRef}
        className="quick-links-track"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={(event) => {
          if (
            !event.currentTarget.contains(
              event.relatedTarget
            )
          ) {
            setIsFocused(false);
          }
        }}
      >
        {quickLinks.map((link) => (
          <Link
            key={link.title}
            href={link.href}
            className="quick-link-card"
          >
            <link.icon
              size={42}
              className="quick-link-icon"
            />

            <h2>{link.title}</h2>

            <p>
              {link.description}
              <ArrowRight className="ms-2" />
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default QuickLinks;