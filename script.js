const briefingMapSlot = document.querySelector('#briefing-map-slot');
const theaterSection = document.querySelector('#theater');
if (briefingMapSlot && theaterSection) {
  briefingMapSlot.append(theaterSection);
  if (window.location.hash === '#theater') {
    window.requestAnimationFrame(() => theaterSection.scrollIntoView());
  }
}

const scenarioFileInput = document.querySelector('#scenario-file-input');
const scenarioDropzone = document.querySelector('#scenario-dropzone');
const scenarioFileName = document.querySelector('#scenario-file-name');
const scenarioFileDetail = document.querySelector('#scenario-file-detail');
const scenarioFileClear = document.querySelector('#scenario-file-clear');
const scenarioStatus = document.querySelector('#scenario-status');
const scenarioMaxBytes = 25 * 1024 * 1024;
const scenarioExtensions = ['pdf', 'doc', 'docx', 'txt', 'md', 'json'];

function formatScenarioFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function setScenarioFile(file) {
  if (!file) return;
  const extension = file.name.split('.').pop().toLowerCase();
  if (!scenarioExtensions.includes(extension) || file.size > scenarioMaxBytes) {
    scenarioDropzone.classList.remove('has-file');
    scenarioFileName.textContent = file.size > scenarioMaxBytes ? 'File exceeds 25 MB' : 'Unsupported file type';
    scenarioFileDetail.textContent = 'Choose a PDF, Word, TXT, Markdown, or JSON scenario file.';
    scenarioFileClear.hidden = true;
    scenarioFileInput.value = '';
    return;
  }

  scenarioDropzone.classList.add('has-file');
  scenarioFileName.textContent = file.name;
  scenarioFileDetail.textContent = `${extension.toUpperCase()} scenario package · ${formatScenarioFileSize(file.size)} · Ready for this session`;
  scenarioFileClear.hidden = false;
  scenarioStatus.innerHTML = '<span class="status-dot"></span> Scenario file ready';
}

function clearScenarioFile() {
  scenarioFileInput.value = '';
  scenarioDropzone.classList.remove('has-file', 'is-dragging');
  scenarioFileName.textContent = 'No scenario file inserted';
  scenarioFileDetail.textContent = 'Drop a file into this bay or select one from your device.';
  scenarioFileClear.hidden = true;
  scenarioStatus.innerHTML = '<span class="status-dot"></span> Awaiting scenario file';
}

scenarioFileInput.addEventListener('change', () => setScenarioFile(scenarioFileInput.files[0]));
scenarioFileClear.addEventListener('click', clearScenarioFile);
['dragenter', 'dragover'].forEach((eventName) => scenarioDropzone.addEventListener(eventName, (event) => {
  event.preventDefault();
  scenarioDropzone.classList.add('is-dragging');
}));
['dragleave', 'drop'].forEach((eventName) => scenarioDropzone.addEventListener(eventName, (event) => {
  event.preventDefault();
  scenarioDropzone.classList.remove('is-dragging');
}));
scenarioDropzone.addEventListener('drop', (event) => setScenarioFile(event.dataTransfer.files[0]));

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

const hotlineArtifact = document.querySelector('#hotline-artifact');
const hotlinePhone = document.querySelector('#hotline-phone');
const hotlineAction = document.querySelector('#hotline-action');
const hotlineStatusText = document.querySelector('#hotline-status-text');
const hotlineTranscript = document.querySelector('#hotline-transcript');
const hotlineResponses = [...document.querySelectorAll('[data-hotline-response]')];
let hotlineConnected = false;
let hotlineSession = 0;

