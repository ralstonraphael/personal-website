const get = (id: string) => document.getElementById(id)!;
const root = document.documentElement;
const theme = get('theme');
const labelTheme = () =>
  theme.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to day' : 'Switch to night');
labelTheme();
theme.onclick = () => {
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
const depth = get('depth') as HTMLInputElement;
depth.oninput = () => depth.parentElement!.style.setProperty('--split', depth.value + '%');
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
