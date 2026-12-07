// Boot for The Night Ferry: build the state, start the engine, and honour ?shot= staging
// for screenshots. Everything else lives in the modules this wires together.

import { Game } from './engine.js';
import { newGame } from './state.js';
import { applyShot, SHOTS } from './shots.js';

const canvas = document.getElementById('game');
const state = newGame();
const game = new Game(canvas, state);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot && SHOTS.includes(shot)) applyShot(game, shot);

// A small handle for automated play-testing; harmless in normal play.
window.__nightFerry = { game, state };

game.start();
