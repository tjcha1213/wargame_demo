const clockDisplay = document.querySelector('#exercise-clock');
const clockStatus = document.querySelector('#clock-status');
const clockToggle = document.querySelector('#clock-toggle');
let clockSeconds = 0;
let clockTimer = null;

function renderClock() {
  const h = String(Math.floor(clockSeconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((clockSeconds % 3600) / 60)).padStart(2, '0');
  const s = String(clockSeconds % 60).padStart(2, '0');
  clockDisplay.textContent = `${h}:${m}:${s}`;
}

clockToggle.addEventListener('click', () => {
  if (clockTimer) {
    clearInterval(clockTimer);
    clockTimer = null;
    clockStatus.textContent = 'PAUSED';
    clockToggle.textContent = 'Resume exercise clock';
    return;
  }
  clockTimer = setInterval(() => { clockSeconds += 1; renderClock(); }, 1000);
  clockStatus.textContent = 'RUNNING';
  clockToggle.textContent = 'Pause exercise clock';
});

const mapBoard = document.querySelector('#map-board');
const layerButtons = document.querySelectorAll('[data-layer]');
layerButtons.forEach((button) => button.addEventListener('click', () => {
  layerButtons.forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  mapBoard.dataset.layer = button.dataset.layer;
}));

const reports = ['Moderate', 'High', 'Low'];
let reportIndex = 0;
document.querySelector('#intel-cycle').addEventListener('click', () => {
  reportIndex = (reportIndex + 1) % reports.length;
  document.querySelector('#intel-confidence').textContent = reports[reportIndex];
});

document.querySelectorAll('.map-point').forEach((point) => point.addEventListener('click', () => {
  document.querySelector('#intel-name').textContent = point.dataset.name;
  document.querySelector('#intel-type').textContent = point.dataset.type;
  document.querySelector('#intel-note').textContent = point.dataset.note;
}));

const turns = [...document.querySelectorAll('.turn-track li')];
let currentTurn = 0;
function setTurn(index) {
  currentTurn = index;
  turns.forEach((turn, i) => turn.classList.toggle('active', i === index));
  const selected = turns[index];
  document.querySelector('#turn-number').textContent = String(index + 1).padStart(2, '0');
  document.querySelector('#turn-name').textContent = selected.querySelector('strong').textContent;
  document.querySelector('#turn-copy').textContent = selected.querySelector('small').textContent;
}
turns.forEach((turn, i) => turn.addEventListener('click', () => setTurn(i)));
document.querySelector('#advance-turn').addEventListener('click', () => setTurn((currentTurn + 1) % turns.length));

document.querySelectorAll('.risk button').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('.risk button').forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
}));

document.querySelector('#order-submit').addEventListener('click', () => {
  const state = document.querySelector('#order-state');
  state.textContent = 'Staged for review';
  state.style.color = 'var(--green)';
});

const dialog = document.querySelector('#packet-dialog');
document.querySelectorAll('[data-packet]').forEach((button) => button.addEventListener('click', () => {
  document.querySelector('#packet-title').textContent = `Team ${button.dataset.packet} packet`;
  dialog.showModal();
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
