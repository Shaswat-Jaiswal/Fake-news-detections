import express from "express";
import axios from "axios";

const router = express.Router();

// 🔹 ML API Configuration
const ML_API_URL = process.env.ML_API_URL || "http://127.0.0.1:5001";

// 🔹 Guardian checker
const checkGuardian = async (text) => {
  const GUARDIAN_API_KEY = process.env.GUARDIAN_API_KEY;

  try {
    if (!GUARDIAN_API_KEY) {
      console.warn("⚠️ GUARDIAN_API_KEY not set");
      return { found: false, articles: [] };
    }

    const cleanText = text
      .toLowerCase()
      .replace(/[’'"]/g, "")
      .replace(/[^a-z0-9\s]/g, "");

    // 🔹 Improved keyword extraction for better article matching
    const stopWords = ["is","the","a","an","on","in","to","from","and","or","by","of","hasnt","despite","here","this","that","with","will","but","are","was","were","been","have","had","has","can","could","would","should","may","might","must","shall","here","there","when","where","why","how","all","any","both","each","few","more","most","other","some","such","no","nor","not","only","own","same","so","than","too","very","just","now"];
    const words = cleanText.split(/\s+/).filter(w => w.length > 2 && !stopWords.includes(w));

    // Extract key entities and topics
    const entities = words.filter(w =>
      w.length > 3 &&
      (w.includes('stan') || w.includes('land') || w.includes('stan') || // countries
       w.includes('wang') || w.includes('singh') || w.includes('kumar') || // names
       w.includes('march') || w.includes('protest') || w.includes('shutdown') || // events
       w.includes('government') || w.includes('minister') || w.includes('party')) // politics
    );

    // Primary search with specific keywords
    let keywords = entities.length > 0 ? entities.slice(0, 4).join(" ") : words.slice(0, 6).join(" ");

    // Fallback: broader search terms for Indian news
    if (keywords.length < 10) {
      const fallbackTerms = ["india", "indian", "politics", "government", "protest", "ladakh", "kashmir"];
      keywords = [...entities, ...fallbackTerms].slice(0, 6).join(" ");
    }

    console.log("🔍 Guardian search keywords:", keywords);

    const response = await axios.get(
      "https://content.guardianapis.com/search",
      {
        params: {
          q: keywords,
          "api-key": GUARDIAN_API_KEY,
          "page-size": 5,
          "order-by": "relevance",
          "from-date": "2024-01-01" // Recent articles only
        }
      }
    );

    const results = response.data?.response?.results || [];

    if (results.length > 0) {
      return {
        found: true,
        articles: results.map(a => ({
          title: a.webTitle,
          url: a.webUrl,
          publication: "The Guardian"
        }))
      };
    }

    return { found: false, articles: [] };

  } catch (err) {
    console.error("❌ Guardian API error:", err.message);
    return { found: false, articles: [] };
  }
};

const checkNEWSAPI  = async (text) => {
  const NEWS_API_KEY = process.env.NEWS_API_KEY;

  try {
    if (!NEWS_API_KEY) {
      console.warn("⚠️ NEWS_API_KEY not set");
      return { found: false, articles: [] };
    }

    const cleanText = text
      .toLowerCase()
      .replace(/[’'"]/g, "")
      .replace(/[^a-z0-9\s]/g, "");

    // 🔹 Enhanced keyword extraction for NewsAPI
    const stopWords = ["is","the","a","an","on","in","to","from","and","or","by","of","hasnt","despite","here","this","that","with","will","but","are","was","were","been","have","had","has","can","could","would","should","may","might","must","shall"];
    const words = cleanText.split(/\s+/).filter(w => w.length > 2 && !stopWords.includes(w));

    // Extract key terms including Indian context
    const keyTerms = words.filter(w =>
      w.length > 3 &&
      (w.includes('wangchuk') || w.includes('sonam') || w.includes('ladakh') ||
       w.includes('kashmir') || w.includes('india') || w.includes('indian') ||
       w.includes('protest') || w.includes('shutdown') || w.includes('government') ||
       w.includes('minister') || w.includes('march') || w.includes('freed'))
    );

    // Primary search keywords
    let keywords = keyTerms.length > 0 ? keyTerms.slice(0, 4).join(" ") : words.slice(0, 6).join(" ");

    // Add Indian context if not present
    if (!keywords.includes('india') && !keywords.includes('indian')) {
      keywords += " india";
    }

    console.log("📰 NewsAPI search keywords:", keywords);

    // Try multiple search strategies
    const searchStrategies = [
      // Strategy 1: Specific keywords
      { q: keywords, sortBy: "relevancy" },
      // Strategy 2: Broader search with Indian sources
      { q: keywords.split(" ").slice(0, 2).join(" "), sortBy: "publishedAt" },
      // Strategy 3: Fallback to general India news
      { q: "India politics OR India government OR India protest", sortBy: "publishedAt" }
    ];

    let allResults = [];

    for (const strategy of searchStrategies) {
      // Stop collecting results once we have more than 10 items
      if (allResults.length > 10) break;

      try {
        const response = await axios.get(
          "https://newsapi.org/v2/everything",
          {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
              "Accept": "application/json",
              "Accept-Encoding": "gzip, deflate, br",
              "Connection": "keep-alive"
            },
            timeout: 3000,
            params: {
              ...strategy,
              pageSize: 10,
              language: "en",
              from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Last 30 days
              apiKey: NEWS_API_KEY
            }
          }
        );

        const results = response.data?.articles || [];
        allResults.push(...results);
      } catch (err) {
        console.warn("NewsAPI strategy failed:", err.response?.status || err.message);
      }
    }

    // Remove duplicates and filter relevant results
    const uniqueResults = allResults
      .filter((article, index, self) =>
        index === self.findIndex(a => a.title === article.title)
      )
      .filter(article =>
        article.title &&
        article.url &&
        !article.title.toLowerCase().includes('removed') &&
        !article.title.toLowerCase().includes('deleted')
      )
      .slice(0, 8);

    if (uniqueResults.length > 0) {
      return {
        found: true,
        articles: uniqueResults.map(a => ({
          title: a.title,
          url: a.url,
          publication: a.source.name || "NewsAPI"
        }))
      };
    }

    return { found: false, articles: [] };

  } catch (err) {
    console.error("❌ NewsAPI error:", err.message);
    return { found: false, articles: [] };
  }
};


// 🔹 Analyze route
router.post("/analyze", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Text is empty" });
    }

    if (text.length > 500) {
      return res.status(400).json({ message: "Text too long" });
    }

    // ML API (with fallback in case the ML service is unavailable)
    let mlResponse;

    try {
      mlResponse = await axios.post(
        `${ML_API_URL}/check`,
        { text },
        { timeout: 3000 }
      );
    } catch (error) {
      console.error("ML API failed:", error.message);

      mlResponse = {
        data: {
          prediction: "Unknown",
          confidence: 50
        }
      };
    }

    let result = "";

    const prediction = mlResponse.data.prediction;
    const rawConfidence = mlResponse.data.confidence;
    // Cap the displayed confidence below 100 so it doesn't show 100% certainty
    const confidence = Math.min(98, typeof rawConfidence === "number" ? rawConfidence : 0);

  // const sourceVerification = mlResponse.data.source_verification || [];

  if (prediction === "Real") {
    result = `Real (Confidence: ${confidence}%)`;
  } else {
    result = `Fake (Confidence: ${confidence}%)`;
  }

  console.log("📰 Final result:", result);

  // Fetch related articles from Guardian and NewsAPI
  const guardianResult = await checkGuardian(text);
  const newsResult = await checkNEWSAPI(text);

  // Combine articles from both sources
  const relatedArticles = [
    ...(guardianResult.articles || []),
    ...(newsResult.articles || [])
  ];

  // Deduplicate articles by title
  const uniqueArticles = [];
  const seen = new Set();

  for (let art of relatedArticles) {
    if (!seen.has(art.title)) {
      seen.add(art.title);
      uniqueArticles.push(art);
    }
  }

  res.json({
    result,
    prediction: mlResponse.data.prediction,
    confidence: confidence,
    related_articles: uniqueArticles.slice(0, 10)
  });

  } catch (error) {
    console.error("ML ERROR ❌", error.message);
    if (error.response) {
      console.error("ML response error:", error.response.status, error.response.data);
    }
    res.status(500).json({
      message: "ML analysis failed",
      error: error.message,
      details: error.response?.data || null,
    });
  }
});

export default router;
