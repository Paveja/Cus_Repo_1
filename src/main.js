import './style.css';
import { availableMoves, chooseComputerMove, createStats, getResult, updateStats } from './game.js';

const STORAGE_KEY = 'gridlock-stats-v1';
const app = document.querySelector('#app');
const savedStats = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
const state = {
  board: Array(9).fill(''), current: 'X', mode: 'computer', difficulty: 'medium',
  stats: createStats(savedStats), result: null, sound: true, muted: false,
};
let audioContext;

app.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <a class="brand" href="/" aria-label="Gridlock home"><span class="brand-mark">×</span><span>GRIDLOCK</span></a>
      <div class="top-actions"><span class="save-state"><i></i> Stats saved locally</span><button class="icon-btn" id="sound-btn" aria-label="Mute sounds" title="Mute sounds">◒</button></div>
    </header>
    <section class="hero"><p class="eyebrow">THE CLASSIC, REWIRED</p><h1>Think fast.<br><em>Play smart.</em></h1><p class="intro">A beautiful little battle of wits. Make your mark and own the grid.</p></section>
    <section class="game-layout">
      <aside class="side-panel left-panel">
        <div class="panel-label">GAME MODE</div>
        <div class="segmented" role="group" aria-label="Game mode">
          <button class="segment active" data-mode="computer">VS COMPUTER <span>AI</span></button><button class="segment" data-mode="local">VS PLAYER</button>
        </div>
        <div class="difficulty-wrap"><div class="panel-label">DIFFICULTY</div><div class="difficulty" role="group" aria-label="AI difficulty"><button data-difficulty="easy">EASY</button><button class="active" data-difficulty="medium">MEDIUM</button><button data-difficulty="hard">HARD</button></div></div>
        <div class="score-card"><div class="panel-label">SCOREBOARD</div><div class="score-row"><div><span class="score-symbol x-text">X</span><span id="x-name">YOU</span></div><strong id="x-score">0</strong></div><div class="score-row"><div><span class="score-symbol o-text">O</span><span id="o-name">CPU</span></div><strong id="o-score">0</strong></div><div class="score-row draws"><div><span class="score-symbol draw-text">—</span><span>DRAWS</span></div><strong id="draw-score">0</strong></div></div>
      </aside>
      <section class="board-wrap"><div class="turn-label" id="turn-label">YOUR TURN <span class="turn-dot x-dot"></span></div><div class="board" id="board" role="grid" aria-label="Tic Tac Toe board"></div><div class="board-caption"><span id="round-label">ROUND 1</span><span class="caption-line"></span><span>FIRST TO 5 WINS</span></div><button class="new-round" id="new-round">↻ <span>NEW ROUND</span></button></section>
      <aside class="side-panel right-panel"><div class="panel-label">MATCH STATS</div><div class="stat-grid"><div><strong id="rounds">0</strong><span>ROUNDS</span></div><div><strong id="best-streak">0</strong><span>BEST STREAK</span></div></div><div class="tip"><span class="tip-icon">✦</span><div><strong>QUICK TIP</strong><p>Control the center and your opponent's options disappear.</p></div></div><button class="reset-stats" id="reset-stats">Reset statistics</button></aside>
    </section>
    <footer><span>BUILT FOR THE LOVE OF THE GAME</span><span>v1.0.0 <b>•</b> LOCAL PLAY</span></footer>
  </main>
  <div class="result-modal" id="result-modal" aria-live="polite"><div class="result-card"><span class="result-kicker">ROUND COMPLETE</span><strong id="result-title">YOU WIN</strong><p id="result-subtitle">That was a clever move.</p><button id="modal-new-round">PLAY AGAIN <span>↗</span></button></div></div>
