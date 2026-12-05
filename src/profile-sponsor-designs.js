import { readFileSync } from 'node:fs';
import { specializations } from './catalog.js';
import { rankIcon, finalsLogo, vexLogo } from './branding.js';
import { specializationGlyph } from './specialization-assets.js';
import { finalsFontCSS } from './finals-fonts.js';
import { getSponsor, sponsorLogo } from './sponsors.js';
import { currentRS, recordRS } from './profile-rs.js';
import { brandProfileDesigns } from './profile-brand-designs.js';

// Fichas de perfil con diseño propio por patrocinador. Prioridad visual: Embark ID, rango y
// especializaciones; el RS queda como dato secundario. Si un patrocinador no tiene diseño
// propio, card-template.js usa la ficha base.

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const fmt = value => value == null ? 'Pendiente' : Number(value).toLocaleString('es-MX');
const cardURI = value => typeof value === 'string' && value.length <= 4 * 1024 * 1024 && /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(value) ? value : null;
const files = new Map();
function asset(relative, mime) {
  if (!files.has(relative)) {
    try { files.set(relative, `data:${mime};base64,${readFileSync(new URL(relative, import.meta.url)).toString('base64')}`); }
    catch { files.set(relative, null); } // Un recurso ausente no impide la ficha.
  }
  return files.get(relative);
}
const font = (family, file) => { const uri = asset(`../assets/fonts/sponsor-cards/${file}.ttf`, 'font/ttf'); return uri ? `@font-face{font-family:${family};src:url(${uri})}` : ''; };
const svgURI = svg => `url("data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}")`;
function splitTag(id) {
  const value = String(id ?? '').trim() || 'Jugador', at = value.lastIndexOf('#');
  return at > 0 ? [value.slice(0, at), value.slice(at)] : [value, ''];
}
const skillsOf = data => specializations.filter(s => (data.specializationIds ?? []).includes(s.id));
function lockups() {
  const vex = vexLogo(), finals = finalsLogo();
  return `<header class="op-top">${vex ? `<span class="op-vex"><span class="op-vex-mark"><img src="${vex}" alt="" decoding="sync"></span><b>VEX LATAM SQUAD</b></span>` : '<b>VEX LATAM SQUAD</b>'}
    ${finals ? `<span class="op-finals"><img src="${finals}" alt="" decoding="sync"><b>THE<br>FINALS</b></span>` : '<b>THE FINALS</b>'}</header>`;
}

// OSPUZE · bebida energética. Referencias: latas Tiger Juice / Pro Juice y el estilo
// "POP. POUR. PERFORM." de la marca: negro profundo, dorado, círculo del logo y rayas de tigre.
const gold = '#f8bc2c', ink = '#111113';
const tiger = svgURI(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><g fill="${gold}">
<path d="M400 18C330 40 280 30 214 70c56-12 120-16 186 2z"/><path d="M400 96c-90 6-140 40-206 102 70-40 136-58 206-58z"/>
<path d="M400 190c-70 0-118 40-160 96 52-38 104-56 160-52z"/><path d="M400 280c-46 8-80 34-104 74 34-24 68-36 104-36z"/>
<path d="M330 0c-30 30-74 44-130 40 40 14 92 12 150-14z"/><path d="M400 360c-30 4-52 18-64 40h64z"/></g></svg>`);
const ring = svgURI(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 3a47 47 0 1 1-33.2 13.8" fill="none" stroke="${gold}" stroke-width="2.4" stroke-linecap="round"/></svg>`);

