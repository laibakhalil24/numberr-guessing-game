let min = 1, max = 100, timeLimit = 60;
let randomNumber, score, attempts, gameOver, timer, timeLeft;
let highScore = localStorage.getItem('highScore') || 0;
let leaderboard = JSON.parse(localStorage.getItem('leaderboard')) || [];

const elements = {
  guessInput: document.getElementById('guessInput'),
  guessBtn: document.getElementById('guessBtn'),
  message: document.getElementById('message'),
  scoreEl: document.getElementById('score'),
  attemptsEl: document.getElementById('attempts'),
  highScoreEl: document.getElementById('highScore'),
  restartBtn: document.getElementById('restartBtn'),
  rangeText: document.getElementById('rangeText'),
  timeEl: document.getElementById('time'),
  leaderboardList: document.getElementById('leaderboardList'),
  themeToggle: document.getElementById('themeToggle')
};
const sounds = {
  win: document.getElementById('winSound'),
  lose: document.getElementById('loseSound'),
  tick: document.getElementById('tickSound')
};

init();

document.querySelectorAll('.diff-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelector('.diff-btn.active').classList.remove('active');
    btn.classList.add('active');
    min = Number(btn.dataset.min); max = Number(btn.dataset.max); timeLimit = Number(btn.dataset.time);
    elements.rangeText.innerHTML = `Guess a number between <span>${min} - ${max}</span>`;
    elements.guessInput.max = max;
    restartGame();
  });
});

elements.guessBtn.addEventListener('click', checkGuess);
elements.guessInput.addEventListener('keypress', e => { if(e.key === 'Enter') checkGuess(); });
elements.restartBtn.addEventListener('click', restartGame);
elements.themeToggle.addEventListener('click', toggleTheme);

function init() {
  elements.highScoreEl.textContent = highScore;
  loadLeaderboard();
  if(localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light');
    elements.themeToggle.textContent = '☀️';
  }
  restartGame();
}

function restartGame() {
  randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
  score = 100; attempts = 0; gameOver = false; timeLeft = timeLimit;
  elements.scoreEl.textContent = score;
  elements.attemptsEl.textContent = attempts;
  elements.timeEl.textContent = timeLeft;
  showMessage("💡 Start guessing...", "");
  elements.guessInput.value = "";
  clearInterval(timer);
  startTimer();
}

function startTimer() {
  timer = setInterval(() => {
    timeLeft--;
    elements.timeEl.textContent = timeLeft;
    if(timeLeft <= 10) sounds.tick.play();
    if(timeLeft <= 0) {
      clearInterval(timer);
      if(!gameOver) {
        showMessage(`⏰ Time's Up! Number was ${randomNumber}`, "");
        sounds.lose.play();
        gameOver = true;
      }
    }
  }, 1000);
}

function checkGuess() {
  if(gameOver) return;
  const guess = Number(elements.guessInput.value);
  if(!guess || guess < min || guess > max) {
    showMessage(`⚠️ Please enter ${min}-${max}`, ""); return;
  }

  attempts++; elements.attemptsEl.textContent = attempts;
  score = Math.max(0, score - Math.floor(100/max * 10));
  elements.scoreEl.textContent = score;

  if(guess === randomNumber) { // WIN
    clearInterval(timer);
    showMessage(`🎉 Correct! It was ${randomNumber}`, "correct");
    sounds.win.play(); gameOver = true;
    if(score > highScore) {
      highScore = score; localStorage.setItem('highScore', highScore);
      elements.highScoreEl.textContent = highScore;
    }
    addToLeaderboard(score);
    launchConfetti();
  }
  else if(guess > randomNumber) showMessage("📈 Too High! Go lower", "too-high");
  else showMessage("📉 Too Low! Go higher", "too-low");

  if(score <= 0 &&!gameOver) {
    clearInterval(timer);
    showMessage(`💀 Game Over! Number was ${randomNumber}`, "");
    sounds.lose.play(); gameOver = true;
  }
  elements.guessInput.value = "";
}

function addToLeaderboard(newScore) {
  const name = prompt("🎉 New High Score! Enter your name:") || "Player";
  leaderboard.push({name, score: newScore, date: new Date().toLocaleDateString()});
  leaderboard.sort((a,b) => b.score - a.score);
  leaderboard = leaderboard.slice(0,5); // Top 5
  localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
  loadLeaderboard();
}

function loadLeaderboard() {
  elements.leaderboardList.innerHTML = "";
  leaderboard.forEach((entry, i) => {
    elements.leaderboardList.innerHTML += `<li><span>${i+1}. ${entry.name}</span><span>${entry.score}</span></li>`;
  });
}

function toggleTheme() {
  document.body.classList.toggle('light');
  const isLight = document.body.classList.contains('light');
  elements.themeToggle.textContent = isLight? '☀️' : '🌙';
  localStorage.setItem('theme', isLight? 'light' : 'dark');
}

function showMessage(msg, className) {
  elements.message.textContent = msg;
  elements.message.className = `message ${className}`;
}

// Confetti code same as before
const canvas = document.getElementById('confetti'); const ctx = canvas.getContext('2d'); let confettiPieces = [];
function launchConfetti() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; confettiPieces = Array.from({length: 200}, () => ({x: Math.random() * canvas.width, y: Math.random() * canvas.height - canvas.height, r: Math.random() * 6 + 4, color: `hsl(${Math.random()*360}, 100%, 60%)`, speed: Math.random() * 3 + 2})); animateConfetti(); }
function animateConfetti() { ctx.clearRect(0,0,canvas.width,canvas.height); confettiPieces.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fillStyle = p.color; ctx.fill(); p.y += p.speed; p.x += Math.sin(p.y * 0.05) * 2; }); if(confettiPieces[0].y < canvas.height) requestAnimationFrame(animateConfetti); }