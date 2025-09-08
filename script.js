// Global state management (simplified pattern for Virtual DOM demo)
const state = {
  counter: 0,
  items: [],
  isVisible: true,
  currentColor: 'blue',
  gameScore: 0,
  gameLives: 3,
  quizScore: 0,
  quizStreak: 0,
  currentQuestion: 0,
};

const listeners = new Set();

function setState(updates) {
  Object.assign(state, updates);
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Navigation
function showSection(sectionId) {
  document.querySelectorAll('.section').forEach((section) => {
    section.classList.remove('active');
  });
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.remove('active');
  });

  document.getElementById(sectionId).classList.add('active');
  event.target.classList.add('active');
}

// Virtual DOM logging
function logVirtualDOMActivity(action, details) {
  const log = document.getElementById('vdomLog');
  const timestamp = new Date().toLocaleTimeString();
  const newEntry = `
[${timestamp}] 🔄 ${action}
${details}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;
  log.innerHTML = newEntry + log.innerHTML;
  log.scrollTop = 0;
}

// Demo functions
function updateCounter() {
  setState({ counter: state.counter + 1 });
  document.getElementById('counter').textContent = state.counter;

  logVirtualDOMActivity(
    'Counter Update',
    `Old VDOM: <span>{state.counter}: ${
      state.counter - 1
    }</span>\nNew VDOM: <span class="highlight">{state.counter}: ${
      state.counter
    }</span>\nDiff: Text node changed\nDOM Update: Only counter text updated`
  );
}

function addListItem() {
  const newItem = `Item ${state.items.length + 1}`;
  setState({ items: [...state.items, newItem] });
  document.getElementById('itemCount').textContent = state.items.length;

  logVirtualDOMActivity(
    'List Item Added',
    `Old VDOM: <ul> ${
      state.items.length - 1
    } children </ul>\nNew VDOM: <ul class="highlight"> ${
      state.items.length
    } children </ul>\nDiff: New <li> node added\nDOM Update: Single appendChild() call`
  );
}

function toggleVisibility() {
  setState({ isVisible: !state.isVisible });

  logVirtualDOMActivity(
    'Visibility Toggle',
    `Old VDOM: <div style="display: ${
      state.isVisible ? 'none' : 'block'
    }"></div>\nNew VDOM: <div class="highlight" style="display: ${
      state.isVisible ? 'block' : 'none'
    }"></div>\nDiff: Style attribute changed\nDOM Update: Only style.display modified`
  );
}

function changeColor() {
  const colors = ['blue', 'red', 'green', 'purple', 'orange'];
  const currentIndex = colors.indexOf(state.currentColor);
  const newColor = colors[(currentIndex + 1) % colors.length];
  setState({ currentColor: newColor });

  document.getElementById('colorBox').style.background = newColor;

  logVirtualDOMActivity(
    'Color Change',
    `Old VDOM: <div style="background: ${colors[currentIndex]}"></div>\nNew VDOM: <div class="highlight" style="background: ${newColor}"></div>\nDiff: Style.background changed\nDOM Update: Only background-color CSS updated`
  );
}

// Performance simulation
function simulateReactUpdate() {
  const startTime = performance.now();

  // Simulate Virtual DOM diffing
  setTimeout(() => {
    const endTime = performance.now();
    const timeTaken = Math.round(
      endTime - startTime + Math.random() * 5 + 2
    ); // Simulate 2-7ms
    document.getElementById('reactTimer').textContent = `${timeTaken}ms`;
    document.getElementById('reactResult').innerHTML = `
                    ✅ Virtual DOM Process:<br>
                    • Created new VDOM tree: 1ms<br>
                    • Diffed with old tree: 1ms<br>
                    • Found 47 changes out of 1000 items<br>
                    • Updated only 47 DOM nodes: ${timeTaken - 2}ms<br>
                    <strong>Total: ${timeTaken}ms</strong>
                `;
  }, 100);
}

function simulateDirectUpdate() {
  const startTime = performance.now();

  // Simulate direct DOM manipulation
  setTimeout(() => {
    const endTime = performance.now();
    const timeTaken = Math.round(
      endTime - startTime + Math.random() * 50 + 80
    ); // Simulate 80-130ms
    document.getElementById('directTimer').textContent = `${timeTaken}ms`;
    document.getElementById('directResult').innerHTML = `
                    ⚠️ Direct DOM Process:<br>
                    • Accessed 1000 DOM nodes: 20ms<br>
                    • Updated all 1000 nodes: ${timeTaken - 50}ms<br>
                    • Browser reflow/repaint: 30ms<br>
                    <strong>Total: ${timeTaken}ms</strong><br>
                    ${Math.round(timeTaken / 7)}x slower than Virtual DOM!
                `;
  }, 200);
}

