// ===== EDIT YOUR WORDS HERE =====
const TEXT = {
  letter: "Hello, Sai.\n\nI don't really know how to explain this, but I wanted to create something a little different.\n\nSomething you wouldn't expect.\n\nSo I made this little place, filled with little details, hidden things, and a rose waiting to bloom.\n\nMaybe not everything needs a reason to be beautiful.\n\nSometimes, it's enough that it exists.\n\nAnd sometimes, a little surprise is worth discovering.\n\nI hope this made you smile.",
  book: "Some stories are better found than told.",
  photo: "Not every moment is caught in a picture. The good ones stay anyway.",
  note: "You were curious enough to open this one too. I hoped you would be.",
  petal: "Even something small can be worth stopping for.",
  clock: "Time keeps moving. A beautiful moment is allowed to stay a little longer.",
  final: "Maybe the most beautiful things aren't always found in plain sight.",
  thanks: "Thank you for finding your way here, Sai. 🤎",
  chorusAt: 55, // seconds: where the song jumps to (adjust by ear)
  photoFile: "" // e.g. "assets/photo.jpg"
};

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let run = 0, timers = [], typing = 0, found = new Set();
const later = (f, ms) => timers.push(setTimeout(f, calm ? Math.min(ms, 200) : ms));
const show = (s, v = true) => $(s).classList.toggle('hide', !v);

function type(el, text, done) {
  const id = ++typing; let i = 0;
  el.textContent = '';
  el.onclick = () => i = text.length; // tap to skip
  (function step() {
    if (id !== typing) return;
    el.textContent = text.slice(0, ++i);
    if (i < text.length && !calm) setTimeout(step, 38);
    else { el.textContent = text; done && done(); }
  })();
}
function go(n) {
  $$('.scene').forEach((s, i) => s.classList.toggle('on', i === n));
  $$('#dots i').forEach((d, i) => d.classList.toggle('on', i === n));
}

// Rose: outer petals first, each with its own delay
function roseSVG() {
  let petals = '';
  [[9,112,'#3a1d10'],[7,90,'#573020'],[6,68,'#77472e'],[5,47,'#8f5d3d'],[4,28,'#a47750']].forEach(([n, L, col], r) => {
    for (let i = 0; i < n; i++) {
      let a = (i * 360 / n + r * 29) % 360; if (a > 180) a -= 360;
      const w = L * (r ? .7 : .55);
      petals += `<path class="p" style="--a:${a}deg;--h:${a * .4}deg;--c:${a * .09}deg;--d:${(r * .45 + i * .07).toFixed(2)}s" fill="${col}" stroke="#c6a36b66" d="M0 6C${-w} ${-L*.25} ${-w*.95} ${-L*1.05} ${-L*.1} ${-L*.94}Q0 ${-L*.86} ${L*.12} ${-L*.97}C${w} ${-L*.98} ${w} ${-L*.25} 0 6Z"/>`;
    }
  });
  const leaf = 'fill="#3d4126" stroke="#6b6a3f"';
  return `<svg viewBox="0 0 300 400" aria-hidden="true"><g class="sway"><path d="M150 390Q128 270 150 140" fill="none" stroke="#3b3a22" stroke-width="7"/><path d="M143 300Q70 300 50 240Q120 235 143 300Z" ${leaf}/><path d="M141 260Q205 265 248 205Q170 195 141 260Z" ${leaf}/><g transform="translate(150 135) scale(1 .9)" style="filter:drop-shadow(0 3px 5px #0008)">${petals}</g></g></svg>`;
}
$('#rose').innerHTML = roseSVG();
$('#lastRose').innerHTML = roseSVG();

$('#open').onclick = () => {
  startMusic();
  show('#open', false); $('#env').classList.add('open');
  later(() => type($('#intro'), "I kept a little secret for you.\nCome and find it.", () => later(() => {
    go(1); later(() => $('#rose').classList.add('half'), 900);
  }, 1600)), 1800);
};
$('#rose').onclick = () => {
  if ($('#rose').classList.contains('bloom')) return;
  $('#rose').classList.add('bloom');
  later(() => type($('#roseMsg'), "Even in a world full of ordinary things, some things are worth discovering.", () => show('#toDoor')), 2800);
};
$('#toDoor').onclick = () => go(2);

let knocked = false;
$('#door').onclick = () => {
  if (knocked) return; knocked = true;
  $('.frame').classList.add('shake');
  later(() => $('.frame').classList.add('opened'), 700);
  later(() => type($('#doorMsg'), "There's something waiting on the other side.", () => show('#enter')), 2600);
};
$('#enter').onclick = () => {
  show('#enter', false); $('#s2').classList.add('through');
  later(() => { go(3); count(); }, 1800);
};

// Room objects
function count() {
  $('#count').textContent = `${found.size} of 6 secrets found`;
}
$$('.obj').forEach(o => o.onclick = () => {
  const k = o.dataset.k;
  found.add(k); count();
  const extra = {
    book: '<div class="pages"><i></i><i></i><i></i></div>',
    photo: `<div class="big">${TEXT.photoFile ? `<img src="${TEXT.photoFile}" alt="Our photograph" onerror="this.remove()">` : ''}</div>`
  }[k] || '';
  $('#body').innerHTML = extra + '<p class="type"></p>';
  $('#modal').classList.add('on'); $('#close').focus();
  later(() => type($('.type'), TEXT[k]), k === 'book' ? 1500 : 800);
});
function closeModal() {
  typing++; $('#modal').classList.remove('on');
  if (found.size === 6) show('#last');
}
$('#close').onclick = closeModal;
addEventListener('keydown', e => e.key === 'Escape' && $('#modal').classList.contains('on') && closeModal());

