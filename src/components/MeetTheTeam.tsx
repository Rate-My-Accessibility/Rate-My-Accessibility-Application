'use client';

import {
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react';

import {
  ChevronLeft,
  ChevronRight,
  PauseFill,
  PlayFill,
} from 'react-bootstrap-icons';

import {
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react';

const teamMembers = [
  {
    name: 'Nathan Leung',
    role: 'Photo Taker, Software Developer',
    image: '/team/member1.jpg',
    description: 'Rate My Accessibility',
  },
  {
    name: 'Mace Mori',
    role: 'Software Developer',
    image: '/team/member2.jpg',
    description: 'Rate My Accessibility',
  },
  {
    name: 'Ian Kubo',
    role: 'UI/UX Designer, Software Developer',
    image: '/team/member3.jpg',
    description: 'Rate My Accessibility',
  },
  {
    name: 'Maximo Vicente',
    role: 'Software Developer',
    image: '/team/member4.jpg',
    description: 'Rate My Accessibility',
  },
  {
    name: 'Donovan Tapper',
    role: 'Software Developer',
    image: '/team/member5.jpg',
    description: 'Rate My Accessibility',
  },
];

const MeetTheTeam = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const reduceMotion = useReducedMotion();

  const isInView = useInView(sectionRef, {
    once: false,
    amount: 0.15,
  });

  // Horizontal scrolling function
  const scroll = useCallback(
    (direction: number) => {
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

      // Return to the beginning
      if (
        direction === 1 &&
        slider.scrollLeft >= maxScroll - 5
      ) {
        slider.scrollTo({
          left: 0,
          behavior,
        });

      // Return to the end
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
    },
    [reduceMotion],
  );

  // Automatic carousel scrolling
  useEffect(() => {
    if (
      !isPlaying ||
      !isInView ||
      isHovered ||
      isFocused ||
      reduceMotion
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      scroll(1);
    }, 4000);

    return () => window.clearInterval(interval);
  }, [
    isPlaying,
    isInView,
    isHovered,
    isFocused,
    reduceMotion,
    scroll,
  ]);

  return (
    <section
      ref={sectionRef}
      className="meet-team-section"
      aria-labelledby="meet-team-heading"
    >
      {/* Green accent bar */}
      <div className="meet-team-accent" />

      {/* Animated header */}
      <motion.div
        className="meet-team-header"
        initial={
          reduceMotion
            ? false
            : { opacity: 0, x: -80 }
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
        <div className="meet-team-heading">
          <p>Get to Know Us</p>

          <h2 id="meet-team-heading">
            MEET THE TEAM
          </h2>
        </div>

        <div className="meet-team-divider" />

        {/* Carousel controls */}
        <div className="meet-team-controls">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Previous team member"
          >
            <ChevronLeft />
          </button>

          <button
            type="button"
            onClick={() =>
              setIsPlaying((previous) => !previous)
            }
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
            onClick={() => scroll(1)}
            aria-label="Next team member"
          >
            <ChevronRight />
          </button>
        </div>
      </motion.div>

      {/* Animated carousel */}
      <motion.div
        initial={
          reduceMotion
            ? false
            : { opacity: 0, y: 100 }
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
          duration: reduceMotion ? 0 : 0.9,
          ease: 'easeOut',
        }}
      >
        <div
          ref={scrollRef}
          className="meet-team-track"
          tabIndex={0}
          aria-label="Scrollable team members"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        >
          {teamMembers.map((member) => (
            <article
              key={member.name}
              className="meet-team-card"
            >
              {/* Team member image */}
              <div
                className="meet-team-image"
                style={{
                  backgroundImage: `url('${member.image}')`,
                }}
              />

              {/* Dark overlay */}
              <div className="meet-team-overlay" />

              {/* Team member information */}
              <div className="meet-team-content">
                <p className="meet-team-role">
                  {member.role}
                </p>

                <h3>{member.name}</h3>

                <div className="meet-team-line" />

                <p className="meet-team-description">
                  {member.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default MeetTheTeam;
