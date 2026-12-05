import test from 'node:test';
import assert from 'node:assert/strict';
import { specializations } from '../src/catalog.js';
import { specializationAssets, specializationIcon } from '../src/specialization-assets.js';
import { template } from '../src/renderer.js';

test('especializaciones resuelven solo recursos del catálogo; falta de imagen conserva la opción correcta', () => {
  for (const s of specializations) {
    const image = specializationIcon(s.id);
    if (s.id === 'true_sight') assert.equal(image, null);
    else assert.match(image, /^data:image\/webp;base64,/);
  }
  assert.equal(Object.keys(specializationAssets).length, 11);
  for (const id of ['../../.env', '__proto__', 'constructor', 'unknown']) assert.equal(specializationIcon(id), null);
  const html = template('profile', { embarkId: 'Jugador#1234', rank: 'Oro 1', score: 29000,
    playerClass: 'Ligero', specializationIds: ['true_sight', 'evasive_dash'] });
  assert.ok(html.includes('Visión verdadera')); assert.ok(html.includes('Impulso evasivo'));
  assert.ok(html.includes('skill-fallback')); assert.ok(!html.includes('Desmaterializador'));
});

test('Chill no muestra extremos RS; nombres y referencias se escapan también en el nuevo diseño', () => {
  const team = { host: 'a', members: ['a'], membersDisplay: [{ embarkId: '<script>robo</script>#1234' }],
    status: 'open', expires: Date.now() + 60000, filters: { mode: 'Chill', minScore: 12345, maxScore: 67890,
      teammates: 2, playerClass: 'Todas las clases', specializationIds: [], legacySpecialization: '<img src=https://evil.test/x>' } };
  const html = template('team', team);
  assert.ok(!html.includes('Intervalo RS')); assert.ok(!html.includes('12,345'));
  assert.ok(html.includes('&lt;script&gt;')); assert.ok(html.includes('&lt;img'));
  assert.ok(!html.includes('<script>')); assert.ok(!html.includes('<img src=https'));
  assert.ok(html.includes('Lugar disponible'));
});

test('OSPUZE usa su ficha propia: Embark ID, rango y especializaciones destacados, con y sin retrato', () => {
  const profile = { embarkId: 'Jugador#1234', rank: 'Platino 3', score: 34120, peakScore: 38900, playerClass: 'Mediano',
    specializationIds: ['healing_beam', 'true_sight'], sponsorId: 'ospuze' };
  const html = template('profile', profile);
  assert.ok(html.includes('theme-ospuze')); assert.ok(html.includes('<span class="op-tag">#1234</span>'));
  assert.ok(html.includes('class="op-roundel"')); assert.ok(html.includes('Rayo curativo')); assert.ok(html.includes('Visión verdadera'));
  assert.ok(html.includes('38,900')); assert.ok(!html.includes('op-can"'));
  const withPortrait = template('profile', { ...profile, cardImageData: 'data:image/png;base64,AAAA' });
  assert.ok(withPortrait.includes('op-hero has-portrait'));
  const hostile = template('profile', { ...profile, embarkId: '<img src=x onerror=alert(1)>#1' });
  assert.ok(!hostile.includes('<img src=x')); assert.ok(hostile.includes('&lt;img'));
  assert.ok(!template('profile', { ...profile, sponsorId: 'volpe' }).includes('theme-ospuze op'));
});

test('cada patrocinador tiene ficha propia con su tipografía; el contenido se escapa', async () => {
  const { sponsors } = await import('../src/sponsors.js');
  const profile = { embarkId: '<b>x</b>#1234', rank: 'Oro 1', score: 29000, peakScore: 31000, playerClass: 'Ligero', specializationIds: ['true_sight', 'evasive_dash'] };
  const families = new Set();
  for (const s of sponsors) {
    const html = template('profile', { ...profile, sponsorId: s.id });
    assert.ok(html.includes(`theme-${s.id}`), s.id); assert.ok(html.includes('Impulso evasivo') && html.includes('Visión verdadera'), s.id);
    assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt;') && !html.includes('<b>x</b>'), s.id); assert.ok(html.includes('31,000'), s.id);
    families.add(html.match(/--display:(\w+)/)?.[1] ?? 'Round');
  }
  assert.equal(families.size, sponsors.length);
});
