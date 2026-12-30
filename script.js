// The story: edit the words here
const scenes = [
{ chapter: 'New game', clock: '7:59', waiting: 0, title: 'Day 1 at Sunrise Clinic', story: 'A fictional clinic, a brand-new assistant and one very busy Monday. You decide what happens next.', choices: [] },
{ chapter: 'Level 1', clock: '8:00', waiting: 4, ring: true, alert: true, bubble: '“I’ve had chest pain since this morning. Can I move my visit?”', title: 'Everything arrives at once', story: 'The phone rings, four messages land and one patient mentions chest pain. What comes first?', choices: ['Start with the oldest message', 'Alert clinical staff about the chest pain'], best: 1, reply: 'I alert clinical staff immediately, before any rescheduling.' },
{ chapter: 'Level 2', clock: '9:15', waiting: 3, ring: true, bubble: '“So sorry, I can’t make my 1:00 today!”', title: 'A sudden cancellation', story: 'There is now a gap in the afternoon. What do you do?', choices: ['Offer new times and update the calendar', 'Delete the booking and move on'], best: 0, reply: 'I offer new times, update the calendar and tell the team about the open slot.' },
{ chapter: 'Final level', clock: '11:30', waiting: 2, bubble: '“My lab results are in. What do they mean?”', title: 'The tricky question', story: 'The patient sounds worried and wants an answer now.', choices: ['Explain the results to calm them', 'Pass it to the doctor and say who will follow up'], best: 1, reply: 'I don’t interpret results. I route it to the doctor and tell the patient who will follow up.' },
{ chapter: 'Day complete', clock: '5:00', waiting: 0, title: 'Inbox cleared', story: '', choices: [] }
];

// What the window looks like in each scene: sun x, sun y, sky, sun color, ray strength
const days = [
  [0, 0, '#BFE3F2', '#F2B84B', 1],
  [15, -2, '#BFE3F2', '#F2B84B', 1],
  [85, 0, '#CDE8F0', '#F7A83B', 0.6],
  [98, 22, '#FBD7A0', '#F08C2E', 0.3],
  [98, 98, '#F4A27A', '#E8622C', 0],
];

const $ = (id) => document.getElementById(id);
const set = (id, name, value) => $(id).setAttribute(name, value);
let scene = 0;
let choice = null;
let picks = {};

// Draws everything that changes: the words, then the picture
function draw() {
  const now = scenes[scene];
  const answered = choice !== null;
  const score = Object.keys(picks).filter((k) => picks[k] === scenes[k].best).length;
  const right = answered && choice === now.best;
  const end = scene === scenes.length - 1;
  const busy = !answered;

  $('chapter').textContent = now.chapter;
  $('clock').textContent = now.clock;
  $('waiting').textContent = answered ? now.waiting - 1 : now.waiting;
  $('score').textContent = score;
  $('title').textContent = end ? 'Day complete: ' + score + ' of 3 stars ' + '★'.repeat(score) : now.title;
  $('story').textContent = end ? 'You matched ' + score + ' of my 3 calls. The inbox is clear. Want this kind of care at your front desk?' : now.story;
  $('bubble').hidden = !now.bubble;
  $('bubble').textContent = now.bubble || '';
  $('answer').hidden = !answered;
  $('answer').textContent = answered ? (right ? 'Nice call! ' : 'Here is what I would do: ') + now.reply : '';
  $('next').hidden = now.choices.length > 0 && !answered;
  $('next').textContent = scene === 0 ? '▶ Start game' : end ? 'Play again' : 'Continue';

  const [x, y, sky, sunColor, rays] = days[scene];
  $('g-sun').style.transform = `translate(${x}px, ${y}px)`;
  set('g-sun', 'fill', sunColor);
  set('g-rays', 'stroke', sunColor);
  set('g-rays', 'opacity', rays);
  set('g-sky', 'fill', sky);
  set('g-wall', 'fill', end ? '#FBE3C2' : now.alert && busy ? '#FBE4E1' : '#E4F1ED');
  set('g-mouth', 'd', end || right ? 'M482 220q18 18 36 0' : now.alert || answered ? 'M486 228q14-10 28 0' : 'M486 222h28');
  set('g-phone', 'class', now.ring && busy ? 'ringing' : '');
  set('g-ring', 'opacity', now.ring && busy ? 1 : 0);
  set('g-alert', 'opacity', now.alert && busy ? 1 : 0);
}

// Buttons are made once per scene, so keyboard users never lose their place
function makeChoices() {
  $('choices').replaceChildren(...scenes[scene].choices.map((label, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button button-mint';
    button.textContent = label;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      if (choice !== null) return;
      choice = i;
      picks[scene] = i;
      button.setAttribute('aria-pressed', 'true');
      draw();
      $('next').focus({ preventScroll: true });
    });
    return button;
  }));
}

$('next').addEventListener('click', () => {
  if (scene === scenes.length - 1) picks = {};
  scene = (scene + 1) % scenes.length;
  choice = null;
  makeChoices();
  draw();
  $('title').focus({ preventScroll: true });
});

// Work samples: swipe, or use the arrows
document.querySelectorAll('.sample').forEach((card) => {
  const slides = card.querySelector('.slides');
  const total = slides.children.length;
  const current = () => Math.round(slides.scrollLeft / slides.clientWidth);
  card.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => {
      const next = (current() + Number(button.dataset.step) + total) % total;
      slides.scrollTo({ left: next * slides.clientWidth });
    });
  });
  slides.addEventListener('scroll', () => {
    card.querySelector('.count').textContent = `${current() + 1} / ${total}`;
  });
});

// Phone menu
const menuButton = document.querySelector('.menu-button');
const menu = $('menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', open);
}
menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', (event) => { if (event.target.matches('a')) setMenu(false); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
document.documentElement.classList.add('js');
