import { Container } from 'react-bootstrap';

/** The Home page. */
const ContactPage = () => (
  <main className="d-flex flex-grow-1 align-items-start">
    <Container
      id="landing-page"
      fluid
      style={{margin: '2rem', color:'white'}}
      className="text-center"
    >
    <div className="border rounded bg-dark p-3">
    <h1 className="mb-5" style={{ textShadow: '2px 3px 3px rgba(0, 0, 0, 0.85)' }}>Contact Us</h1>
    
      <p>Found a problem with the site? Have any suggestions for improvement?</p>
      <p>We appreciate your feedback! Fill out feedback form <a href="https://forms.gle/jhLVPoAgykrQVVBG9">here</a></p>
      <p>Let us know on our <a href="https://github.com/Rate-My-Accessibility/Rate-My-Accessibility-Application" target="_blank" rel="noopener noreferrer">Github repository</a>.</p>    
    </div>
    </Container>
  </main>
);

export default ContactPage;