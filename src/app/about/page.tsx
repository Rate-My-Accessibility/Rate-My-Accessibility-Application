import { Button, Col, Container, Row } from 'react-bootstrap';

/** The Home page. */
const AboutPage = () => (
  <main className="d-flex flex-grow-1 align-items-start">
    <Container
      id="landing-page"
      fluid
      style={{margin: '2rem', color:'white'}}
    >
    <h1 className="text-center">About us</h1>
    
    <p>Accessibility is an important part of creating an inclusive and welcoming environment for everyone at the University of Hawaiʻi campuses. Features such as elevators, wheelchair ramps, accessible parking spaces, and pathways help students, faculty, and visitors navigate campus safely and comfortably. However, not all accessibility features are easy to locate, and their conditions may vary across campus. Some may be difficult to use, poorly maintained, or not widely known, making it challenging for individuals to find accessible routes and facilities.</p>
    
    <p>Our project aims to address these issues by creating an interactive accessibility rating map that allows students and other campus members to locate, review, and rate accessibility features throughout the UH campuses. By sharing their experiences, users can help others identify reliable accessibility options while also highlighting areas that need improvement. Through community participation, this map will provide useful information about campus accessibility and encourage improvements that make UH campuses more accessible and inclusive for everyone.</p>
    </Container>
  </main>
);

export default AboutPage;