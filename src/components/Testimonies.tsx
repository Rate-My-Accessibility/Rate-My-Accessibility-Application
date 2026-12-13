'use client';

import { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Image } from 'react-bootstrap';
import {
  ChevronLeft,
  ChevronRight,
  PauseFill,
  PlayFill,
} from 'react-bootstrap-icons';
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from 'motion/react';

const testimonies = [
  {
    title: 'I Like The Map',
    description:
      'The map is really cool. I like how when the elevator features group together, clicking them splits them up. Being able to find accessible entrances and elevators before arriving on campus would make navigating between classes much easier.',
    author: 'Student A',
    image: '/campus1.jpg',
    button: 'Explore Campus',
    href: '/map',
  },
  {
    title: 'Every Voice Matters',
    description:
      'Great website! There are a couple issues like: dead images, code not sending to sign up, and blending colors with the background. Other than that, well done!',
    author: 'Student B',
    image: '/campus2.jpg',
    button: 'Share Your Experience',
    href: '/contact',
  },
  {
    title: 'Looks Cool',
    description:
      'The background in the homepage looks wonderful, however it kind of blends in with the font color. I also like the carousel for the quick links in the home page I think it looks really cool and I believe that it is much more convenient.',
    author: 'Student C',
    image: '/campus3.jpg',
    button: 'Browse Reviews',
    href: '/listFeature',
  },
];

const Testimonies = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const reduceMotion = useReducedMotion();

  // Move to the next testimony
  const nextSlide = () => {
    setActiveIndex(
      (previous) => (previous + 1) % testimonies.length,
    );
  };

  // Move to the previous testimony
  const previousSlide = () => {
    setActiveIndex(
      (previous) =>
        (previous - 1 + testimonies.length) % testimonies.length,
    );
  };

  // Determine whether automatic scrolling is enabled
  const autoPlay = isPlaying && !reduceMotion;

  // Automatically change testimony every 5 seconds
  useEffect(() => {
    if (!autoPlay) return;

    const interval = window.setInterval(() => {
      setActiveIndex(
        (previous) => (previous + 1) % testimonies.length,
      );
    }, 5000);

    return () => window.clearInterval(interval);
  }, [autoPlay, activeIndex]);

  const testimony = testimonies[activeIndex];

  return (
    <section
      className="testimonies-section"
      aria-label="Student testimonies"
    >
      <Container>

        {/* Section heading */}
        <div className="testimonies-heading">
          <div className="testimonies-accent" />

          <p>Hear From Our Community</p>

          <h1 style={{ textShadow: '3px 6px 4px rgba(0, 0, 0, 0.85)' }}>TESTIMONIES</h1>
        </div>

        {/* Animated testimony */}
        <div aria-live={autoPlay ? 'off' : 'polite'}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeIndex}
              initial={{
                opacity: reduceMotion ? 1 : 0,
                x: reduceMotion ? 0 : 50,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: reduceMotion ? 1 : 0,
                x: reduceMotion ? 0 : -50,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.5,
                ease: 'easeInOut',
              }}
            >
              <Row className="align-items-center g-5">

                {/* Left side */}
                <Col lg={6}>
                  <div className="testimony-content">
                    <h2>{testimony.title}</h2>

                    <hr />

                    <blockquote>
                      &ldquo;{testimony.description}&rdquo;
                    </blockquote>

                    <p className="testimony-author">
                      — {testimony.author}
                    </p>

                    <Button
                      href={testimony.href}
                      className="testimony-button"
                    >
                      {testimony.button}
                    </Button>
                  </div>
                </Col>

                {/* Right side */}
                <Col lg={6}>
                  <Image
                    src={testimony.image}
                    alt=""
                    className="testimony-image"
                    fluid
                  />
                </Col>

              </Row>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Carousel controls */}
        <div className="testimonies-controls">

          {/* Previous button */}
          <button
            type="button"
            onClick={previousSlide}
            aria-label="Previous testimony"
          >
            <ChevronLeft />
          </button>

          {/* Pause and play button */}
          <button
            type="button"
            onClick={() => setIsPlaying((previous) => !previous)}
            disabled={!!reduceMotion}
            aria-label={
              autoPlay
                ? 'Pause automatic scrolling'
                : 'Play automatic scrolling'
            }
          >
            {autoPlay ? <PauseFill /> : <PlayFill />}
          </button>

          {/* Next button */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next testimony"
          >
            <ChevronRight />
          </button>

        </div>

      </Container>
    </section>
  );
};

export default Testimonies;
