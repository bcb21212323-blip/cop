# 🌟 Multilingual Vocabulary Learning Companion — Features & Architecture

This interactive, high-fidelity full-stack application is designed for language acquisition. It provides real-time vocabulary, contextual reading, quiz validation, voice practice feedback, and robust offline-fallback logic.

---

## 🚀 Core Features

### 1. 📂 Vocabulary Decks Manager
*   **Deck Organization**: Create custom learning decks, rename existing decks, or delete unused ones.
*   **Vocab Database**: Save words with customized phonetic spellings, definitions, and native language notes.
*   **Bulk Actions**: Move terms across decks or duplicate selected vocabulary items instantly.
*   **Local Storage Sync**: Your custom decks are saved securely on your device, preventing data loss.

### 2. 📖 Interactive Paragraph Reader
*   **Custom Context Builder**: Type or paste paragraphs in your target language, or select from hand-curated multi-level lessons.
*   **Tap-to-Explain Elements**: Click any word in the text to initiate a real-time dictionary search.
*   **Instant Context Saving**: Directly add newly discovered words from the reading pane into your active decks with a single tap.
*   **AI Paragraph Generator**: If an API key is configured, generate customized practice paragraphs on any user-specified topic.

### 3. 🗂️ Sensory Flashcards Study Mode
*   **Spaced Validation**: Swipe or click through active terms.
*   **Audio Synthesis**: Built-in text-to-speech audio players speak words in their correct accent.
*   **Dynamic Status Transitions**: Mark terms as *New*, *Learning*, or *Mastered*. Your local learning progress is saved dynamically.

### 4. 🧠 Conversational Quiz Trainer & Missed Item Re-Driller
*   **Dynamic Question Pools**: Automatically generates interactive multiple-choice tests utilizing distractors and definitions.
*   **Achievements & Badges**: Tracks milestones (Word Saved Counts, Mastery Goals, Active Streaks).
*   **Targeted Re-Drill Engine**: 
    *   If you answer questions incorrectly in a quiz, the summary page isolates exactly **which words you missed**.
    *   Dynamic card layouts display phonetic markers and vocabulary definitions for the missed list.
    *   Provides a **"Re-drill these words"** button that kicks off an intense focus review session exclusively targeting missed terms, allowing you to master them efficiently before moving on.

### 5. 🎙️ High-Performance Pronunciation Coach
*   **Speech Analysis**: Records target spoken pronunciations in the browser.
*   **Voice Timelines**: Generates a beautiful dynamic timeline of spoken words mapped over target phonetic timing blocks, showcasing interactive pronunciation scores and detailed syllable feedback.

---

## 🛠️ How Word Definitions, Synonyms, and Examples Work

The application uses an automatic **Tiered Hybrid Architecture** to look up definitions, synonyms, and conversational examples. This keeps the application 100% operational regardless of whether you have configured backend AI API keys or are running a keyless local environment.

### Tier 1: High-Performance AI Generation (Enriched Output)
If **Gemini API Key** (`process.env.GEMINI_API_KEY`) or **OpenRouter API Key** is present:
1.  **AI Multilingual Tutor**: The app prompts lightweight, fast LLM modules (`gemini-3.5-flash` or configured OpenRouter models) using advanced JSON Schemas.
2.  **Granular Contextual Generation**:
    *   Retrieves highly accurate phonetic spellings (IPA).
    *   Translates complex definitions with side-by-side native translation guidelines.
    *   Generates **exactly three distinct daily contextual conversational expressions** using the words.
    *   Provides the precise visual context and translations of those example sentences.

### Tier 2: Free Tiered APIs fallback (Keyless & 100% Free)
If no API keys are configured, the backend automatically transitions to our high-eligibility keyless APIs:
1.  **Free Dictionary API (`https://api.dictionaryapi.dev`)**:
    *   Queries real-time dictionaries to parse phonetic markers, definitions, synonyms, and native usage examples.
2.  **MyMemory Translation API (`https://api.mymemory.translated.net`)**:
    *   If translating between a student's native language (e.g. Spanish) and a target language (e.g. English), it sends translated payloads of definitions seamlessly.
    *   If learning a non-English target language, it automatically translates the word to English, fetches English dictionary entries, and translates definitions back to the learned vocabulary language.
3.  **Proactive State Fallback**:
    *   If network connections are unavailable, custom pre-built conversational mock structures take over, ensuring the UI remains robust and never crashes.
