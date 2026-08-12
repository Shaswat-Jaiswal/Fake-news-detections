import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "./Blog.css";

export const Blog = () => {
  const location = useLocation();
  const [relatedArticles, setRelatedArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get related articles from navigation state or localStorage
    const articles = location.state?.relatedArticles ||
                    JSON.parse(localStorage.getItem('lastAnalysisArticles') || '[]');

    setRelatedArticles(articles);
    setLoading(false);

    // Store articles for persistence
    if (articles.length > 0) {
      localStorage.setItem('lastAnalysisArticles', JSON.stringify(articles));
    }
  }, [location.state]);

  if (loading) {
    return (
      <div className="blog-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading related articles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="blog-container">
      <div className="blog-header">
        <h1>📰 Related Articles</h1>
        <p className="blog-subtitle">
          Explore comprehensive coverage from trusted news sources
        </p>
      </div>

      {relatedArticles.length === 0 ? (
        <div className="no-articles">
          <div className="no-articles-icon">📭</div>
          <h3>No Related Articles Found</h3>
          <p>Try analyzing different news content to discover related articles.</p>
        </div>
      ) : (
        <div className="articles-grid">
          {relatedArticles.map((article, index) => (
            <article key={index} className="article-card">
              <div className="article-header">
                <div className="article-source">
                  <span className="source-badge">{article.publication}</span>
                </div>
                <div className="article-number">#{index + 1}</div>
              </div>

              <div className="article-content">
                <h3 className="article-title">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="article-link"
                  >
                    {article.title}
                  </a>
                </h3>
              </div>

              <div className="article-footer">
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="read-article-btn"
                >
                  Read Full Article →
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="blog-footer">
        <p className="footer-text">
          Articles sourced from The Guardian and NewsAPI • Updated in real-time
        </p>
      </div>
    </div>
  );
};