`;

const $ = (selector) => document.querySelector(selector);
const boardEl = $('#board');

function saveStats() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.stats)); }
function playSound(type) {
  if (!state.sound) return;
  audioContext ||= new AudioContext();
  const oscillator = audioContext.createOscillator(); const gain = audioContext.createGain();
  const frequencies = { move: 280, win: 520, draw: 180, click: 360 };
  oscillator.frequency.value = frequencies[type] || frequencies.click; oscillator.type = type === 'win' ? 'sine' : 'triangle';
  gain.gain.setValueAtTime(0.0001, audioContext.currentTime); gain.gain.exponentialRampToValueAtTime(type === 'win' ? 0.16 : 0.08, audioContext.currentTime + 0.01); gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + (type === 'win' ? 0.32 : 0.12));
  oscillator.connect(gain).connect(audioContext.destination); oscillator.start(); oscillator.stop(audioContext.currentTime + 0.35);
}
function render() {
  boardEl.innerHTML = state.board.map((cell, i) => `<button class="cell ${cell ? `filled ${cell.toLowerCase()}` : ''} ${state.result?.line.includes(i) ? 'winner' : ''}" data-cell="${i}" role="gridcell" aria-label="Cell ${i + 1}${cell ? `, ${cell}` : ', empty'}" ${cell || state.result ? 'disabled' : ''}>${cell ? `<span>${cell}</span>` : ''}</button>`).join('');
  $('#x-score').textContent = state.stats.xWins; $('#o-score').textContent = state.stats.oWins; $('#draw-score').textContent = state.stats.draws; $('#rounds').textContent = state.stats.rounds; $('#best-streak').textContent = state.stats.bestStreak;
  $('#round-label').textContent = `ROUND ${state.stats.rounds + 1}`;
  const isComputerTurn = state.mode === 'computer' && state.current === 'O' && !state.result;
  $('#turn-label').innerHTML = state.result ? 'ROUND OVER' : `${isComputerTurn ? 'CPU IS THINKING' : 'YOUR TURN'} <span class="turn-dot ${state.current.toLowerCase()}-dot"></span>`;
  $('#x-name').textContent = state.mode === 'local' ? 'PLAYER 1' : 'YOU'; $('#o-name').textContent = state.mode === 'local' ? 'PLAYER 2' : 'CPU';
  $('#sound-btn').textContent = state.sound ? '◒' : '◓'; $('#sound-btn').setAttribute('aria-label', state.sound ? 'Mute sounds' : 'Enable sounds');
}
function finishRound(result) {
  state.result = result; state.stats = updateStats(state.stats, result.winner); saveStats(); playSound(result.winner ? 'win' : 'draw'); render();
  $('#result-title').textContent = result.winner === 'X' ? (state.mode === 'local' ? 'PLAYER 1 WINS' : 'YOU WIN') : result.winner === 'O' ? (state.mode === 'local' ? 'PLAYER 2 WINS' : 'CPU WINS') : 'A DRAW';
  $('#result-subtitle').textContent = result.winner ? 'A brilliant finish. Ready for another?' : 'Perfectly balanced. Try to break the tie.';
  $('#result-modal').classList.add('visible');
}
function makeMove(index) {
  if (state.board[index] || state.result) return;
  state.board[index] = state.current; playSound('move'); const result = getResult(state.board);
  if (result.winner || result.draw) return finishRound(result);
  state.current = state.current === 'X' ? 'O' : 'X'; render();
  if (state.mode === 'computer' && state.current === 'O') setTimeout(() => makeMove(chooseComputerMove(state.board, state.difficulty)), 430);
}
function newRound() { state.board = Array(9).fill(''); state.current = 'X'; state.result = null; $('#result-modal').classList.remove('visible'); render(); }
boardEl.addEventListener('click', (event) => { const cell = event.target.closest('[data-cell]'); if (cell) makeMove(Number(cell.dataset.cell)); });
$('#new-round').addEventListener('click', () => { playSound('click'); newRound(); }); $('#modal-new-round').addEventListener('click', () => { playSound('click'); newRound(); });
$('#sound-btn').addEventListener('click', () => { state.sound = !state.sound; if (state.sound) playSound('click'); render(); });
$('#reset-stats').addEventListener('click', () => { if (confirm('Reset all saved statistics?')) { state.stats = createStats(); saveStats(); newRound(); } });
document.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => { state.mode = button.dataset.mode; document.querySelectorAll('[data-mode]').forEach((item) => item.classList.toggle('active', item === button)); document.querySelector('.difficulty-wrap').classList.toggle('disabled', state.mode === 'local'); newRound(); playSound('click'); }));
document.querySelectorAll('[data-difficulty]').forEach((button) => button.addEventListener('click', () => { state.difficulty = button.dataset.difficulty; document.querySelectorAll('[data-difficulty]').forEach((item) => item.classList.toggle('active', item === button)); playSound('click'); }));
render();
