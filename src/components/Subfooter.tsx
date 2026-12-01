import { Col, Container, Row, Image } from 'react-bootstrap';

const Subfooter = () => (
  <section className="sponsors">
    <Container fluid>
      <Row className="align-items-center text-center">

        <Col xs={4} className="d-flex justify-content-center">
          <Image
            src="/UHAthletics.png"
            alt="UH Athletics"
            width={100}
          />
        </Col>

        <Col xs={4} className="text-center">
          <h1 className="text-white">
            <strong>UHM-RMA.COM</strong>
          </h1>
          <p className="text-white mb-0">
            Accessibility 
          </p>
        </Col>

        <Col xs={4} className="d-flex justify-content-center">
          <Image
            src="/ManoaSeal.png"
            alt="UH Manoa Seal"
            width={100}
          />
        </Col>

      </Row>
    </Container>
  </section>
);

export default Subfooter;
