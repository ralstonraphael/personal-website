const get = (id: string) => document.getElementById(id)!;
const root = document.documentElement;
const theme = get('theme');
const labelTheme = () =>
  theme.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to day' : 'Switch to night');
labelTheme();
const flip = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('rr:theme', root.dataset.theme);
  } catch {}
  labelTheme();
};
const time = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Los_Angeles',
});
const clock = () => (get('clock').textContent = time.format(new Date()));
clock();
setInterval(clock, 15000);
const menu = get('menu');
const toggle = (open: boolean) => {
  menu.setAttribute('aria-expanded', String(open));
  get('nav').classList.toggle('open', open);
  if (open) get('nav').querySelector('a')?.focus();
};
menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('focusin', (e) => {
  if (!(e.target as HTMLElement).closest('header')) toggle(false);
});
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target as Node)) toggle(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggle(false);
    menu.focus();
  }
});
get('copy').onclick = async () => {
  const status = document.querySelector('.email span')!;
  try {
    await navigator.clipboard.writeText(document.querySelector('.email a')!.textContent!);
    status.textContent = 'Email copied';
  } catch {
    status.textContent = 'Select the address to copy it.';
  }
  setTimeout(() => (status.textContent = ''), 2400);
};
get('print').onclick = () => window.print();
let closed: HTMLDetailsElement[] = [];
window.addEventListener('beforeprint', () => {
  closed = [...document.querySelectorAll<HTMLDetailsElement>('.role:not([open])')];
  closed.forEach((el) => (el.open = true));
});
window.addEventListener('afterprint', () => closed.forEach((el) => (el.open = false)));

// Two out-of-phase, filtered noise beds create a quiet surf loop entirely on device.
const sound = document.querySelector<HTMLButtonElement>('.sound')!;
let sea: AudioContext;
function waves() {
  const ctx = new AudioContext();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let prev = 0;
  for (let i = 0; i < data.length; i++) {
    prev = 0.98 * prev + 0.02 * (Math.random() * 2 - 1);
    data[i] = prev;
  }
  for (const [speed, freq] of [
    [0.105, 950],
    [0.15, 420],
  ]) {
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    filter.frequency.value = freq;
    const tide = ctx.createOscillator(),
      depth = ctx.createGain();
    tide.frequency.value = speed;
    depth.gain.value = 0.19;
    gain.gain.value = 0.24;
    tide.connect(depth).connect(gain.gain);
    source.connect(filter).connect(gain).connect(ctx.destination);
    tide.start();
    source.start(0, speed * 20);
  }
  return ctx;
}
sound.onclick = async () => {
  const on = sound.getAttribute('aria-pressed') !== 'true';
  try {
    sea ??= waves();
    if (on) await sea.resume();
    else await sea.suspend();
    sound.setAttribute('aria-pressed', String(on));
    sound.setAttribute('aria-label', on ? 'Sound on · ocean ambience' : 'Sound off · ocean ambience');
    sound.querySelector('.soundlabel')!.textContent = on ? 'Sound on' : 'Sound off';
  } catch {
    sound.hidden = true;
  }
};

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const enabled = () => !reduce.matches && root.dataset.motion !== 'off';
const motion = get('motion');
function labelMotion() {
  motion.hidden = reduce.matches;
  motion.title = enabled() ? 'Pause motion' : 'Resume motion';
  motion.setAttribute('aria-label', motion.title);
}
labelMotion();
reduce.addEventListener('change', labelMotion);
motion.onclick = () => {
  root.dataset.motion = enabled() ? 'off' : 'on';
  try {
    localStorage.setItem('rr:motion', root.dataset.motion);
  } catch {}
  labelMotion();
};

theme.onclick = () => {
  if (!enabled() || !document.startViewTransition) return flip();
  const { left, top, width, height } = theme.getBoundingClientRect();
  root.style.setProperty('--center', `${left + width / 2}px ${top + height / 2}px`);
  const x = left + width / 2,
    y = top + height / 2;
  root.style.setProperty(
    '--radius',
    Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 'px',
  );
  document.startViewTransition(flip);
};

// Project anchors stay native so browser history and keyboard navigation work.
const jump = document.querySelector<HTMLElement>('.jump')!;
const links = [...jump.querySelectorAll('a')];
const targets = links.map((a) => get(a.hash.slice(1)));
let current = 0;
function syncProjects() {
  const mark = Math.min(260, innerHeight * 0.35);
  let active = 0;
  targets.forEach((target, i) => {
    if (target.getBoundingClientRect().top <= mark) active = i;
  });
  if (active === current) return;
  links[current].removeAttribute('aria-current');
  links[active].setAttribute('aria-current', 'location');
  jump.style.setProperty('--active', String(active));
  current = active;
}
let pending = false;
addEventListener(
  'scroll',
  () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      syncProjects();
    });
  },
  { passive: true },
);
addEventListener('resize', syncProjects);
syncProjects();

for (const target of document.querySelectorAll<HTMLElement>('#ramp,.games a')) {
  target.addEventListener('pointermove', (e) => {
    if (!enabled() || e.pointerType === 'touch') return;
    const box = target.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width,
      y = (e.clientY - box.top) / box.height;
    const style = target.style;
    style.setProperty('--dx', (x - 0.5) * 36 + 'px');
    style.setProperty('--dy', (y - 0.5) * 42 + 'px');
    style.setProperty('--rx', (y - 0.5) * -8 + 'deg');
    style.setProperty('--ry', (x - 0.5) * 9 + 'deg');
    style.setProperty('--px', x * 100 + '%');
    style.setProperty('--py', y * 100 + '%');
  });
  target.addEventListener('pointerleave', () => {
    for (const property of ['--dx', '--dy', '--rx', '--ry', '--px', '--py'])
      target.style.removeProperty(property);
  });
}

const entrance = new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in-view');
    entrance.disconnect();
  },
  { threshold: 0.26 },
);
entrance.observe(get('ramp'));
