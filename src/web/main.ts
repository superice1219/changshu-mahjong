import './style.css';
import { WebGameController } from './game-controller.js';

const container = document.getElementById('canvas-container');
if (!container) {
  throw new Error('Missing #canvas-container element');
}

new WebGameController(container);
