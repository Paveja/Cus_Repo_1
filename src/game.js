export const EMPTY = '';
export const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function availableMoves(board) {
  return board.reduce((moves, cell, index) => cell === EMPTY ? moves.concat(index) : moves, []);
}

export function getResult(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line, draw: false };
    }
  }
  return { winner: null, line: [], draw: availableMoves(board).length === 0 };
}

export function chooseComputerMove(board, difficulty, computer = 'O', human = 'X') {
  const moves = availableMoves(board);
  if (!moves.length) return -1;
  if (difficulty === 'easy') return moves[Math.floor(Math.random() * moves.length)];
  const tactical = findTacticalMove(board, computer, human);
  if (difficulty === 'medium' && tactical !== -1) return tactical;
  if (difficulty === 'medium') {
    const strategic = [4, 0, 2, 6, 8, 1, 3, 5, 7].filter((move) => moves.includes(move));
    return strategic[Math.floor(Math.random() * Math.min(strategic.length, 3))];
  }
  return minimax(board.slice(), computer, human).index;
}

function findTacticalMove(board, player, opponent) {
  for (const move of availableMoves(board)) {
    const next = board.slice();
    next[move] = player;
    if (getResult(next).winner === player) return move;
  }
  for (const move of availableMoves(board)) {
    const next = board.slice();
    next[move] = opponent;
    if (getResult(next).winner === opponent) return move;
  }
  return -1;
}

function minimax(board, player, opponent) {
  const result = getResult(board);
  if (result.winner === player) return { score: 10 };
  if (result.winner === opponent) return { score: -10 };
  if (result.draw) return { score: 0 };
  const moves = availableMoves(board).map((index) => {
    board[index] = player;
    const score = minimax(board, opponent, player).score;
    board[index] = EMPTY;
    return { index, score };
  });
  const maximizing = player === 'O';
  return moves.reduce((best, move) => {
    if (!best || (maximizing ? move.score > best.score : move.score < best.score)) return move;
    return best;
  }, null);
}

export function createStats(saved = {}) {
  return {
    xWins: Number(saved.xWins) || 0,
    oWins: Number(saved.oWins) || 0,
    draws: Number(saved.draws) || 0,
    rounds: Number(saved.rounds) || 0,
    streak: Number(saved.streak) || 0,
    bestStreak: Number(saved.bestStreak) || 0,
  };
}

export function updateStats(stats, winner) {
  const next = { ...stats, rounds: stats.rounds + 1 };
  if (winner === 'X') { next.xWins += 1; next.streak += 1; }
  else if (winner === 'O') { next.oWins += 1; next.streak = 0; }
  else { next.draws += 1; next.streak = 0; }
  next.bestStreak = Math.max(next.bestStreak, next.streak);
  return next;
}
