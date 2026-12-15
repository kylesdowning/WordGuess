// Game Configuration
const GAME_CONFIG = {
  height: 5,
  width: 5
};


// Word Dictionary - Loaded from dictionary.json
let WORD_DICTIONARY = { guess: [], answer: [] };

// Load dictionary from JSON file
async function loadDictionary() {
  try {
    const response = await fetch('dictionary.json');
    if (!response.ok) {
      throw new Error(`Failed to load dictionary: ${response.statusText}`);
    }
    WORD_DICTIONARY = await response.json();
    console.log(`Dictionary loaded: ${WORD_DICTIONARY.guess.length} guess words, ${WORD_DICTIONARY.answer.length} answer words`);
  } catch (error) {
    console.error('Error loading dictionary:', error);
  }
}


// Game State Object
const gameState = {
  row: 0,
  col: 0,
  gameOver: false,
  word: '',
  prevWords: [],

  init() {
    this.row = 0;
    this.col = 0;
    this.gameOver = false;
    this.prevWords = [];
    this.word = this.getRandomWord();
    console.log('Word:', this.word);
  },

  getRandomWord() {
    const randomIndex = Math.floor(Math.random() * WORD_DICTIONARY.answer.length);
    return WORD_DICTIONARY.answer[randomIndex].toLowerCase();
  },

  reset() {
    this.init();
    document.getElementById('restart-btn').style.display = 'none';
    document.getElementById('answer').innerText = '';
    createBoard();
    resetKeyboard();
    // Re-add keyboard listener after reset
    setupKeyboardListener();
  }
};

// ===== DOM Helper Functions =====

function getTile(row, col) {
  return document.getElementById(`${row}-${col}`);
}

function getKeyboardKey(letter) {
  return document.getElementById(letter);
}

function getTileContent(tile) {
  return tile.innerText.toLowerCase();
}

function buildWordFromBoard() {
  let word = '';
  for (let i = 0; i < gameState.col; i++) {
    word += getTileContent(getTile(gameState.row, i));
  }
  return word;
}

function styleTileBorder(row, borderStyle) {
  for (let i = 0; i < gameState.col; i++) {
    getTile(row, i).style.border = borderStyle;
  }
}

function clearKeyboardClassList(letter) {
  const key = getKeyboardKey(letter);
  while (key.classList.length > 0) {
    key.classList.remove(key.classList.item(0));
  }
}

function updateKeyboardStyle(letter, className) {
  const key = getKeyboardKey(letter);
  // Remove only state classes, preserve tile and t1 classes
  key.classList.remove('correct', 'present', 'absent');
  // Add the new state class
  key.classList.add(className);
}

// ===== Main Game Functions =====

function initialize() {
  gameState.init();
  createBoard();
  setupKeyboardListener();
}

function createBoard() {
  const boardElement = document.getElementById('board');
  boardElement.innerHTML = '';

  for (let i = 0; i < GAME_CONFIG.height; i++) {
    for (let j = 0; j < GAME_CONFIG.width; j++) {
      let tile = document.createElement('span');
      tile.id = `${i}-${j}`;
      tile.classList.add('tile');
      boardElement.appendChild(tile);
    }
  }
}

function setupKeyboardListener() {
  document.addEventListener('keyup', handleKeyInput);
  setupKeyboardButtonListeners();
}

function setupKeyboardButtonListeners() {
  // Set up click handlers for all keyboard buttons
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  for (let i = 0; i < letters.length; i++) {
    const btn = getKeyboardKey(letters[i]);
    if (btn) {
      btn.addEventListener('click', () => handleLetterClick(letters[i]));
    }
  }

  // Set up enter and backspace buttons
  const enterBtn = getKeyboardKey('enter');
  const backspaceBtn = getKeyboardKey('backspace');

  if (enterBtn) {
    enterBtn.addEventListener('click', handleEnterClick);
  }

  if (backspaceBtn) {
    backspaceBtn.addEventListener('click', handleBackspaceClick);
  }
}

function handleLetterClick(letter) {
  if (gameState.gameOver) return;

  if (gameState.col < GAME_CONFIG.width) {
    const tile = getTile(gameState.row, gameState.col);
    if (tile.innerText === '') {
      tile.innerText = letter.toUpperCase();
      gameState.col++;
    }
  }
}

function handleBackspaceClick() {
  if (gameState.gameOver) return;

  if (0 < gameState.col && gameState.col <= GAME_CONFIG.width) {
    gameState.col--;
    getTile(gameState.row, gameState.col).innerText = '';
  }
}

function handleEnterClick() {
  if (gameState.gameOver) return;

  if (gameState.col === GAME_CONFIG.width) {
    processWord();
  } else {
    // Word not complete - shake the board
    shakeRow(gameState.row);
  }
}

