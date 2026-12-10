// The legal pages' stone: the kit's obsidian at the top of the page, drawn only while any of it is in view. The page
// imports nothing else: if the kit can't load, only the stone is missing.
import { obsidian } from '/kit/v0.18.2/src/obsidian.js';
const canvas = document.querySelector('canvas.field');
const stone = obsidian(canvas);
new IntersectionObserver(([e]) => stone.set({ paused: !e.isIntersecting })).observe(canvas);
