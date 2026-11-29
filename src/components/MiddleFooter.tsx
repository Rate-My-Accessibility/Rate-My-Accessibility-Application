import { Col, Container, Row, Image } from 'react-bootstrap';

/** The Footer appears at the bottom of every page. Rendered by the App Layout component. */
const MiddleFooter = () => (
       <footer className="" >
        <Container fluid style={{ height: '400px' }}>
         

          <Row className="align-items-center text-center">

        <Col xs={4} className="d-flex justify-content-center">
          <h2>Hi</h2>
                <h2>Hi</h2>
                <h2>Hi</h2>
                <h2>Hi</h2>
        </Col>

        <Col xs={4} className="text-center">
        
        </Col>

        <Col xs={4} className="d-flex justify-content-center">
           <h2>CONNECT</h2>
              <h3>Hi</h3>
               <h3>Hi</h3>
                <h3>Hi</h3>
                 <h3>Hi</h3>
        </Col>

      </Row>
        </Container>
        </footer>
  
);

export default MiddleFooter;