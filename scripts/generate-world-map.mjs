import { readFileSync, writeFileSync } from 'node:fs';

const [inputPath, outputPath] = process.argv.slice(2);
if (!inputPath || !outputPath) {
  throw new Error('Usage: node scripts/generate-world-map.mjs <countries.geojson> <output.svg>');
}

const world = JSON.parse(readFileSync(inputPath, 'utf8'));
const width = 1000;
const height = 500;
const fmt = (value) => Number(value.toFixed(2));
const project = ([longitude, latitude]) => [
  fmt(((longitude + 180) / 360) * width),
  fmt(((90 - latitude) / 180) * height)
];

function ringPath(ring) {
  return ring.map((coordinate, index) => {
    const [x, y] = project(coordinate);
    return `${index ? 'L' : 'M'}${x} ${y}`;
  }).join('') + 'Z';
}

function geometryPath(geometry) {
  if (geometry.type === 'Polygon') return geometry.coordinates.map(ringPath).join('');
  if (geometry.type === 'MultiPolygon') return geometry.coordinates.flatMap((polygon) => polygon.map(ringPath)).join('');
  return '';
}

const longitudeLines = [];
for (let longitude = -150; longitude <= 150; longitude += 30) {
  const [x] = project([longitude, 0]);
  longitudeLines.push(`<path d="M${x} 13.89V472.22"/>`);
}

const latitudeLines = [];
for (let latitude = -60; latitude <= 60; latitude += 20) {
  const [, y] = project([0, latitude]);
  latitudeLines.push(`<path d="M0 ${y}H1000"/>`);
}

const countries = world.features.map((feature) => {
  const id = String(feature.properties.ADM0_A3 || feature.properties.ISO_A3 || 'UNK').replace(/[^A-Z0-9_-]/gi, '');
  return `<path id="country-${id}" d="${geometryPath(feature.geometry)}"/>`;
}).join('\n');

const labels = [
  ['NORTH AMERICA', -105, 48],
  ['SOUTH AMERICA', -60, -18],
  ['EUROPE', 16, 53],
  ['AFRICA', 20, 7],
  ['ASIA', 88, 46],
  ['AUSTRALIA', 134, -27]
].map(([label, longitude, latitude]) => {
  const [x, y] = project([longitude, latitude]);
  return `<text x="${x}" y="${y}">${label}</text>`;
}).join('\n');

const svg = `<!-- Generated from Natural Earth public-domain 1:110m country boundaries. -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" role="img" aria-labelledby="title desc">
  <title id="title">Projected world political map</title>
  <desc id="desc">Accurate country coastlines and borders in an equirectangular projection.</desc>
  <style>
    .graticule{fill:none;stroke:#748075;stroke-width:.45;opacity:.26}
    .countries{fill:#2d342d;stroke:#899387;stroke-width:.52;stroke-linejoin:round;vector-effect:non-scaling-stroke}
    .labels{fill:#a4aa9f;font:600 10px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:1.7px;text-anchor:middle;opacity:.58}
    .equator{stroke:#aeb6aa;stroke-width:.8;opacity:.3}
  </style>
  <g class="graticule">${longitudeLines.join('')}${latitudeLines.join('')}<path class="equator" d="M0 250H1000"/></g>
  <g class="countries" fill-rule="evenodd">${countries}</g>
  <g class="labels">${labels}</g>
</svg>`;

writeFileSync(outputPath, svg);
