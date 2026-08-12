import os
import requests

NEWS_API_KEY = os.getenv("NEWS_API_KEY")

def newsapi_strong_match(text: str) -> bool:
    """
    Check if news text matches articles from NewsAPI sources
    Returns True if strong match found
    """

    if not NEWS_API_KEY:
        return False

    try:
        # Extract first 10 words as keywords
        words = text.lower().split()
        keywords = " ".join(word.strip('.,:;!?') for word in words[:10])

        url = "https://newsapi.org/v2/everything"

        params = {
            "q": keywords,
            "apiKey": NEWS_API_KEY,
            "pageSize": 20,
            "sortBy": "relevancy",
            "language": "en"
        }

        res = requests.get(url, params=params, timeout=10).json()
        articles = res.get("articles", [])

        if not articles:
            return False

        stop_words = {
            "the","a","an","is","are","was","were","be","been",
            "and","or","but","in","on","at","to","for","of",
            "by","with","as","has","have","had","do","does","did",
            "that","this","it","from","up","about"
        }

        text_words = set(
            word.lower()
            for word in text.split()
            if len(word) > 2 and word.lower() not in stop_words
        )

        for article in articles:
            title = article.get("title", "")

            title_words = set(
                word.lower()
                for word in title.split()
                if len(word) > 2 and word.lower() not in stop_words
            )

            if not title_words:
                continue

            overlap = len(text_words & title_words)
            ratio = overlap / max(len(text_words), 1)

            # Strong match criteria
            if ratio >= 0.3 and overlap >= 2:
                return True

        return False

    except Exception as e:
        print(f"⚠️ NewsAPI Error: {str(e)}")
        return False
    