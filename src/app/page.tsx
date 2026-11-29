import AnimatedHome from '@/components/AnimatedHome';
import QuickLinks from '@/components/QuickLinks';
import StayConnected from '@/components/StayConnected';
import Testimonies from '@/components/Testimonies';
import { Button, Col, Container, Row, Image } from 'react-bootstrap';

/** The Home page. */
const LandingPage = () => (
  <main className="d-flex flex-column flex-grow-1 w-100">
    <Container
      id="landing-page"
      fluid
      style={{ paddingTop: '150px' }}
    >
      <Row className="justify-content-center text-center">
        <Col xs={12}>
          <h1 style={{ fontSize: '80px', color: 'white' }}>
            <strong>Rate My Accessibility</strong>
          </h1>

          <h5 style={{  color: 'white' }}>Sign in to view and rate your campus&apos;s</h5>
          <h5 style={{  color: 'white' }}>accessibility features!</h5>

          <div className="d-flex justify-content-center flex-wrap gap-3 mt-4">
            <Button
              href="/auth/signin"
              id="sign-in-button"
              style={{ padding: '15px 50px' }}
            >
              <strong>Sign In</strong>
            </Button>

            <Button
              href="/auth/signup"
              id="sign-up-button"
              style={{ padding: '15px 50px' }}
            >
              <strong>Sign Up Now!</strong>
            </Button>
          </div>
        </Col>
      </Row>

      <Row
        style={{
          marginTop: '300px',
          
        }}
       
      >
        <Col>
       
        </Col>
      </Row>

      <Row style={{ marginTop: '200px' }}>
       
      </Row>

    
    </Container>
    <StayConnected />
    <QuickLinks />
    <AnimatedHome />
    <Testimonies />

  </main>
);

export default LandingPage;