$('#final').onclick = () => {
  go(4);
  later(() => $('#lastRose').classList.add('bloom'), 600);
  later(() => type($('#finalMsg'), TEXT.final, () => later(() => type($('#thanks'), TEXT.thanks, () => show('#restart')), 900)), 3000);
};
$('#restart').onclick = () => { // resets everything except the music
  timers.forEach(clearTimeout); timers = []; typing++; found.clear(); knocked = false;
  $('#env').classList.remove('open'); $$('#rose,#lastRose').forEach(e => e.classList.remove('half', 'bloom'));
  $('.frame').classList.remove('opened', 'shake'); $('#s2').classList.remove('through');
  ['#toDoor', '#enter', '#last', '#restart'].forEach(s => show(s, false));
  $('#roseMsg').textContent = 'Touch the rose.'; $('#doorMsg').textContent = 'Try the door.';
  $('#finalMsg').textContent = $('#thanks').textContent = '';
  go(0); intro();
};
function intro() {
  show('#open', false);
  later(() => type($('#intro'), "Some doors are meant to stay hidden…", () => later(() =>
    type($('#intro'), "But perhaps, Sai, this one was meant for you.", () => show('#open')), 1400)), 1200);
}

// Music: animation follows the real playback state
let playing = false, speed = 0, angle = 0, tries = 0, controller, wantPlay = false, looping = false;
// browsers only allow sound after a tap, so this runs from the first button
function startMusic() {
  wantPlay = true;
  if (controller && !playing) controller.play();
  setTimeout(() => { if (!playing) $('#player').classList.add('on'); }, 3000); // blocked: show the player
}
$('#mbtn').onclick = () => $('#player').classList.toggle('on');
window.onSpotifyIframeApiReady = API => {
  if ($('#spotify iframe')) return;
  API.createController($('#spotify'), { uri: 'spotify:track:4dtP86vkhzwNXCFpCtizce', height: 80, width: '100%' }, c => {
    controller = c;
    c.addListener('ready', () => { if (wantPlay) c.play(); });
    c.addListener('playback_update', e => {
      playing = !e.data.isPaused && !e.data.isBuffering;
      // jump to the chorus, retrying if Spotify ignores the first seek; short previews are left alone
      const d = e.data;
      if (playing && d.duration > 60000 && tries < 4) {
        if (d.position < (TEXT.chorusAt - 2) * 1000) { tries++; c.seek(TEXT.chorusAt); }
        else tries = 4;
      }
      document.body.classList.toggle('playing', playing);
      // loop: when the track (or preview) ends, start it again
      const ended = d.duration > 0 && d.position >= d.duration - 800;
      if (ended && !looping) { looping = true; tries = 0; setTimeout(() => c.restart(), 900); }
      if (!ended) looping = false;
    });
  });
};
setTimeout(() => { // plain embed if the API never loads
  if (!$('#player iframe')) $('#spotify').innerHTML = '<iframe title="Secret Door on Spotify" allow="encrypted-media" src="https://open.spotify.com/embed/track/4dtP86vkhzwNXCFpCtizce"></iframe>';
}, 7000);

// Dust, falling petals, cursor trail, parallax, vinyl
const cv = $('#fx'), c = cv.getContext('2d');
const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
resize(); addEventListener('resize', resize);
const dust = Array.from({ length: innerWidth < 700 ? 35 : 80 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, v: Math.random() * .0005 + .0001, petal: i < 4 }));
let trail = [];
addEventListener('pointermove', e => {
  if (calm) return;
  if (e.pointerType === 'mouse') trail.push({ x: e.clientX, y: e.clientY, a: 1 });
  trail = trail.slice(-25);
  $('#rose svg').style.transform = `translate(${(e.clientX / innerWidth - .5) * 18}px,${(e.clientY / innerHeight - .5) * 10}px)`;
});
function frame(t) {
  speed += ((playing ? 1.8 : 0) - speed) * .02;
  $('#vinyl').style.transform = `rotate(${angle = (angle + speed) % 360}deg)`;
  c.clearRect(0, 0, cv.width, cv.height);
  for (const p of dust) {
    p.y += p.petal ? p.v * 2 : -p.v; p.y = (p.y + 1) % 1;
    const x = p.x * cv.width + Math.sin(t / 1800 + p.r * 9) * 18, y = p.y * cv.height;
    c.globalAlpha = p.petal ? .6 : .25 + .25 * Math.sin(t / 700 + p.x * 20);
    c.fillStyle = p.petal ? '#8f5d3d' : '#e5c586';
    c.beginPath(); c.ellipse(x, y, p.petal ? 7 : p.r, p.petal ? 4 : p.r, t / 900 + p.r, 0, 7); c.fill();
  }
  c.fillStyle = '#e5c586';
  for (const s of trail) { c.globalAlpha = Math.max(s.a -= .04, 0); c.fillRect(s.x, s.y + 10, 3, 3); }
  trail = trail.filter(s => s.a > 0);
  requestAnimationFrame(frame);
}
if (!calm) requestAnimationFrame(frame);

setTimeout(() => { $('#loader').style.opacity = 0; go(0); intro(); }, 900);