function formatHotlineTime() {
  const h = String(Math.floor(clockSeconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((clockSeconds % 3600) / 60)).padStart(2, '0');
  const s = String(clockSeconds % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function appendHotlineMessage(type, message) {
  const line = document.createElement('p');
  line.className = `${type}-message`;
  const time = document.createElement('time');
  time.textContent = formatHotlineTime();
  const copy = document.createElement('span');
  copy.textContent = message;
  line.append(time, copy);
  hotlineTranscript.append(line);
  hotlineTranscript.scrollTop = hotlineTranscript.scrollHeight;
}

function setHotlineConnection(connected) {
  hotlineConnected = connected;
  hotlineSession += 1;
  const session = hotlineSession;
  hotlineArtifact.dataset.state = connected ? 'connected' : 'standby';
  hotlinePhone.setAttribute('aria-pressed', String(connected));
  hotlinePhone.setAttribute('aria-label', connected ? 'Hang up secure hotline receiver' : 'Lift secure hotline receiver');
  hotlineAction.textContent = connected ? 'Hang up receiver' : 'Lift receiver';
  hotlineStatusText.textContent = connected ? 'Secure line open' : 'Standby';
  hotlineResponses.forEach((button) => { button.disabled = !connected; });

  if (!connected) {
    appendHotlineMessage('system', 'Receiver seated. Secure channel closed.');
    return;
  }

  appendHotlineMessage('system', 'Receiver lifted. Cipher handshake accepted. Recording enabled.');
  window.setTimeout(() => {
    if (!hotlineConnected || session !== hotlineSession) return;
    appendHotlineMessage('incoming', 'CONTROL: Confirm receipt. A delegation has requested an immediate private channel before the next decision window.');
  }, 500);
}

function toggleHotline() {
  setHotlineConnection(!hotlineConnected);
}

hotlinePhone.addEventListener('click', toggleHotline);
hotlineAction.addEventListener('click', toggleHotline);

const hotlineReplyCopy = {
  acknowledge: ['YOU: Message received. Maintain the secure channel.', 'CONTROL: Receipt confirmed. Further instructions will follow in the next decision window.'],
  verify: ['YOU: Authenticate the source and repeat the request.', 'CONTROL: Authentication valid. Request originated with the exercise diplomatic cell.'],
  hold: ['YOU: Hold the line while the command group confers.', 'CONTROL: Line held. The decision clock continues to run.']
};

hotlineResponses.forEach((button) => button.addEventListener('click', () => {
  if (!hotlineConnected) return;
  const session = hotlineSession;
  const [outgoing, incoming] = hotlineReplyCopy[button.dataset.hotlineResponse];
  appendHotlineMessage('outgoing', outgoing);
  window.setTimeout(() => {
    if (!hotlineConnected || session !== hotlineSession) return;
    appendHotlineMessage('incoming', incoming);
  }, 450);
}));

const mapBoard = document.querySelector('#map-board');
const mapStage = document.querySelector('#map-stage');
const mapPoints = [...document.querySelectorAll('.map-point')];
const mapCoordinates = document.querySelector('#map-coordinates');
const projectMapPoint = (longitude, latitude) => ({
  x: ((longitude + 180) / 360) * 100,
  y: ((90 - latitude) / 180) * 100
});
mapPoints.forEach((point) => {
  const position = projectMapPoint(Number(point.dataset.lon), Number(point.dataset.lat));
  point.style.setProperty('--x', `${position.x}%`);
  point.style.setProperty('--y', `${position.y}%`);
});
const layerButtons = document.querySelectorAll('.map-toolbar [data-layer]');
layerButtons.forEach((button) => button.addEventListener('click', () => {
  layerButtons.forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  mapBoard.dataset.layer = button.dataset.layer;
  if (button.dataset.layer === 'political') resetMapView();
  if (button.dataset.layer === 'military') focusMapOn(25, 45, 2.2);
  if (button.dataset.layer === 'signals') focusMapOn(40, 35, 1.6);
}));

const zoomIn = document.querySelector('#map-zoom-in');
const zoomOut = document.querySelector('#map-zoom-out');
const zoomReset = document.querySelector('#map-reset');
const zoomLevel = document.querySelector('#map-zoom-level');
const mapView = { scale: 1, x: 0, y: 0 };
const minZoom = 1;
const maxZoom = 4;
let dragState = null;

function clampMapPosition() {
  const width = mapBoard.clientWidth;
  const height = mapBoard.clientHeight;
  mapView.x = Math.min(0, Math.max(width - (width * mapView.scale), mapView.x));
  mapView.y = Math.min(0, Math.max(height - (height * mapView.scale), mapView.y));
}

function renderMapView() {
  clampMapPosition();
  mapStage.style.transform = `translate(${mapView.x}px, ${mapView.y}px) scale(${mapView.scale})`;
  mapStage.style.setProperty('--map-inverse-scale', 1 / mapView.scale);
  zoomLevel.value = `${Math.round(mapView.scale * 100)}%`;
  zoomIn.disabled = mapView.scale >= maxZoom;
  zoomOut.disabled = mapView.scale <= minZoom;
  mapBoard.classList.toggle('zoomed', mapView.scale > minZoom);
}

function focusMapOn(longitude, latitude, scale) {
  const position = projectMapPoint(longitude, latitude);
  const width = mapBoard.clientWidth;
  const height = mapBoard.clientHeight;
  mapView.scale = Math.min(maxZoom, Math.max(minZoom, scale));
  mapView.x = (width / 2) - ((position.x / 100) * width * mapView.scale);
  mapView.y = (height / 2) - ((position.y / 100) * height * mapView.scale);
  renderMapView();
}

function setMapZoom(nextScale, originX = mapBoard.clientWidth / 2, originY = mapBoard.clientHeight / 2) {
  const scale = Math.min(maxZoom, Math.max(minZoom, nextScale));
  const ratio = scale / mapView.scale;
  mapView.x = originX - ((originX - mapView.x) * ratio);
  mapView.y = originY - ((originY - mapView.y) * ratio);
  mapView.scale = scale;
  renderMapView();
}

function resetMapView() {
  mapView.scale = 1;
  mapView.x = 0;
  mapView.y = 0;
  renderMapView();
}

zoomIn.addEventListener('click', () => setMapZoom(mapView.scale * 1.4));
zoomOut.addEventListener('click', () => setMapZoom(mapView.scale / 1.4));
zoomReset.addEventListener('click', resetMapView);

mapBoard.addEventListener('wheel', (event) => {
  event.preventDefault();
  const rect = mapBoard.getBoundingClientRect();
  const factor = event.deltaY < 0 ? 1.2 : 1 / 1.2;
  setMapZoom(mapView.scale * factor, event.clientX - rect.left, event.clientY - rect.top);
}, { passive: false });

mapBoard.addEventListener('dblclick', (event) => {
  if (event.target.closest('.map-controls, .map-point')) return;
  const rect = mapBoard.getBoundingClientRect();
  setMapZoom(mapView.scale * 1.5, event.clientX - rect.left, event.clientY - rect.top);
});

mapBoard.addEventListener('pointerdown', (event) => {
  if (mapView.scale === 1 || event.target.closest('.map-controls, .map-point')) return;
  mapBoard.setPointerCapture(event.pointerId);
  dragState = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, mapX: mapView.x, mapY: mapView.y };
  mapBoard.classList.add('dragging');
});

mapBoard.addEventListener('pointermove', (event) => {
  const rect = mapBoard.getBoundingClientRect();
  const projectedX = (event.clientX - rect.left - mapView.x) / mapView.scale;
  const projectedY = (event.clientY - rect.top - mapView.y) / mapView.scale;
  const longitude = Math.max(-180, Math.min(180, (projectedX / rect.width) * 360 - 180));
  const latitude = Math.max(-90, Math.min(90, 90 - (projectedY / rect.height) * 180));
  const latitudeLabel = `${Math.abs(latitude).toFixed(1)}°${latitude >= 0 ? 'N' : 'S'}`;
  const longitudeLabel = `${Math.abs(longitude).toFixed(1).padStart(5, '0')}°${longitude >= 0 ? 'E' : 'W'}`;
  mapCoordinates.value = `${latitudeLabel} · ${longitudeLabel}`;
  if (!dragState || dragState.pointerId !== event.pointerId) return;
  mapView.x = dragState.mapX + event.clientX - dragState.startX;
  mapView.y = dragState.mapY + event.clientY - dragState.startY;
  renderMapView();
});

function stopMapDrag(event) {
  if (!dragState || dragState.pointerId !== event.pointerId) return;
  dragState = null;
  mapBoard.classList.remove('dragging');
}
mapBoard.addEventListener('pointerup', stopMapDrag);
mapBoard.addEventListener('pointercancel', stopMapDrag);
window.addEventListener('resize', resetMapView);
renderMapView();

const reports = ['Moderate', 'High', 'Low'];
let reportIndex = 0;
document.querySelector('#intel-cycle').addEventListener('click', () => {
  reportIndex = (reportIndex + 1) % reports.length;
  document.querySelector('#intel-confidence').textContent = reports[reportIndex];
});

mapPoints.forEach((point) => point.addEventListener('click', () => {
  mapPoints.forEach((item) => {
    item.classList.remove('active');
    item.setAttribute('aria-pressed', 'false');
  });
  point.classList.add('active');
  point.setAttribute('aria-pressed', 'true');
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
