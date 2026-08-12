import React from "react";
import "./About.css";

export const About = () => {
  return (
    <div className="about-container">
        <div className="about-container-1">
      <h1 className="about-title">Fake News Detection System</h1>

      <p className="about-description">
        An AI powered platform that analyzes news statements and determines
        whether they are real or fake using machine learning and trusted
        news sources.
      </p>

      <div className="about-section">
        <h2>Our Mission</h2>
        <p>
          In today's digital world misinformation spreads very quickly.
          Our goal is to provide users with a reliable tool to verify
          information and promote trustworthy news consumption.
        </p>
      </div>

      <div className="about-section">
        <h2>How It Works</h2>
        <ul>
          <li>User submits a news statement.</li>
          <li>The system sends it to a Machine Learning model.</li>
          <li>The model predicts whether the news is Real or Fake.</li>
          <li>Trusted news APIs verify the news.</li>
          <li>A credibility score is generated.</li>
        </ul>
      </div>

      <div className="about-section">
        <h2>Technologies Used</h2>
        <ul>
          <li>Frontend – React + Vite</li>
          <li>Backend – Node.js + Express</li>
          <li>Database – MongoDB</li>
          <li>Authentication – JWT</li>
          <li>Machine Learning – Python</li>
          <li>APIs – Guardian API, NewsAPI</li>
        </ul>
      </div>

      <div className="about-section">
        <h2>Key Features</h2>
        <ul>
          <li>AI Based Fake News Detection</li>
          <li>Source Verification</li>
          <li>Related News Articles</li>
          <li>User Authentication</li>
        </ul>
      </div>

      <div className="about-section">
        <h2>Future Improvements</h2>
        <ul>
          <li>Multilingual Fake News Detection</li>
          <li>Social Media Fact Checking</li>
          <li>Browser Extension</li>
          <li>Real Time News Monitoring</li>
        </ul>
      </div>

      <div className="about-section">
        <h2>Developers</h2>

        <div className="developers">
          <span className="dev">Shaswat Jaiswal</span>
          <span className="dev">Nitesh Singh</span>
          <span className="dev">Shantanu Singh</span>
          <span className="dev">Nikhil Singh</span>
        </div>

      </div>
     </div>
    </div>

  );
};