// Game logic
let gameData = {
  oldState: [],
  newState: [],
  correctChanges: [],
  gameActive: false,
  round: 1,
};

function initializeGame() {
  // Initialize empty grids
  createStateGrids();
  updateGameDisplay();
}

function createStateGrids() {
  const oldGrid = document.getElementById('oldStateGrid');
  const newGrid = document.getElementById('newStateGrid');

  oldGrid.innerHTML = '';
  newGrid.innerHTML = '';

  for (let i = 0; i < 9; i++) {
    // Old state cell
    const oldCell = document.createElement('div');
    oldCell.className = 'state-cell';
    oldCell.id = `old-cell-${i}`;
    oldGrid.appendChild(oldCell);

    // New state cell (interactive)
    const newCell = document.createElement('div');
    newCell.className = 'state-cell';
    newCell.id = `new-cell-${i}`;
    newCell.onclick = () => checkGameAnswer(i);
    newGrid.appendChild(newCell);
  }
}

function startNewGame() {
  setState({
    gameScore: state.gameScore,
    gameLives: 3,
  });

  gameData.round++;

  // Generate old state
  gameData.oldState = Array.from({ length: 9 }, () =>
    Math.floor(Math.random() * 10)
  );

  // Generate new state with 2-3 changes
  gameData.newState = [...gameData.oldState];
  gameData.correctChanges = [];

  const numChanges = Math.floor(Math.random() * 2) + 2; // 2-3 changes
  for (let i = 0; i < numChanges; i++) {
    let changeIndex;
    do {
      changeIndex = Math.floor(Math.random() * 9);
    } while (gameData.correctChanges.includes(changeIndex));

    gameData.correctChanges.push(changeIndex);

    // Ensure the new value is different from the old value
    let newValue;
    do {
      newValue = Math.floor(Math.random() * 10);
    } while (newValue === gameData.oldState[changeIndex]);

    gameData.newState[changeIndex] = newValue;
  }

  // Verify all changes are actually different (extra safety check)
  gameData.correctChanges = gameData.correctChanges.filter(
    (index) => gameData.oldState[index] !== gameData.newState[index]
  );

  // Display states
  displayGameStates();
  gameData.gameActive = true;

  // Update UI
  document.getElementById('solutionBtn').disabled = false;
  document.getElementById('gameStatus').innerHTML = `
          🎯 <strong>Find the ${gameData.correctChanges.length} changed cells!</strong><br>
          💡 Tip: Compare the grids carefully and click ONLY the cells that changed values.
        `;

  updateGameDisplay();
}

function displayGameStates() {
  // Display old state
  for (let i = 0; i < 9; i++) {
    const oldCell = document.getElementById(`old-cell-${i}`);
    oldCell.textContent = gameData.oldState[i];
    oldCell.className = 'state-cell';
  }

  // Display new state (interactive)
  for (let i = 0; i < 9; i++) {
    const newCell = document.getElementById(`new-cell-${i}`);
    newCell.textContent = gameData.newState[i];
    newCell.className = 'state-cell';
    newCell.onclick = () => checkGameAnswer(i);
  }
}

function checkGameAnswer(index) {
  if (!gameData.gameActive) return;

  const newCell = document.getElementById(`new-cell-${index}`);
  const oldCell = document.getElementById(`old-cell-${index}`);

  if (gameData.correctChanges.includes(index)) {
    // Correct answer
    newCell.classList.add('changed-highlight');
    oldCell.classList.add('changed-highlight');
    newCell.onclick = null;
    setState({ gameScore: state.gameScore + 10 });

    // Update status
    const remaining = gameData.correctChanges.filter(
      (i) =>
        !document
          .getElementById(`new-cell-${i}`)
          .classList.contains('changed-highlight')
    ).length;

    if (remaining === 0) {
      // All found!
      gameData.gameActive = false;
      document.getElementById('gameStatus').innerHTML = `
              🎉 <strong>Perfect! All changes found!</strong><br>
              ⚡ Virtual DOM would update only these ${gameData.correctChanges.length} nodes!
            `;

      setTimeout(() => {
        if (confirm('🚀 Great job! Ready for the next round?')) {
          startNewGame();
        }
      }, 2000);
    } else {
      document.getElementById('gameStatus').innerHTML = `
              ✅ <strong>Correct!</strong> ${remaining} more changes to find!<br>
              🔍 Keep comparing the before and after grids.
            `;
    }
  } else {
    // Wrong answer
    newCell.classList.add('wrong-highlight');
    setTimeout(() => {
      newCell.classList.remove('wrong-highlight');
    }, 1000);

    setState({ gameLives: state.gameLives - 1 });

    if (state.gameLives <= 0) {
      gameData.gameActive = false;
      document.getElementById('gameStatus').innerHTML = `
              💀 <strong>Game Over!</strong><br>
              🎯 The changed cells were: ${gameData.correctChanges
                .map((i) => `Cell ${i + 1}`)
                .join(', ')}
            `;
      setState({ gameLives: 3 });
      gameData.round = 1;
    } else {
      document.getElementById('gameStatus').innerHTML = `
              ❌ <strong>Wrong!</strong> That cell didn't change.<br>
              💡 Tip: Look for cells with different values between before and after.
            `;
    }
  }

  updateGameDisplay();
}

