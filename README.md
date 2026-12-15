# WordGuess

A browser-based Wordle clone built with vanilla JavaScript. Guess the 5-letter word in 5 attempts. Features keyboard input and clickable buttons, with real-time feedback on each guess using color-coded tiles: green for correct position, yellow for correct letter in wrong position, and gray for letters not in the word.

## Prerequisites

- **Browser**: Modern browser with ES6+ support (Chrome, Firefox, Safari, Edge)
- **Local Server** (optional): For cross-origin compatibility with the dictionary file, run via HTTP:
  - Python 3: `python3 -m http.server 8000`
  - Node.js: `npx http-server`
  - PHP: `php -S localhost:8000`

## Quickstart

### 1. Get the Code
```bash
# Clone or download the repository
git clone <repo-url>
cd Wordle
```

### 2. Run a Local Server

Choose one of the following methods:

**Python 3** (most common):
```bash
python3 -m http.server 8000
```

**Node.js** (if you have npm installed):
```bash
npx http-server
```

**PHP**:
```bash
php -S localhost:8000
```

**Live Server** (VS Code extension):
Install the "Live Server" extension and right-click `index.html` → "Open with Live Server"

### 3. Play
Open your browser to `http://localhost:8000` and start playing.

**Note**: Running `index.html` directly in the browser (`file://`) will fail due to CORS restrictions on the `dictionary.json` file. Always use an HTTP server.

## Usage

### Gameplay
1. **Input**: Type letters using your keyboard or click the on-screen keyboard buttons
2. **Submit**: Press ENTER or click the ENTER button with all 5 tiles filled
3. **Feedback**:
   - 🟩 **Green**: Correct letter in correct position
   - 🟨 **Yellow**: Correct letter in wrong position
   - ⬜ **Gray**: Letter not in the word
4. **Win**: Find the word within 5 guesses
5. **Lose**: Run out of guesses → see the answer and restart

### Input Methods
- **Keyboard**: Type letters, use Backspace, press Enter
- **Mouse/Touch**: Click keyboard buttons below the game board

### Error Feedback
- **Incomplete word**: Board shakes when you press Enter without 5 letters
- **Invalid word**: Board shakes and tiles show red border when word isn't in dictionary

## Configuration

No external configuration needed. Game settings are hardcoded:

```javascript
// From script.js
const GAME_CONFIG = {
  height: 5,  // 5 guesses
  width: 5    // 5-letter words
};
```

Modify `GAME_CONFIG` in `script.js` to change guess limit or word length.

## Project Structure

```
Wordle/
├── index.html        # Game UI and HTML structure
├── script.js         # Game logic (348 lines)
│                     # - State management (gameState object)
│                     # - Keyboard/button handlers
│                     # - Word validation and scoring
│                     # - Dictionary loading
├── style.css         # Styling and animations (251 lines)
│                     # - Keyboard button styles
│                     # - Flip animations (correct, present, absent)
│                     # - Shake animation (error feedback)
├── dictionary.json   # Word database
│                     # - 14,855 valid guess words
│                     # - 592 possible answer words
└── README.md         # This file
```

## How It Works

1. **Startup**: Browser loads `index.html`, which runs `script.js` and loads `dictionary.json` via async fetch
2. **Game State**: `gameState` object tracks row, column, current word, guessed words, and game-over status
3. **Input**: Both keyboard events and button clicks update the board in real-time
4. **Validation**: On Enter, the guess is checked against the dictionary and the answer
5. **Feedback**: Tiles animate with color feedback; keyboard keys update with state

## Technical Details

- **No dependencies**: Pure vanilla JavaScript (ES6+), no frameworks or build tools
- **No build step**: Drop files in a directory, serve via HTTP
- **Local first**: Dictionary loaded from JSON file at runtime; no backend server required
- **Responsive**: Works on desktop and mobile with touch support

