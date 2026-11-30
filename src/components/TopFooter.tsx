
import { Container, Button } from 'react-bootstrap';

const TopFooter = () => (
  <footer className="rockets-footer">
    <Container
      fluid
      className="d-flex align-items-center p-0"
      style={{
        backgroundImage: "url('/Honolulu.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        width: '100%',
        minHeight: '650px',
      }}
    >
      <Container>
        <h1 className="text-white display-1 fw-bold">
            Explore Accessibility At UH Manoa
        </h1>
        <p className="text-white fs-4">
          Explore the city.
        </p>
        <Button variant="primary">
          Learn More
        </Button>
      </Container>
    </Container>

   
  </footer>
);

export default TopFooter;
