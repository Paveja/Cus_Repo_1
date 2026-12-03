import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseComputerMove, createStats, getResult, updateStats } from '../src/game.js';

test('detects wins and winning line', () => {
  const result = getResult(['X', 'X', 'X', '', 'O', '', 'O', '', '']);
  assert.equal(result.winner, 'X');
  assert.deepEqual(result.line, [0, 1, 2]);
});

test('detects draws', () => {
  assert.deepEqual(getResult(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X']), { winner: null, line: [], draw: true });
});

test('hard AI takes an immediate winning move and never overwrites', () => {
  assert.equal(chooseComputerMove(['O', 'O', '', 'X', 'X', '', '', '', ''], 'hard'), 2);
  const board = ['X', '', '', '', '', '', '', '', ''];
  const move = chooseComputerMove(board, 'hard');
  assert.equal(board[move], '');
});

test('medium AI blocks the opponent', () => {
  assert.equal(chooseComputerMove(['X', 'X', '', '', 'O', '', '', '', ''], 'medium'), 2);
});

test('stats persist through normalized updates', () => {
  const stats = updateStats(createStats(), 'X');
  assert.deepEqual(stats, { xWins: 1, oWins: 0, draws: 0, rounds: 1, streak: 1, bestStreak: 1 });
  assert.equal(createStats({ xWins: '4', bestStreak: '2' }).xWins, 4);
});
