'use client';

import { useRef } from 'react';
import { Button } from 'react-bootstrap';
import {
  Map,
  PersonPlus,
  Envelope,
  ChevronLeft,
  ChevronRight,
} from 'react-bootstrap-icons';
import {
  motion,
  useReducedMotion,
} from 'motion/react';

const connectedLinks = [
  {
    subtitle: 'Explore Our',
    title: 'CAMPUS MAP',
    description:
      'Discover accessible locations and navigate our campus with confidence.',
    button: 'View Map',
    href: '/map',
    icon: Map,
  },
  {
    subtitle: 'Become a Member',
    title: 'SIGN UP',
    description:
      'Join our community and share your campus accessibility experiences.',
    button: 'Sign Up Now',
    href: '/auth/signup',
    icon: PersonPlus,
  },
  {
    subtitle: 'Get in Touch',
    title: 'CONTACT US',
    description:
      'Have questions, feedback, or suggestions? We would love to hear from you.',
    button: 'Contact Us',
    href: '/contact',
    icon: Envelope,
  },
];

const StayConnected = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const scroll = (direction: number) => {
    const slider = scrollRef.current;

    if (!slider) return;

    const firstCard = slider.children[0];
    const secondCard = slider.children[1];

    if (!firstCard || !secondCard) return;

    const scrollAmount =
      secondCard.getBoundingClientRect().left -
      firstCard.getBoundingClientRect().left;

    slider.scrollBy({
      left: direction * scrollAmount,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      className="stay-connected-section"
      aria-labelledby="stay-connected-heading"
    >
      {/* Animated section heading */}
      <motion.div
        className="stay-connected-header"
        initial={
          reduceMotion ? false : { opacity: 0, x: -100 }
        }
        whileInView={{
          opacity: 1,
          x: 0,
        }}
        viewport={{
          once: false,
          amount: 0.2,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.8,
          ease: 'easeOut',
        }}
      >
        <div className="stay-connected-heading">
          <h2 id="stay-connected-heading">
            GET INVOLVED
          </h2>

          <p>with our campus community</p>
        </div>

        <div className="stay-connected-divider" />

        {/* Navigation controls */}
        <div className="stay-connected-controls">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Previous card"
          >
            <ChevronLeft />
          </button>

          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Next card"
          >
            <ChevronRight />
          </button>
        </div>
      </motion.div>

      {/* Animated cards */}
      <div
        ref={scrollRef}
        className="stay-connected-track"
      >
        {connectedLinks.map((link, index) => (
          <motion.article
            key={link.title}
            className="stay-connected-card"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 80 }
            }
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: false,
              amount: 0.15,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.8,
              delay: reduceMotion ? 0 : index * 0.2,
              ease: 'easeOut',
            }}
          >
            <link.icon
              size={46}
              className="stay-connected-icon"
              aria-hidden="true"
            />

            <div className="stay-connected-subtitle">
              {link.subtitle}
            </div>

            <h3>{link.title}</h3>

            <p>{link.description}</p>

            <Button
              href={link.href}
              className="stay-connected-button"
            >
              {link.button}
            </Button>
          </motion.article>
        ))}
      </div>
    </section>
  );
};

export default StayConnected;