function shakeRow(row) {
  const board = document.getElementById('board');
  board.classList.remove('shake');
  // Trigger reflow to restart animation
  void board.offsetWidth;
  board.classList.add('shake');

  // Remove shake class after animation ends
  setTimeout(() => {
    board.classList.remove('shake');
  }, 500);
}

function processWord() {
  const guess = buildWordFromBoard();

  if (guess.toLowerCase() === gameState.word.toLowerCase()) {
    // Correct guess!
    document.getElementById('answer').innerText = '✓ You won! The word was: ' + gameState.word;
    gameState.gameOver = true;
    showRestartButton();
  } else if (WORD_DICTIONARY.guess.includes(guess) && !gameState.prevWords.includes(guess)) {
    // Valid guess, process it
    styleTileBorder(gameState.row, 'solid 2px white');
    evaluateGuess(guess);
    gameState.row++;
    gameState.col = 0;
    gameState.prevWords.push(guess);

    // Check if out of guesses
    if (gameState.row === GAME_CONFIG.height) {
      gameState.gameOver = true;
      document.getElementById('answer').innerText = '✗ Game Over! The word was: ' + gameState.word;
      showRestartButton();
    }
  } else {
    // Invalid guess - shake the board
    shakeRow(gameState.row);
    styleTileBorder(gameState.row, 'solid 2px red');
  }
}

function resetKeyboard() {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  const stateClasses = ['correct', 'present', 'absent'];

  for (let i = 0; i < letters.length; i++) {
    const key = getKeyboardKey(letters[i]);
    if (key) {
      // Remove only state classes, preserve tile and t1 classes
      stateClasses.forEach(className => {
        key.classList.remove(className);
      });
      key.style.cssText = '';
    }
  }

  // Also reset enter and backspace buttons
  const enterBtn = getKeyboardKey('enter');
  const backspaceBtn = getKeyboardKey('backspace');

  if (enterBtn) {
    stateClasses.forEach(className => {
      enterBtn.classList.remove(className);
    });
    enterBtn.style.cssText = '';
  }

  if (backspaceBtn) {
    stateClasses.forEach(className => {
      backspaceBtn.classList.remove(className);
    });
    backspaceBtn.style.cssText = '';
  }
}

function handleKeyInput(e) {
  if (gameState.gameOver) return;

  if ('KeyA' <= e.code && e.code <= 'KeyZ') {
    // Letter key pressed
    if (gameState.col < GAME_CONFIG.width) {
      const tile = getTile(gameState.row, gameState.col);
      if (tile.innerText === '') {
        tile.innerText = e.code[3];
        gameState.col++;
      }
    }
  } else if (e.code === 'Backspace') {
    // Backspace pressed
    if (0 < gameState.col && gameState.col <= GAME_CONFIG.width) {
      gameState.col--;
      getTile(gameState.row, gameState.col).innerText = '';
    }
  } else if (e.code === 'Enter') {
    // Enter pressed
    if (gameState.col === GAME_CONFIG.width) {
      processWord();
    } else {
      // Word not complete - shake the board
      shakeRow(gameState.row);
    }
  }
}

function evaluateGuess(guess) {
  const letterCount = {};

  // Count letter frequencies in the target word
  for (let j = 0; j < gameState.word.length; j++) {
    const letter = gameState.word[j];
    letterCount[letter] = (letterCount[letter] || 0) + 1;
  }

  // First pass: Mark correct positions
  for (let i = 0; i < GAME_CONFIG.width; i++) {
    const tile = getTile(gameState.row, i);
    const letter = getTileContent(tile);

    if (gameState.word[i] === letter) {
      tile.classList.add('correct');
      letterCount[letter]--;
      updateKeyboardStyle(letter, 'correct');
    }
  }

  // Second pass: Mark present and absent
  for (let i = 0; i < GAME_CONFIG.width; i++) {
    const tile = getTile(gameState.row, i);
    const letter = getTileContent(tile);

    if (!tile.classList.contains('correct')) {
      if (gameState.word.includes(letter) && letterCount[letter] > 0) {
        tile.classList.add('present');
        letterCount[letter]--;

        // Update keyboard if not already marked as correct
        if (!getKeyboardKey(letter).classList.contains('correct')) {
          updateKeyboardStyle(letter, 'present');
        }
      } else {
        tile.classList.add('absent');

        // Mark on keyboard if not already marked as correct or present
        const keyboardKey = getKeyboardKey(letter);
        if (!keyboardKey.classList.contains('correct') && !keyboardKey.classList.contains('present')) {
          updateKeyboardStyle(letter, 'absent');
        }
      }
    }
  }
}

function showRestartButton() {
  const btn = document.getElementById('restart-btn');
  btn.style.display = 'inline-block';
  btn.onclick = function() {
    gameState.reset();
  };
}

window.onload = async function() {
  await loadDictionary();
  initialize();
};