function showSolution() {
  if (!gameData.gameActive) return;

  gameData.correctChanges.forEach((index) => {
    const newCell = document.getElementById(`new-cell-${index}`);
    const oldCell = document.getElementById(`old-cell-${index}`);
    newCell.classList.add('changed-highlight');
    oldCell.classList.add('changed-highlight');
  });

  gameData.gameActive = false;
  document.getElementById('gameStatus').innerHTML = `
          💡 <strong>Solution revealed!</strong><br>
          🎯 These ${gameData.correctChanges.length} cells changed and would need DOM updates.
        `;
}

function showGameTutorial() {
  alert(`🎓 VIRTUAL DOM DIFF DETECTIVE TUTORIAL

🎯 YOUR MISSION:
You are a Virtual DOM diffing algorithm! Your job is to find which DOM nodes actually changed.

📊 HOW IT WORKS:
1. Look at the "Previous State" grid (left side)
2. Compare it with the "Current State" grid (right side)  
3. Click ONLY the cells in the Current State that have different values

⚡ VIRTUAL DOM LOGIC:
- Only changed nodes need real DOM updates
- Unchanged nodes can be left alone (efficiency!)
- This is how React's Virtual DOM optimizes performance

🎮 GAME MECHANICS:
- +10 points for each correct cell found
- -1 life for clicking unchanged cells
- Find ALL changed cells to advance to next round

💡 EXAMPLE:
Previous: [1,2,3]  →  Current: [1,5,3]
Answer: Click only the middle cell (2→5 changed)

🚀 REAL WORLD:
This is exactly how React's diffing algorithm works - it compares old and new Virtual DOM trees to find minimal changes!

Good luck, Detective! 🕵️‍♂️`);
}

function updateGameDisplay() {
  document.getElementById('gameScore').textContent = state.gameScore;
  document.getElementById('gameLives').textContent = state.gameLives;
  document.getElementById('gameRound').textContent = gameData.round;
}

function checkPerformanceAnswer(element, isCorrect) {
  const options = document.querySelectorAll('#performanceChallenge .option');
  options.forEach((opt) => {
    opt.onclick = null;
    if (opt === element) {
      opt.classList.add(isCorrect ? 'correct' : 'incorrect');
    }
  });

  if (isCorrect) {
    setState({ gameScore: state.gameScore + 25 });
    updateGameDisplay();
    element.innerHTML +=
      ' ✅ Correct! Virtual DOM uses diffing to update only changed elements!';
  } else {
    element.innerHTML += ' ❌ Not optimal - Virtual DOM is smarter than this!';
  }
}

