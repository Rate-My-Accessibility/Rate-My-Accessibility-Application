
'use client';

<<<<<<< Updated upstream
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import {
  Container,
  Nav,
  Navbar,
  NavDropdown,
  Image,
  NavLink,
} from 'react-bootstrap';
import {
  BoxArrowRight,
  Lock,
  PersonFill,
  PersonPlusFill,
} from 'react-bootstrap-icons';
=======
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { Container, Image, Nav, Navbar, NavDropdown } from 'react-bootstrap';
import { BoxArrowRight, Lock, PersonFill, PersonPlusFill } from 'react-bootstrap-icons';
>>>>>>> Stashed changes

const NavBar: React.FC = () => {
  const { data: session, status } = useSession();
  const pathName = usePathname();
<<<<<<< Updated upstream

  // Track whether the user has scrolled
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
=======
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 20);
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
>>>>>>> Stashed changes
  }, []);

  if (status === 'loading') return null;

  const currentUser = session?.user?.email;
  const role = session?.user?.role;

  return (
    <Navbar
      expand="lg"
      variant="dark"
      fixed="top"
<<<<<<< Updated upstream
      className={`custom-navbar ${
        scrolled ? 'navbar-scrolled' : 'navbar-transparent'
      }`}
=======
      className={`custom-navbar ${scrolled ? 'navbar-scrolled' : 'navbar-transparent'}`}
>>>>>>> Stashed changes
    >
      <Container>
        <Navbar.Brand href={currentUser ? '/' : '/'}>
          <Image
            src="/website_logo.png"
            alt="Logo"
            width="50"
            height="50"
            className="d-inline-block align-top"
          />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto justify-content-start">
            <Nav.Link id="about-nav" href="/about" active={pathName === '/about'}>
              About Us
<<<<<<< Updated upstream
            </NavLink>

            <NavLink
              href="/contact"
              active={pathName === '/contact'}
            >
              Contact Us
            </NavLink>

            <Nav.Link
              href="/listFeature"
              active={pathName === '/listFeature'}
            >
              Browse Features
            </Nav.Link>

            {currentUser && (
              <>
                <Nav.Link
                  id="list-stuff-nav"
                  href="/listUserReview"
                  active={pathName === '/listUserReview'}
                >
                  Your Reviews
                </Nav.Link>

                <Nav.Link
                  id="list-stuff-nav"
                  href="/map"
                  active={pathName === '/map'}
                >
=======
            </Nav.Link>
            <Nav.Link id="contact-nav" href="/contact">
              Contact Us
            </Nav.Link>
            <Nav.Link id="list-stuff-nav" href="/list" active={pathName === '/list'}>
              Browse All Features
            </Nav.Link>
            {currentUser && (
              <>
                <Nav.Link id="add-review-nav" href="/add" active={pathName === '/add'}>
                  Add a Review
                </Nav.Link>
                <Nav.Link id="map-nav" href="/map" active={pathName === '/map'}>
>>>>>>> Stashed changes
                  Campus Map
                </Nav.Link>
              </>
            )}

            {currentUser && role === 'ADMIN' && (
              <Nav.Link id="admin-stuff-nav" href="/admin" active={pathName === '/admin'}>
                Admin
              </Nav.Link>
            )}
          </Nav>
          <Nav className="ms-auto align-items-lg-center">
            {currentUser && (
              <Nav.Link
                href="/profile"
                active={pathName === '/profile'}
              >
                User Profile
              </Nav.Link>
            )}
            {session ? (
<<<<<<< Updated upstream
              <NavDropdown
                id="login-dropdown"
                title={currentUser}
              >
                <NavDropdown.Item
                  href="/api/auth/signout"
                >
                  <BoxArrowRight /> Sign Out
                </NavDropdown.Item>

                <NavDropdown.Item
                  href="/auth/change-password"
                >
=======
              <NavDropdown id="login-dropdown" title={currentUser}>
                <NavDropdown.Item id="login-dropdown-sign-out" href="/api/auth/signout">
                  <BoxArrowRight /> Sign Out
                </NavDropdown.Item>
                <NavDropdown.Item id="login-dropdown-change-password" href="/auth/change-password">
>>>>>>> Stashed changes
                  <Lock /> Change Password
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <NavDropdown
                id="login-dropdown"
                title="Login"
              >
                <NavDropdown.Item href="/auth/signin">
                  <PersonFill /> Sign in
                </NavDropdown.Item>
                <NavDropdown.Item href="/auth/signup">
                  <PersonPlusFill /> Sign up
                </NavDropdown.Item>
              </NavDropdown>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavBar;