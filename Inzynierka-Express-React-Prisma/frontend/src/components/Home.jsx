import React from 'react';
import './css/Home.css';
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="home-container">
      <head>
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap" rel="stylesheet"/>
</head>

      <header className="home-header">
        <h1>Welcome to Happening</h1>
        <p>Your go-to place for exciting events and happenings.</p>
        <Link to ="/login">
          <button className="cta-button">Discover Events</button>
      </Link>
      
      </header>

      <section className="home-section">
        <h2>Popular Events</h2>
        <div className="events-list">
          <div className="event-card">
            <h3>Music Festival 2024</h3>
            <p>Join the biggest music festival of the year!</p>
            <div className="testimonial-card">
              <p>"The Music Festival 2024 was an unforgettable experience. The atmosphere was electric!"</p>
              <p>- Alex</p>
            </div>
          </div>
          <div className="event-card">
            <h3>Art Expo</h3>
            <p>Experience the world of contemporary art.</p>
            <div className="testimonial-card">
              <p>"Art Expo showcased such amazing pieces. It was inspiring to see so much talent in one place."</p>
              <p>- Jamie</p>
            </div>
          </div>
          <div className="event-card">
            <h3>Tech Conference</h3>
            <p>Stay ahead with the latest in technology.</p>
            <div className="testimonial-card">
              <p>"The Tech Conference was incredibly informative. I learned a lot about upcoming tech trends."</p>
              <p>- Taylor</p>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section">
        <h2>Why Choose Happening?</h2>
        <div className="features-list">
          <div className="feature-card">
            <h3>Wide Variety</h3>
            <p>From music to tech, find events that match your interests.</p>
          </div>
          <div className="feature-card">
            <h3>Easy to Use</h3>
            <p>Our user-friendly interface makes finding events a breeze.</p>
          </div>
          <div className="feature-card">
            <h3>Stay Informed</h3>
            <p>Receive notifications and stay updated on the latest events.</p>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <p>&copy; 2024 Happening. Kasia, Martyna, Kuba :D .</p>
      </footer>
    </div>
  );
}

export default Home;
