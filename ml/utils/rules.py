# src/utils/rules.py
import re

# ===============================
# VALID REAL PEOPLE (भारतीय राजनेता + अन्य)
# ===============================
VALID_PEOPLE = {
    # Prime Ministers
    "narendra modi", "pm modi", "jawaharlal nehru", "rajiv gandhi", "indira gandhi", 
    "manmohan singh", "atal bihari vajpayee", "inder kumar gujral",
    "deve gowda", "l k advani", "p v narasimha rao",
    
    # Current Ministers
    "amit shah", "rajnath singh", "nirmala sitharaman", "nitin gadkari",
    "smriti irani", "piyush goyal", "bharati pawar", "ashwini vaishnaw",
    
    # Opposition Leaders
    "rahul gandhi", "priyanka gandhi", "mamata banerjee", "mk stalin",
    "arvind kejriwal", "nitesh kulkarni", "yechury", "sitaram yechury",
    "didi", "tejashwi yadav", "akhilesh yadav", "sharad pawar",
    
    # Other Known Figures
    "virat kohli", "salman khan", "shah rukh khan", "aamir khan",
    "amitabh bachchan", "ratan tata", "dhirubhai ambani", "mukesh ambani",
    "anil ambani", "gautam adani", "sundar pichai"
}

IMPORTANT_PEOPLE = list(VALID_PEOPLE)

# Current leaders (as of 2026)
CURRENT_PM = ["narendra modi", "modi"]
CURRENT_CM_UP = ["yogi adityanath"]  # Uttar Pradesh Chief Minister
CURRENT_CM_BIHAR = ["nitish kumar"]  # Bihar Chief Minister
CURRENT_CM_WB = ["mamata banerjee"]  # West Bengal Chief Minister
CURRENT_CM_MAHARASHTRA = ["eknath shinde"]  # Maharashtra Chief Minister
# Add more as needed

DEATH_KEYWORDS = [
    "is dead", "has died", "killed", "passed away", "died", "death",
    # Hinglish / roman Hindi death phrases
    "mar gaya", "mar gya", "mar gaye", "mar gyi", "mar gaya hai"
]
ALIVE_KEYWORDS = [
    "is alive", "is living", "still alive", "alive today", "has survived",
    # Hinglish / roman Hindi expressions
    "amr gaye", "amr gya", "amr gaya", "amr hai", "amr", "jeevit"
]

# =============================== 
# DECEASED IMPORTANT PEOPLE
# ===============================
DEAD_PEOPLE = {
    "apj abdul kalam", "abdul kalam", "dr. abdul kalam",
    "indira gandhi", "rajiv gandhi", "sardar vallabhbhai patel",
    "mahatma gandhi", "b r ambedkar", "sardar patel",
    "jawaharlal nehru", "sardar vallabhbhai patel",
    "lal bahadur shastri", "morarji desai", "charan singh",
    "v p singh", "chandra shekhar", "p v narasimha rao",
    "atal bihari vajpayee", "manmohan singh", "inder kumar gujral",
    "deve gowda", "i k gujral", "h d deve gowda"
}

# ===============================
# FUNCTION: Check current position claims
# ===============================
def check_current_positions(text: str) -> bool:
    """
    Check if text makes incorrect claims about current leaders
    Returns False if incorrect claim found (FAKE), True if no issues
    """
    text_lower = text.lower()
    
    # Check PM claims
    if "pm" in text_lower or "prime minister" in text_lower:
        for pm in CURRENT_PM:
            if pm in text_lower:
                return True  # Correct claim
        # If PM mentioned but not current, it's potentially fake
        # But this is complex, so for now, allow it
        pass
    
    # Check CM claims - simple check
    if "cm" in text_lower or "chief minister" in text_lower:
        # If it claims someone is CM who isn't, it could be fake
        # But for simplicity, allow all CM claims for now
        pass
    
    return True  # No incorrect claims detected

