
'use client';

import { useRef } from 'react';
import { Container, Button } from 'react-bootstrap';
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'motion/react';

const AnimatedHome = () => {
  const heroRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const backgroundY = useTransform(
    scrollYProgress,
    [0, 1],
    [-60, 60],
  );

  return (
    <>
      {/* Hero with parallax background */}
      <section
        ref={heroRef}
        className="position-relative d-flex align-items-center"
        style={{
          minHeight: '650px',
          overflow: 'hidden',
        }}
      >
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 0,
          }}
        />
        
        <motion.div
          style={{
            position: 'absolute',
            inset: '-100px 0',
            backgroundImage: "url('/Honolulu.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            width: '100%',
            y: reduceMotion ? 0 : backgroundY,
          }}
        />

        <Container
          className="position-relative text-white"
          style={{ zIndex: 1 }}
        >
          <motion.h1
            className="display-1 fw-bold"
            initial={reduceMotion ? false : { opacity: 0, y: 70 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            style={{ textShadow: '3px 6px 4px rgba(0, 0, 0, 0.85)'}}
          >
            Welcome to Our Campus
          </motion.h1>

          <motion.p
            className="fs-4"
            initial={reduceMotion ? false : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            Discover Campus Accessibility.
          </motion.p>

          <Button variant="success">
            Explore Map
          </Button>
        </Container>
      </section>

      {/* Content that appears when scrolling */}
      <section
        className="d-flex align-items-center justify-content-center"
        style={{
          minHeight: '600px',
          backgroundColor: '#004730',
        }}
      >
        <Container>
          <motion.div
            className="text-white text-center"
            initial={reduceMotion ? false : { opacity: 0, y: 100 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9 }}
          >
            <h1 className="display-3 fw-bold">
              Explore Accessibility At UH Manoa
            </h1>
            <p className="fs-4">
              Find accessible locations across campus.
            </p>
          </motion.div>
        </Container>
      </section>
    </>
  );
};

export default AnimatedHome;
