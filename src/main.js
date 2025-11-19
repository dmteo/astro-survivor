import Game from './Game.js';

try {
  const game = new Game();
  game.start();
} catch (e) {
  console.error('Initialization Error:', e);
  alert('Failed to start game: ' + e.message);
}