function ospuze(data, width) {
  const sponsor = getSponsor('ospuze'), logo = sponsorLogo('ospuze');
  const can = asset('../assets/sponsors/profile/ospuze-tiger-juice-can.webp', 'image/webp');
  const [name, tag] = splitTag(data.embarkId), portrait = cardURI(data.cardImageData);
  const badge = rankIcon(data.rank), skills = skillsOf(data);
  const note = data.needsCompletion ? 'Completa tus especializaciones para encontrar equipo' : '';
  const columns = width < 500 ? (skills.length > 4 ? 3 : Math.min(Math.max(skills.length, 2), 3)) : Math.min(Math.max(skills.length, 3), 4);
  const skillHTML = skills.length ? skills.map(s => {
    const glyph = specializationGlyph(s.id);
    return `<div class="op-skill"><span class="op-glyph">${glyph ? `<img src="${glyph}" alt="" decoding="sync">` : '<i aria-hidden="true">◎</i>'}</span><span class="op-skill-text"><small>${escapeHTML(s.playerClass.toUpperCase())}</small><strong>${escapeHTML(s.label)}</strong></span></div>`;
  }).join('') : `<div class="op-skill op-empty"><strong>${escapeHTML(data.legacySpecialization || 'Selección pendiente')}</strong></div>`;
  const stats = `<dl class="op-stats"><div><dt>RS ACTUAL</dt><dd>${fmt(currentRS(data))}</dd></div><div><dt>RÉCORD RS</dt><dd>${fmt(recordRS(data))}</dd></div><div><dt>CLASE</dt><dd>${escapeHTML(data.playerClass || 'Pendiente')}</dd></div></dl>`;
  const css = `${finalsFontCSS()}${font('Round', 'Outfit-Bold')}
*{box-sizing:border-box}html,body{margin:0;width:${width}px;background:${ink}}
.canvas{container-type:inline-size;position:relative;overflow:hidden;isolation:isolate;padding:22px 26px 14px;background:${ink};color:#fff;font-family:FinalsBody,Arial,sans-serif}
.canvas::before{content:"";position:absolute;right:-6%;top:-3%;width:68%;aspect-ratio:1;background:${tiger} right top/contain no-repeat;opacity:.16;z-index:-1}
.canvas::after{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:${gold}}
.op-top{display:flex;justify-content:space-between;align-items:center;gap:14px;margin:0 0 22px}
.op-vex{display:flex;align-items:center;gap:8px;min-width:0}.op-vex-mark{width:36px;height:36px;position:relative;overflow:hidden;flex:none}
.op-vex-mark img{position:absolute;width:70px;height:70px;left:-16px;top:-17px;mix-blend-mode:screen}
.op-top b{font:20px/1 FinalsDisplay,Arial,sans-serif;letter-spacing:.4px;white-space:nowrap}
.op-finals{display:flex;align-items:center;gap:6px}.op-finals img{width:30px;height:30px}.op-finals b{font-size:17px;line-height:.9}
.op-kicker{display:flex;align-items:center;gap:9px;font:700 11px/1.2 Round,FinalsBody,Arial,sans-serif;letter-spacing:2.4px;color:${gold}}
.op-kicker i{width:12px;height:12px;border-radius:50%;background:${gold};flex:none}
.op-id{margin:0 0 20px}
.op-id h1{margin:6px 0 0;font:700 clamp(40px,12.5cqi,92px)/.92 Round,FinalsDisplay,Arial,sans-serif;letter-spacing:-1.5px;text-transform:uppercase;white-space:nowrap;overflow:hidden;padding-bottom:4px}
.op-id h1 b{color:${gold}}
.op-tag{display:inline-block;margin-top:6px;padding:4px 12px 3px;border-radius:30px;background:${gold};color:${ink};font:700 clamp(16px,3.4cqi,24px)/1.1 Round,FinalsDisplay,Arial,sans-serif;letter-spacing:1px}
.op-note{margin:10px 0 0;color:#d7d2c4;font-size:14px}
.op-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:22px;align-items:center;margin:0 0 20px}
.op-hero:not(.has-portrait){grid-template-columns:minmax(0,1.05fr) minmax(0,1fr)}
.op-can{position:relative;margin:0;padding:8px;border-radius:26px 26px 18px 18px;background:#1d1c1a;border:2px solid #3a3426}
.op-can::before{content:"";position:absolute;left:22%;right:22%;top:-2px;height:4px;border-radius:0 0 4px 4px;background:${gold}}
.op-can img{display:block;width:100%;height:auto;border-radius:18px 18px 11px 11px}
.op-roundel{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;aspect-ratio:1;margin:0 auto;border-radius:50%;background:${gold};color:${ink};text-align:center;padding:9%}
.op-roundel::after{content:"";position:absolute;inset:-5.5%;background:${ring} center/contain no-repeat;transform:rotate(18deg)}
.op-roundel small{font:700 clamp(10px,1.9cqi,14px)/1 FinalsBody,Arial,sans-serif;letter-spacing:2.5px}
.op-roundel img{width:58%;max-width:124px;height:auto;aspect-ratio:1;object-fit:contain;margin:4% 0 3%}
.op-roundel .op-no-rank{font:700 60px/1 Round,Arial,sans-serif;margin:8% 0}
.op-roundel strong{max-width:100%;font:700 clamp(22px,6.2cqi,46px)/1 Round,FinalsDisplay,Arial,sans-serif;text-transform:uppercase;letter-spacing:-.5px;overflow-wrap:anywhere}
.op-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 22px;border-top:1px solid #ffffff2b;border-bottom:1px solid #ffffff2b}
.op-stats>div{padding:11px 12px 10px;min-width:0}.op-stats>div+div{border-left:1px solid #ffffff2b}
.op-stats dt{font:700 10px/1.2 FinalsBody,Arial,sans-serif;letter-spacing:1.6px;color:${gold}}
.op-stats dd{margin:5px 0 0;font:700 23px/1.05 Round,FinalsDisplay,Arial,sans-serif;color:#f1eee6;overflow-wrap:anywhere}
.op-hero:not(.has-portrait) .op-stats{grid-template-columns:1fr;margin:0;border:0}
.op-hero:not(.has-portrait) .op-stats>div{padding:12px 0 12px 16px;border-left:3px solid ${gold}}.op-hero:not(.has-portrait) .op-stats>div+div{margin-top:10px}
.op-hero:not(.has-portrait) .op-stats dd{font-size:clamp(24px,5cqi,34px)}
.op-loadout h2{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:700 12px/1 FinalsBody,Arial,sans-serif;letter-spacing:2.4px;color:${gold}}
.op-loadout h2::after{content:"";flex:1;height:1px;background:#ffffff2b}
.op-skills{display:grid;grid-template-columns:repeat(${columns},minmax(0,1fr));gap:10px}
.op-skill{display:flex;flex-direction:column;align-items:center;gap:10px;min-width:0;padding:14px 8px 13px;border-radius:60px 60px 14px 14px;background:#1d1c1a;border:1px solid #3a3426;text-align:center}
.op-glyph{display:grid;place-items:center;width:76px;height:76px;flex:none;border-radius:50%;background:${gold}}
.op-glyph img{width:66%;height:66%;object-fit:contain;filter:brightness(0)}.op-glyph i{font:32px/1 Arial,sans-serif;font-style:normal;color:${ink}}
.op-skill-text{min-width:0}.op-skill small{display:block;font:700 9px/1 FinalsBody,Arial,sans-serif;letter-spacing:1.6px;color:#a69f8c}
.op-skill strong{display:block;margin-top:5px;font:700 18px/1.08 Round,FinalsDisplay,Arial,sans-serif;hyphens:auto;overflow-wrap:break-word}
.op-skill.op-empty{border-radius:14px;padding:16px}
.op-banner{position:relative;display:flex;align-items:center;gap:16px;min-height:84px;margin:44px 0 0;padding:12px 18px;padding-right:${can ? '30%' : '18px'};border-radius:46px 14px 14px 46px;background:${gold};color:${ink}}
.op-disc{display:grid;place-items:center;width:64px;height:64px;flex:none;border-radius:50%;background:${ink}}
.op-disc img{width:76%;height:auto}
.op-banner strong{font:700 clamp(20px,4.4cqi,32px)/1 Round,FinalsDisplay,Arial,sans-serif;letter-spacing:-.3px;text-transform:uppercase}
.op-banner strong b{color:#fff;-webkit-text-stroke:1.5px ${ink}}
.op-can-sprite{position:absolute;right:5%;bottom:-6px;height:146%;transform:rotate(9deg);transform-origin:bottom center}
.op-foot{display:flex;justify-content:space-between;margin-top:12px;font:8px/1.3 FinalsBody,Arial,sans-serif;letter-spacing:1.4px;color:#8c8678}
@container(max-width:480px){
 .canvas{padding:16px 16px 12px}.op-top{margin-bottom:16px}.op-top b{font-size:16px}.op-vex-mark{width:30px;height:30px}.op-vex-mark img{width:60px;height:60px;left:-14px;top:-15px}.op-finals img{width:24px;height:24px}.op-finals b{font-size:14px}
 .op-kicker{font-size:9px;letter-spacing:1.6px}.op-id{margin-bottom:16px}
 .op-hero{gap:14px;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
 .op-hero:not(.has-portrait){grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)}
 .op-can{padding:5px;border-radius:18px 18px 12px 12px}.op-can img{border-radius:13px 13px 8px 8px}
 .op-roundel strong{font-size:clamp(18px,6.4cqi,26px)}.op-roundel small{font-size:8px;letter-spacing:1.5px}
 .op-stats{margin-bottom:18px}.op-stats>div{padding:9px 7px 8px}.op-stats dt{font-size:8px;letter-spacing:.9px}.op-stats dd{font-size:19px}
 .op-hero:not(.has-portrait) .op-stats>div{padding:6px 0 6px 10px}.op-hero:not(.has-portrait) .op-stats>div+div{margin-top:6px}.op-hero:not(.has-portrait) .op-stats dd{font-size:20px}
 .op-skills{gap:8px}.op-skill{gap:7px;padding:10px 5px 9px}.op-glyph{width:52px;height:52px}.op-skill strong{font-size:14px;margin-top:3px}.op-skill small{font-size:7px;letter-spacing:1px}
 .op-banner{min-height:62px;gap:10px;margin-top:34px;padding:8px 12px;padding-right:${can ? '27%' : '12px'}}.op-disc{width:46px;height:46px}.op-banner strong{font-size:clamp(15px,5.2cqi,20px)}
 .op-foot{font-size:7px;letter-spacing:.8px}
}
@container(max-width:310px){.op-skills{grid-template-columns:1fr}.op-stats dd{font-size:16px}}`;
  return `<!doctype html><html lang="es"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:"><style>${css}</style>
<main lang="es" class="canvas profile-card theme-ospuze op">${lockups()}
<section class="op-id"><span class="op-kicker"><i></i>PERFIL DE JUGADOR · OSPUZE</span><h1 class="fit-name">${escapeHTML(name)}<b>.</b></h1>${tag ? `<span class="op-tag">${escapeHTML(tag)}</span>` : ''}${note ? `<p class="op-note">${escapeHTML(note)}</p>` : ''}</section>
<section class="op-hero${portrait ? ' has-portrait' : ''}">${portrait ? `<figure class="op-can"><img src="${portrait}" alt="Tarjeta del juego de ${escapeHTML(data.embarkId)}" decoding="sync"></figure>` : ''}
<div class="op-roundel"><small>RANGO</small>${badge ? `<img src="${badge}" alt="Insignia de ${escapeHTML(data.rank)}" decoding="sync">` : '<span class="op-no-rank" aria-hidden="true">—</span>'}<strong>${escapeHTML(data.rank || 'Sin rango')}</strong></div>${portrait ? '' : stats}</section>
${portrait ? stats : ''}
<section class="op-loadout"><h2>ESPECIALIZACIONES</h2><div class="op-skills">${skillHTML}</div></section>
<footer class="op-banner"><span class="op-disc">${logo ? `<img src="${logo}" alt="${sponsor.label}" decoding="sync">` : ''}</span><strong>ENERGÍA<b>.</b> SIN LÍMITES<b>.</b></strong>${can ? `<img class="op-can-sprite" src="${can}" alt="" decoding="sync">` : ''}</footer>
<div class="op-foot"><span>VEX LATAM SQUAD · OSPUZE</span><span>THE FINALS</span></div></main></html>`;
}

const designs = { ospuze, ...brandProfileDesigns };
export const hasProfileDesign = id => Object.hasOwn(designs, id);
export const sponsorProfileHTML = (data, width) => hasProfileDesign(data?.sponsorId) ? designs[data.sponsorId](data, width) : null;
