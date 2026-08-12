import os
import pandas as pd
from difflib import SequenceMatcher

# ===============================
# DATASET PATHS
# ===============================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.abspath(os.path.join(BASE_DIR, "../data"))

FAKENEWSNET_PATH = os.path.join(DATA_DIR, "fakenewsnet_clean.csv")
NEWS_PATH = os.path.join(DATA_DIR, "news.csv")
BOOK1_PATH = os.path.join(DATA_DIR, "Book1.csv")
BOOK2_PATH = os.path.join(DATA_DIR, "Book2.csv")

# ===============================
# LOAD DATASETS (Cache them)
# ===============================
_dataset_cache = None

def load_datasets():
    """Load all datasets into memory once"""
    global _dataset_cache
    
    if _dataset_cache is not None:
        return _dataset_cache
    
    try:
        datasets = []
        
        # Load FakeNewsNet
        if os.path.exists(FAKENEWSNET_PATH):
            df_fake = pd.read_csv(FAKENEWSNET_PATH)
            if 'text' in df_fake.columns and 'label' in df_fake.columns:
                datasets.append(df_fake)
                print(f"✅ Loaded FakeNewsNet: {len(df_fake)} articles")
        
        # Load news.csv
        if os.path.exists(NEWS_PATH):
            df_news = pd.read_csv(NEWS_PATH)
            if 'text' in df_news.columns and 'label' in df_news.columns:
                datasets.append(df_news)
                print(f"✅ Loaded news.csv: {len(df_news)} articles")
        
        # Load Book2.csv (user-added news)
        if os.path.exists(BOOK2_PATH):
            try:
                df_book2 = pd.read_csv(BOOK2_PATH)
                if 'text' in df_book2.columns and 'label' in df_book2.columns:
                    datasets.append(df_book2)
                    print(f"✅ Loaded Book2.csv: {len(df_book2)} articles")
            except pd.errors.EmptyDataError:
                # Empty file (no header yet) - skip loading
                print("⚠️ Book2.csv exists but is empty; skipping")

        if datasets:
            _dataset_cache = pd.concat(datasets, ignore_index=True)
            print(f"✅ Total dataset size: {len(_dataset_cache)} articles")
            return _dataset_cache
        else:
            print("⚠️ No datasets found")
            return None
            
    except Exception as e:
        print(f"❌ Error loading datasets: {str(e)}")
        return None

# ===============================
# STRING SIMILARITY MATCHING
# ===============================
def string_similarity(text1: str, text2: str) -> float:
    """Calculate similarity ratio between two strings"""
    return SequenceMatcher(None, text1.lower(), text2.lower()).ratio()

def find_dataset_match(text: str, similarity_threshold: float = 0.75) -> dict:
    """
    Search for exact or similar match in datasets
    Returns: {"found": bool, "label": 0/1, "similarity": float, "original_text": str}
    """
    try:
        dataset = load_datasets()
        
        if dataset is None or len(dataset) == 0:
            return {"found": False, "label": None, "similarity": 0.0, "source": "no_data"}
        
        # Exact match (fastest)
        exact_matches = dataset[dataset['text'].str.lower() == text.lower()]
        if len(exact_matches) > 0:
            label = exact_matches.iloc[0]['label']
            return {
                "found": True,
                "label": int(label),
                "similarity": 1.0,
                "source": "exact_match",
                "original_text": exact_matches.iloc[0]['text']
            }
        
        # Similarity matching (more lenient)
        input_len = len(text)
        best_match = None
        best_similarity = 0.0
        
        for idx, row in dataset.iterrows():
            dataset_text = str(row['text'])
            
            # Skip if length difference is too large (optimization)
            if abs(len(dataset_text) - input_len) > len(text) * 0.5:
                continue
            
            sim = string_similarity(text, dataset_text)
            
            if sim > best_similarity:
                best_similarity = sim
                best_match = row
        
        # Return match if similarity exceeds threshold
        if best_similarity >= similarity_threshold:
            return {
                "found": True,
                "label": int(best_match['label']),
                "similarity": round(best_similarity, 3),
                "source": "similarity_match",
                "original_text": best_match['text']
            }
        
        return {"found": False, "label": None, "similarity": best_similarity, "source": "no_match"}
        
    except Exception as e:
        print(f"❌ Dataset matching error: {str(e)}")
        return {"found": False, "label": None, "similarity": 0.0, "source": "error", "error": str(e)}

# ===============================
# ADD NEW NEWS TO DATASET
# ===============================
def add_news_to_dataset(text: str, label: int):
    try:
        new_row = pd.DataFrame({
            "text": [text],
            "label": [label]
        })

        # Save user-added news to Book2.csv (as requested)
        # If the file doesn't exist or is empty, write header first
        if not os.path.exists(BOOK2_PATH) or os.path.getsize(BOOK2_PATH) == 0:
            new_row.to_csv(BOOK2_PATH, index=False)
        else:
            new_row.to_csv(BOOK2_PATH, mode="a", header=False, index=False)

        # Clear cache so next load_datasets() sees the new row
        global _dataset_cache
        _dataset_cache = None

        print(f"✅ Added new news to dataset: {text[:60]}")

    except Exception as e:
        print(f"❌ Dataset write error: {str(e)}")

# ===============================
# INITIALIZE DATASETS ON MODULE LOAD
# ===============================
print("🔄 Initializing dataset matcher...")
load_datasets()