# ===============================
# FUNCTION: Check if person name is VALID (not fictional)
# ===============================
def validate_person_names(text: str) -> dict:
    """
    Checks if text mentions UNKNOWN/FICTIONAL people
    Returns: {"valid": True/False, "invalid_names": [list], "reason": ""}
    """
    text_lower = text.lower()

    BLOCKED_ENTITIES = {
        "uit", "university", "college", "school",
        "weather", "temperature", "policy scheme",
        "today weather","weather is",
    "temperature today"
    }

    for entity in BLOCKED_ENTITIES:
        if entity in text_lower:
            return {
                "valid": False,
                "invalid_names": [entity],
                "reason": "Non-news or non-human entity detected"
            }
    mentioned_people = []

    # Allowed PM names (only these will be treated as valid when title is PM)
    ALLOWED_PM_NAMES = {"modi", "narendra modi", "jawaharlal nehru", "nehru", "indira gandhi", "rajiv gandhi", "atal bihari vajpayee", "manmohan singh"}
    # Match: pm <name> or pm <firstname lastname> (single or double names)
    pm_pattern = r'\b(pm|prime minister)\b\s+([a-z]+(?:\s[a-z]+)?)\b'
    matches = re.findall(pm_pattern, text_lower)

    invalid = []

    for title, name in matches:
        clean_name = name.strip().lower()
        # Check if name is in allowed list (exact match or partial match)
        is_valid = clean_name in ALLOWED_PM_NAMES
        
        if not is_valid:
            invalid.append(f"{title} {name}")

    if invalid:
        return {
            "valid": False,
            "invalid_names": invalid,
            "reason": "Unknown or fictional PM detected"
        }

    # --------------------------------------
    # 3️⃣ Otherwise valid
    # --------------------------------------

    return {
        "valid": True,
        "invalid_names": [],
        "reason": ""
    }

    # # Extract potential person names with optional title
    # pattern = r'(?:\b(pm|prime minister|minister)\b\s*)?([a-z][a-z\.\s]+?)\s+(?:launches|announces|says|declares|reveals|opens|introduces|unveils)'

    # matches = re.findall(pattern, text_lower)
    # # matches: list of tuples (title_or_empty, name)

    # invalid_names = []

    # for title, name in matches:
    #     clean_name = name.strip()

    #     # If title indicates PM, only allow ALLOWED_PM_NAMES
    #     if title and title.strip() in {"pm", "prime minister", "minister"}:
    #         is_allowed_pm = any(allowed in clean_name or clean_name in allowed for allowed in ALLOWED_PM_NAMES)
    #         if not is_allowed_pm:
    #             invalid_names.append(f"{title.strip()} {clean_name}")
    #         continue

    #     # For non-PM mentions, fall back to VALID_PEOPLE check
    #     is_valid = any(valid_name in clean_name or clean_name in valid_name for valid_name in VALID_PEOPLE)
    #     if not is_valid and len(clean_name) > 2:
    #         invalid_names.append(clean_name)

    # if invalid_names:
    #     return {
    #         "valid": False,
    #         "invalid_names": invalid_names,
    #         "reason": f"Mentioned unknown/fictional person detected: {', '.join(set(invalid_names))}"
    #     }

    # return {"valid": True, "invalid_names": [], "reason": ""}

# ===============================
# FUNCTION: Rule-based check for fake news
# ===============================
def rule_based_check(text: str) -> bool:
    text_lower = text.lower()

    # Check death claims about living people (FAKE)
    for person in IMPORTANT_PEOPLE:
        if person in text_lower:
            for death_word in DEATH_KEYWORDS:
                if death_word in text_lower:
                    return False   # ❌ Death claim about living person = FAKE

    # Check alive claims about dead people (FAKE)
    for person in DEAD_PEOPLE:
        if person in text_lower:
            for alive_word in ALIVE_KEYWORDS:
                if alive_word in text_lower:
                    return False   # ❌ Alive claim about dead person = FAKE

    # Check incorrect current position claims (FAKE)
    if not check_current_positions(text):
        return False  # ❌ Wrong current leader claim = FAKE

    return True  # ✅ No rule violations
