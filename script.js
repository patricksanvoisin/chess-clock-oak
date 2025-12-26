let time1, time2;
let timerInterval;
let activePlayer = null; 
let isPaused = false;
let increment = 0;
let initialMinutes = 10;

// Audio Context pour le clic mécanique
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playClickSound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'triangle'; 
    oscillator.frequency.setValueAtTime(1200, audioCtx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.05);

    gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.05);
}

// Sélections DOM
const configPanel = document.getElementById('configPanel');
const gamePanel = document.getElementById('gamePanel');
const time1Display = document.getElementById('time1');
const time2Display = document.getElementById('time2');

// Lancer la partie
document.getElementById('startBtn').addEventListener('click', () => {
    initialMinutes = parseInt(document.getElementById('minutesInput').value) || 10;
    increment = parseInt(document.getElementById('incrementInput').value) || 0;
    initGame();
    configPanel.classList.add('hidden');
    gamePanel.classList.remove('hidden');
});

function initGame() {
    clearInterval(timerInterval);
    time1 = initialMinutes * 60;
    time2 = initialMinutes * 60;
    activePlayer = null;
    isPaused = false;
    document.getElementById('pauseBtn').textContent = "PAUSE";
    updateDisplay();
    resetVisuals();
}

function resetVisuals() {
    document.getElementById('player1').classList.remove('active');
    document.getElementById('player2').classList.remove('active');
}

function updateDisplay() {
    time1Display.textContent = formatTime(time1);
    time2Display.textContent = formatTime(time2);
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Interaction avec les horloges
document.getElementById('player1').addEventListener('click', () => {
    if (activePlayer === null || activePlayer === 1) switchPlayer(2);
});

document.getElementById('player2').addEventListener('click', () => {
    if (activePlayer === null || activePlayer === 2) switchPlayer(1);
});

function switchPlayer(next) {
    if (isPaused) return;

    playClickSound();

    // Ajouter l'incrément au joueur qui vient de finir son tour
    if (activePlayer === 1) time1 += increment;
    if (activePlayer === 2) time2 += increment;

    activePlayer = next;
    updateDisplay();
    
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (!isPaused) {
            if (activePlayer === 1) {
                time1--;
                if (time1 <= 0) endGame("Le Noir gagne au temps !");
            } else {
                time2--;
                if (time2 <= 0) endGame("Le Blanc gagne au temps !");
            }
            updateDisplay();
        }
    }, 1000);

    document.getElementById('player1').classList.toggle('active', activePlayer === 1);
    document.getElementById('player2').classList.toggle('active', activePlayer === 2);
}

function endGame(msg) {
    clearInterval(timerInterval);
    alert(msg);
    initGame();
}

// Contrôles
document.getElementById('pauseBtn').addEventListener('click', () => {
    if (activePlayer === null) return;
    isPaused = !isPaused;
    document.getElementById('pauseBtn').textContent = isPaused ? "REPRENDRE" : "PAUSE";
});

document.getElementById('restartBtn').addEventListener('click', () => {
    if(confirm("Refaire une partie avec la même cadence ?")) {
        initGame();
    }
});

document.getElementById('configBtn').addEventListener('click', () => {
    clearInterval(timerInterval);
    gamePanel.classList.add('hidden');
    configPanel.classList.remove('hidden');
});