// Quiz logic
const quizQuestions = [
  {
    question: 'What is the Virtual DOM?',
    options: [
      'A real DOM element',
      'A JavaScript representation of the real DOM',
      'A CSS framework',
      'A database',
    ],
    correct: 1,
    explanation:
      'The Virtual DOM is a JavaScript object that represents the real DOM structure in memory.',
  },
  {
    question: 'What is the main benefit of the Virtual DOM?',
    options: [
      'It makes websites look better',
      'It reduces server load',
      'It enables efficient updates by comparing changes',
      'It stores user data',
    ],
    correct: 2,
    explanation:
      'Virtual DOM enables efficient updates by diffing changes and applying only minimal updates to the real DOM.',
  },
  {
    question:
      'What is the process called when Virtual DOM compares old and new trees?',
    options: ['Rendering', 'Diffing', 'Mounting', 'Compiling'],
    correct: 1,
    explanation:
      'Diffing is the process of comparing the old Virtual DOM tree with the new one to find changes.',
  },
  {
    question: 'What happens during Virtual DOM reconciliation?',
    options: [
      'The entire DOM is rebuilt',
      'Only changed elements are updated in the real DOM',
      'All components re-render',
      'The page refreshes',
    ],
    correct: 1,
    explanation:
      'Reconciliation is the process where React applies only the necessary changes to the real DOM based on Virtual DOM differences.',
  },
  {
    question: 'Why is Virtual DOM faster than direct DOM manipulation?',
    options: [
      'It uses less memory',
      'It runs on the server',
      'It batches updates and minimizes DOM operations',
      'It caches all elements',
    ],
    correct: 2,
    explanation:
      'Virtual DOM batches multiple updates together and only applies minimal changes to the real DOM, avoiding expensive layout recalculations.',
  },
];

let currentQuizQuestion = 0;

function initializeQuiz() {
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const container = document.getElementById('quizQuestions');

  if (currentQuizQuestion >= quizQuestions.length) {
    container.innerHTML = `
                    <div class="question">
                        <h3>🎉 Quiz Complete!</h3>
                        <p>Final Score: ${state.quizScore}/${quizQuestions.length}</p>
                        <p>Performance: ${Math.round(
                          (state.quizScore / quizQuestions.length) * 100
                        )}%</p>
                    </div>
                `;
    return;
  }

  const q = quizQuestions[currentQuizQuestion];
  container.innerHTML = `
                <div class="question">
                    <h4>Question ${currentQuizQuestion + 1}/${
    quizQuestions.length
  }</h4>
                    <p><strong>${q.question}</strong></p>
                    ${q.options
                      .map(
                        (option, index) =>
                          `<div class="option" onclick="answerQuiz(${index})">${String.fromCharCode(
                            65 + index
                          )}) ${option}</div>`
                      )
                      .join('')}
                </div>
            `;
}

function answerQuiz(selectedIndex) {
  const q = quizQuestions[currentQuizQuestion];
  const options = document.querySelectorAll('#quizQuestions .option');

  options.forEach((opt, index) => {
    opt.onclick = null;
    if (index === q.correct) {
      opt.classList.add('correct');
    } else if (index === selectedIndex && index !== q.correct) {
      opt.classList.add('incorrect');
    }
  });

  if (selectedIndex === q.correct) {
    setState({
      quizScore: state.quizScore + 1,
      quizStreak: state.quizStreak + 1,
    });
    options[selectedIndex].innerHTML += ' ✅';
  } else {
    setState({ quizStreak: 0 });
    options[selectedIndex].innerHTML += ' ❌';
  }

  // Show explanation
  const questionDiv = document.querySelector('.question');
  questionDiv.innerHTML += `
                <div style="margin-top: 15px; padding: 10px; background: #f0f8ff; border-radius: 5px; border-left: 4px solid #667eea;">
                    <strong>💡 Explanation:</strong> ${q.explanation}
                </div>
            `;

  updateQuizDisplay();

  setTimeout(() => {
    currentQuizQuestion++;
    renderQuizQuestion();
  }, 3000);
}

function resetQuiz() {
  currentQuizQuestion = 0;
  setState({ quizScore: 0, quizStreak: 0 });
  updateQuizDisplay();
  renderQuizQuestion();
}

function updateQuizDisplay() {
  document.getElementById('quizScore').textContent = state.quizScore;
  document.getElementById('quizStreak').textContent = state.quizStreak;
}

function showQuizExplanations() {
  let explanationsHTML = '<div class="concept-box"><h3>📚 Quiz Explanations</h3>';
  quizQuestions.forEach((q, index) => {
    explanationsHTML += `
                    <p><strong>Q${index + 1}:</strong> ${q.question}</p>
                    <p><strong>Answer:</strong> ${q.options[q.correct]}</p>
                    <p><strong>Why:</strong> ${q.explanation}</p>
                    <hr style="margin: 10px 0;">
                `;
  });
  explanationsHTML += '</div>';

  document.getElementById('quizQuestions').innerHTML = explanationsHTML;
}

// Initialize everything when page loads
document.addEventListener('DOMContentLoaded', function () {
  initializeGame();
  initializeQuiz();
  updateGameDisplay();
  updateQuizDisplay();

  // Subscribe to state changes
  subscribe(() => {
    updateGameDisplay();
    updateQuizDisplay();
  });
});
