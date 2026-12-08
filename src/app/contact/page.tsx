import { Container } from 'react-bootstrap';

/** The Home page. */
const ContactPage = () => (
  <main className="d-flex flex-grow-1 align-items-start">
    <Container
      id="landing-page"
      fluid
      style={{margin: '2rem', color:'white'}}
    >
    <h1 className="text-center">Contact Us</h1>
    <p>Found a problem with the site? Have any suggestions for improvement?</p>
    <p>We appreciate your feedback! Fill out feedback form <a href="https://forms.gle/jhLVPoAgykrQVVBG9">here</a></p>
    <p>Let us know on our <a href="https://github.com/Rate-My-Accessibility/Rate-My-Accessibility-Application" target="_blank" rel="noopener noreferrer">Github repository</a>.</p>    
    </Container>
  </main>
);

export default ContactPage;