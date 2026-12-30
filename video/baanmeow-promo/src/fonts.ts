import '@fontsource/mali/600.css';
import '@fontsource/mali/700.css';
import '@fontsource/mitr/500.css';
import '@fontsource/mitr/600.css';
import '@fontsource/anuphan/600.css';
import '@fontsource/anuphan/700.css';
import '@fontsource/playfair-display/600-italic.css';
import {continueRender, delayRender} from 'remotion';

const handle = delayRender('fonts');
const sample = 'บ้านเหมียว ที่ผู้จัดการ Aa1';
Promise.all(
  ["600 40px Mali", "700 40px Mali", "500 40px Mitr", "600 40px Mitr", "600 40px Anuphan", "700 40px Anuphan", "italic 600 40px 'Playfair Display'"].map((f) => document.fonts.load(f, sample)),
).then(() => continueRender(handle));
