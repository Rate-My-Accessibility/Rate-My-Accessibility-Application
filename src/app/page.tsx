import { Button, Col, Container, Row } from 'react-bootstrap';
import AnimatedHome from '@/components/AnimatedHome';
import QuickLinks from '@/components/QuickLinks';
import StayConnected from '@/components/StayConnected';
import Testimonies from '@/components/Testimonies';
import { auth } from '@/lib/auth';

/** Public landing page. */
const LandingPage = async () => {
  const session = await auth();

  return (
    <main className="d-flex flex-column flex-grow-1 w-100 home-page">
      <Container id="landing-page" fluid style={{ paddingTop: '150px' }}>
        <Row className="justify-content-center text-center">
          <Col xs={12}>
            <h1 style={{ fontSize: '80px', color: 'white', textShadow: '3px 6px 4px rgba(0, 0, 0, 0.85)' }}>
              <strong>Rate My Accessibility</strong>
            </h1>
            <span className={`${session ? 'invisible' : ''}`}>
              <h5 style={{ color: 'white' }}>Sign in to view and rate your campus&apos;s</h5>
              <h5 style={{ color: 'white' }}>accessibility features!</h5>
              <div className="d-flex justify-content-center flex-wrap gap-3 mt-4">
                <Button id="sign-in-button" href="/auth/signin" style={{ padding: '15px 50px' }}>
                  <strong>Sign In</strong>
                </Button>
                <Button id="sign-up-button" href="/auth/signup" style={{ padding: '15px 50px' }}>
                  <strong>Sign Up Now!</strong>
                </Button>
              </div>  
            </span>
            
          </Col>
        </Row>
        <Row
          className="justify-content-center text-center text-white py-5"
          style={{ marginTop: '250px', backgroundColor: 'rgb(0, 71, 48)' }}
        >
          <Col>
            <h1><strong>Think The Campus Can Be Improved?</strong></h1>
            <h2>Make Your Voice Heard!</h2>
          </Col>
        </Row>
      </Container>
      <StayConnected />
      <QuickLinks />
      <AnimatedHome />
      <Testimonies />
    </main>    
  );

};

export default LandingPage;
