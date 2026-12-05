import { readFileSync } from 'node:fs';
import { specializations } from './catalog.js';
import { rankIcon, finalsLogo, vexLogo } from './branding.js';
import { specializationGlyph } from './specialization-assets.js';
import { finalsFontCSS } from './finals-fonts.js';
import { getSponsor, sponsorLogo } from './sponsors.js';
import { currentRS, recordRS } from './profile-rs.js';

// Motor común de fichas de perfil por marca. Misma información y jerarquía en todas
// (Embark ID → rango → especializaciones → RS), pero cada patrocinador define su tipografía,
// paleta, formas y decoración. OSPUZE tiene su propio módulo en profile-sponsor-designs.js.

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
function font(family, file) {
  const woff2 = file.endsWith('.woff2'), uri = asset(`../assets/fonts/sponsor-cards/${woff2 ? file : `${file}.ttf`}`, woff2 ? 'font/woff2' : 'font/ttf');
  return uri ? `@font-face{font-family:${family};src:url(${uri})}` : '';
}
const svg = body => `url("data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" ${body}</svg>`).toString('base64')}")`;
const pad = n => String(n + 1).padStart(2, '0');
function splitTag(id) {
  const value = String(id ?? '').trim() || 'Jugador', at = value.lastIndexOf('#');
  return at > 0 ? [value.slice(0, at), value.slice(at)] : [value, ''];
}

const baseCSS = width => `
*{box-sizing:border-box}html,body{margin:0;width:${width}px;background:var(--bg)}
.canvas{container-type:inline-size;position:relative;overflow:hidden;isolation:isolate;padding:22px 26px 14px;background:var(--bg);color:var(--fg);font-family:FinalsBody,Arial,sans-serif}
.bc-deco{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.bc-top{display:flex;justify-content:space-between;align-items:center;gap:14px;margin:0 0 22px;color:var(--fg)}
.bc-vex{display:flex;align-items:center;gap:8px;min-width:0}.bc-vex-mark{width:36px;height:36px;position:relative;overflow:hidden;flex:none}
.bc-vex-mark img{position:absolute;width:70px;height:70px;left:-16px;top:-17px;mix-blend-mode:screen}
.bc-top b{font:20px/1 FinalsDisplay,Arial,sans-serif;letter-spacing:.4px;white-space:nowrap}
.bc-finals{display:flex;align-items:center;gap:6px}.bc-finals img{width:30px;height:30px}.bc-finals b{font-size:17px;line-height:.9}
.light .bc-vex-mark img{filter:invert(1);mix-blend-mode:multiply}.light .bc-finals img{filter:brightness(0)}
.bc-kicker{display:flex;align-items:center;gap:9px;font:700 11px/1.2 FinalsBody,Arial,sans-serif;letter-spacing:2.4px;color:var(--accent)}
.bc-id{margin:0 0 20px}
.bc-id h1{margin:6px 0 0;font:var(--name-weight,700) clamp(38px,var(--name-size,12cqi),var(--name-max,92px))/var(--name-lh,.95) var(--display),FinalsDisplay,Arial,sans-serif;letter-spacing:var(--name-ls,-1px);text-transform:var(--name-case,uppercase);white-space:nowrap;overflow:hidden;padding:0 4px 4px 0}
.bc-tag{display:inline-block;margin-top:8px;padding:4px 12px 3px;background:var(--accent);color:var(--on-accent);font:var(--tag-weight,700) clamp(15px,3.2cqi,22px)/1.1 var(--display),FinalsDisplay,Arial,sans-serif;letter-spacing:1px}
.bc-note{margin:10px 0 0;color:var(--muted);font-size:14px}
.bc-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:24px;align-items:center;margin:0 0 22px}
.bc-hero:not(.has-portrait){grid-template-columns:minmax(0,1.05fr) minmax(0,1fr)}
.bc-portrait{position:relative;margin:0}.bc-portrait img{display:block;width:100%;height:auto}
.bc-rank{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:100%;aspect-ratio:1;margin:0 auto;padding:10%;text-align:center}
.bc-rank small{font:700 clamp(9px,1.8cqi,13px)/1 FinalsBody,Arial,sans-serif;letter-spacing:2.4px}
.bc-rank img{width:54%;max-width:124px;height:auto;aspect-ratio:1;object-fit:contain;margin:3% 0}
.bc-rank .bc-no-rank{font:48px/1 Arial,sans-serif;margin:8% 0}
.bc-rank strong{max-width:100%;font:var(--rank-weight,700) clamp(21px,5.8cqi,44px)/1 var(--display),FinalsDisplay,Arial,sans-serif;text-transform:uppercase;letter-spacing:var(--rank-ls,-.3px);overflow-wrap:anywhere}
.bc-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 22px;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.bc-stats>div{padding:11px 12px 10px;min-width:0}.bc-stats>div+div{border-left:1px solid var(--line)}
.bc-stats dt{font:700 10px/1.2 FinalsBody,Arial,sans-serif;letter-spacing:1.6px;color:var(--accent)}
.bc-stats dd{margin:5px 0 0;font:var(--stat-weight,700) 23px/1.05 var(--display),FinalsDisplay,Arial,sans-serif;overflow-wrap:anywhere}
.bc-hero:not(.has-portrait) .bc-stats{grid-template-columns:1fr;margin:0;border:0}
.bc-hero:not(.has-portrait) .bc-stats>div{padding:12px 0 12px 16px;border-left:3px solid var(--accent)}.bc-hero:not(.has-portrait) .bc-stats>div+div{margin-top:10px}
.bc-hero:not(.has-portrait) .bc-stats dd{font-size:clamp(23px,4.8cqi,32px)}
.bc-loadout h2{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:700 12px/1 FinalsBody,Arial,sans-serif;letter-spacing:2.4px;color:var(--accent)}
.bc-loadout h2::after{content:"";flex:1;height:1px;background:var(--line)}
.bc-skills{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:10px}
.bc-skill{position:relative;display:flex;flex-direction:column;align-items:center;gap:9px;min-width:0;padding:14px 8px 13px;background:var(--panel);border:1px solid var(--line);text-align:center}
.bc-glyph{display:grid;place-items:center;width:74px;height:74px;flex:none;background:var(--glyph-bg)}
.bc-glyph img{width:64%;height:64%;object-fit:contain;filter:var(--glyph-filter,none)}.bc-glyph i{font:30px/1 Arial,sans-serif;font-style:normal;color:var(--glyph-fg)}
.bc-skill-text{min-width:0;width:100%}.bc-skill small{display:block;font:700 9px/1 FinalsBody,Arial,sans-serif;letter-spacing:1.6px;color:var(--muted)}
.bc-skill strong{display:block;margin-top:5px;font:var(--skill-weight,700) 18px/1.1 var(--display),FinalsDisplay,Arial,sans-serif;hyphens:auto;overflow-wrap:break-word}
.bc-skill.bc-empty{padding:16px}
.bc-banner{position:relative;display:flex;align-items:center;gap:18px;min-height:80px;margin:34px 0 0;padding:12px 18px;background:var(--banner-bg);color:var(--banner-fg)}
.bc-sign{display:flex;align-items:center;justify-content:center;width:118px;height:50px;flex:none}
.bc-sign img{width:100%;height:100%;object-fit:contain;filter:var(--logo-filter,none)}
.bc-banner strong{position:relative;z-index:1;font:var(--motto-weight,700) clamp(19px,4.2cqi,30px)/1.05 var(--display),FinalsDisplay,Arial,sans-serif;text-transform:var(--motto-case,uppercase);letter-spacing:var(--motto-ls,0)}
.bc-sprite{position:absolute;right:3%;bottom:-4px;height:150%;object-fit:contain}
.bc-foot{display:flex;justify-content:space-between;margin-top:12px;font:8px/1.3 FinalsBody,Arial,sans-serif;letter-spacing:1.4px;color:var(--muted)}
@container(max-width:480px){
 .canvas{padding:16px 16px 12px}.bc-top{margin-bottom:16px}.bc-top b{font-size:16px}.bc-vex-mark{width:30px;height:30px}.bc-vex-mark img{width:60px;height:60px;left:-14px;top:-15px}.bc-finals img{width:24px;height:24px}.bc-finals b{font-size:14px}
 .bc-kicker{font-size:9px;letter-spacing:1.5px}.bc-id{margin-bottom:16px}
 .bc-hero{gap:14px;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.bc-hero:not(.has-portrait){grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)}
 .bc-rank strong{font-size:clamp(17px,6.2cqi,25px)}.bc-rank small{font-size:8px;letter-spacing:1.4px}
 .bc-stats{margin-bottom:18px}.bc-stats>div{padding:9px 7px 8px}.bc-stats dt{font-size:8px;letter-spacing:.9px}.bc-stats dd{font-size:18px}
 .bc-hero:not(.has-portrait) .bc-stats>div{padding:6px 0 6px 10px}.bc-hero:not(.has-portrait) .bc-stats>div+div{margin-top:6px}.bc-hero:not(.has-portrait) .bc-stats dd{font-size:19px}
 .bc-skills{gap:8px}.bc-skill{gap:7px;padding:10px 5px 9px}.bc-glyph{width:52px;height:52px}.bc-skill strong{font-size:14px;margin-top:3px}.bc-skill small{font-size:7px;letter-spacing:1px}
 .bc-banner{min-height:60px;gap:10px;margin-top:28px;padding:8px 12px}.bc-sign{width:74px;height:36px}.bc-banner strong{font-size:clamp(14px,5cqi,19px)}
 .bc-sprite{height:130%}.bc-foot{font-size:7px;letter-spacing:.8px}
}
@container(max-width:310px){.bc-skills{grid-template-columns:1fr 1fr}.bc-stats dd{font-size:15px}}`;

// ── Temas ────────────────────────────────────────────────────────────────────
const themes = {
  // Casa de moda: revista editorial en papel claro, serif fina, azul y toques magenta.
  'iseul-t': {
    font: ['Fashion', 'Italiana-Regular'], light: true, kicker: 'EDICIÓN · PERFIL DE JUGADOR', motto: 'Estilo en movimiento', skillsLabel: 'LOOKBOOK · ESPECIALIZACIONES',
    rankLabel: 'COLECCIÓN', skillTag: (s, i) => `LOOK ${pad(i)}`,
    deco: `<div class="bc-deco"><i class="is-lines"></i><i class="is-sq a"></i><i class="is-sq b"></i><i class="is-sq c"></i></div>`,
    css: `.theme-iseul-t{--bg:#f4f1ea;--fg:#0f1620;--accent:#0094df;--on-accent:#fff;--muted:#5c6470;--line:#0f162033;--panel:#fffdf8;--glyph-bg:#0094df;--glyph-fg:#fff;--banner-bg:#0094df;--banner-fg:#fff;--logo-filter:brightness(0) invert(1);
 --name-weight:400;--name-size:13.5cqi;--name-max:100px;--name-ls:2px;--name-lh:1;--rank-weight:400;--rank-ls:1px;--stat-weight:400;--skill-weight:400;--motto-weight:400;--motto-case:none;--motto-ls:1px;--tag-weight:400}
.theme-iseul-t .is-lines{position:absolute;right:-60px;top:-40px;width:58%;height:340px;background:repeating-linear-gradient(-62deg,transparent 0 16px,#0094df2e 16px 18px)}
.theme-iseul-t .is-sq{position:absolute;width:14px;height:14px;background:#e53e9d}.theme-iseul-t .is-sq.a{right:8%;top:205px}.theme-iseul-t .is-sq.b{right:22%;top:110px;width:9px;height:9px}.theme-iseul-t .is-sq.c{left:3%;bottom:18%;background:#0094df;width:10px;height:10px}
.theme-iseul-t .bc-kicker::before{content:"";width:22px;height:2px;background:#e53e9d}
.theme-iseul-t .bc-tag{background:transparent;color:#e53e9d;border:1px solid #e53e9d;border-radius:30px}
.theme-iseul-t .bc-portrait{padding:10px;background:#fff;border:1px solid #0f162033}
.theme-iseul-t .bc-portrait::before{content:"";position:absolute;inset:18px -14px -14px 18px;background:#0094df;z-index:-1}
.theme-iseul-t .bc-rank{border-radius:50% 50% 8px 8px / 42% 42% 8px 8px;background:#fff;border:1px solid #0094df;outline:1px solid #0094df;outline-offset:6px;aspect-ratio:4/5}
.theme-iseul-t .bc-rank small{color:#e53e9d}.theme-iseul-t .bc-rank strong{color:#0f1620}
.theme-iseul-t .bc-stats dd{font-size:26px}
.theme-iseul-t .bc-skill{background:transparent;border:0;border-top:1px solid #0f162055;padding-top:16px}
.theme-iseul-t .bc-skill::after{content:"";position:absolute;right:10px;top:10px;width:8px;height:8px;background:#e53e9d}
.theme-iseul-t .bc-glyph{border-radius:0;transform:rotate(45deg) scale(.86)}.theme-iseul-t .bc-glyph img,.theme-iseul-t .bc-glyph i{transform:rotate(-45deg)}
.theme-iseul-t .bc-banner{border-bottom:4px solid #e53e9d}
.theme-iseul-t .bc-banner strong{font-style:italic}`,
  },
  // Movilidad del futuro: carbono, cortes en ángulo, velocidad y rojo VOLPE.
  volpe: {
    font: ['Power', 'Tektur-Medium'], kicker: 'PERFIL DE JUGADOR · VOLPE', motto: 'El futuro es ahora', skillTag: (s, i) => `MÓDULO ${pad(i)}`,
    deco: `<div class="bc-deco"><i class="vo-slash a"></i><i class="vo-slash b"></i><i class="vo-slash c"></i></div>`,
    css: `.theme-volpe{--bg:#0e0c0f;--fg:#f6f2f3;--accent:#ff2140;--on-accent:#fff;--muted:#9b8f93;--line:#ffffff24;--panel:#1a1417;--glyph-bg:#d90526;--glyph-fg:#fff;--banner-bg:#d90526;--banner-fg:#fff;--logo-filter:brightness(0) invert(1);--name-weight:500;--name-ls:0;--rank-weight:500;--stat-weight:500;--skill-weight:500;--motto-weight:500}
.theme-volpe .vo-slash{position:absolute;height:12px;background:#d90526;transform:skewX(-50deg)}
.theme-volpe .vo-slash.a{right:-40px;top:120px;width:45%}.theme-volpe .vo-slash.b{right:-40px;top:146px;width:30%;opacity:.55}.theme-volpe .vo-slash.c{left:-30px;bottom:200px;width:22%;height:6px;opacity:.6}
.theme-volpe .bc-id h1{font-style:italic}
.theme-volpe .bc-kicker::before{content:"";width:26px;height:8px;background:#d90526;transform:skewX(-40deg)}
.theme-volpe .bc-tag{transform:skewX(-14deg);padding:4px 16px 3px}
.theme-volpe .bc-portrait{padding:6px;background:#d90526;clip-path:polygon(0 0,calc(100% - 26px) 0,100% 26px,100% 100%,26px 100%,0 calc(100% - 26px))}
.theme-volpe .bc-portrait img{clip-path:polygon(0 0,calc(100% - 22px) 0,100% 22px,100% 100%,22px 100%,0 calc(100% - 22px))}
.theme-volpe .bc-rank{background:#d90526;clip-path:polygon(25% 3%,75% 3%,100% 50%,75% 97%,25% 97%,0 50%);padding:12% 16%}
.theme-volpe .bc-rank::before{content:"";position:absolute;inset:4%;background:#140d10;clip-path:inherit;z-index:-1}
.theme-volpe .bc-rank{isolation:isolate}.theme-volpe .bc-rank small{color:#ff6b80}
.theme-volpe .bc-skill{clip-path:polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,0 100%);border:0;border-left:4px solid #d90526}
.theme-volpe .bc-glyph{clip-path:polygon(30% 0,100% 0,70% 100%,0 100%);width:96px}
.theme-volpe .bc-banner{clip-path:polygon(0 0,100% 0,calc(100% - 30px) 100%,0 100%)}
.theme-volpe .bc-banner strong{font-style:italic}
@container(max-width:480px){.theme-volpe .bc-glyph{width:66px}}`,
  },
  // Aseguradora: la ficha es una póliza en papel crema con sello naranja y coberturas.
  holtow: {
    font: ['Serif', 'Lora-Regular'], light: true, kicker: 'PÓLIZA DE JUGADOR · HOLTOW SEGUROS', motto: 'Preparado para lo imposible', skillsLabel: 'COBERTURAS · ESPECIALIZACIONES',
    rankLabel: 'NIVEL ASEGURADO', tagPrefix: 'PÓLIZA N.º ', skillTag: (s, i) => `COBERTURA ${pad(i)}`,
    deco: `<div class="bc-deco"><i class="ho-grid"></i><i class="ho-corner a"></i><i class="ho-corner b"></i></div>`,
    css: `.theme-holtow{--bg:#f3ebdd;--fg:#2a1c12;--accent:#d95f00;--on-accent:#fff;--muted:#7a6656;--line:#2a1c1233;--panel:#fbf6ec;--glyph-bg:#f36b00;--glyph-fg:#fff;--banner-bg:#2a1c12;--banner-fg:#f3ebdd;--name-weight:400;--name-ls:-.5px;--name-case:none;--name-size:11cqi;--rank-weight:400;--stat-weight:400;--skill-weight:400;--motto-weight:400;--motto-case:none;--tag-weight:400}
.theme-holtow .ho-grid{position:absolute;inset:0;background:linear-gradient(#2a1c120d 1px,transparent 1px) 0 0/100% 28px}
.theme-holtow .ho-corner{position:absolute;width:40px;height:40px;border:2px solid #f36b00}.theme-holtow .ho-corner.a{left:10px;top:10px;border-right:0;border-bottom:0}.theme-holtow .ho-corner.b{right:10px;bottom:10px;border-left:0;border-top:0}
.theme-holtow .bc-id{border-bottom:2px solid #2a1c12;padding-bottom:16px}
.theme-holtow .bc-tag{background:transparent;color:#2a1c12;padding:0;font-size:16px;letter-spacing:1.5px;border-bottom:1px dashed #2a1c1288}
.theme-holtow .bc-portrait{padding:8px;background:#fff;border:1px solid #2a1c1244;transform:rotate(-1.5deg)}
.theme-holtow .bc-portrait::after{content:"";position:absolute;left:40%;top:-12px;width:64px;height:22px;background:#f36b0099;transform:rotate(4deg)}
.theme-holtow .bc-rank{border-radius:50%;border:3px solid #f36b00;outline:1px solid #f36b00;outline-offset:-12px;color:#d95f00;transform:rotate(-7deg);background:radial-gradient(circle,#f36b0010 0 60%,transparent 61%)}
.theme-holtow .bc-rank strong{color:#c45500}
.theme-holtow .bc-rank::after{content:"✓ VIGENTE";position:absolute;bottom:9%;font:700 10px/1 FinalsBody,Arial,sans-serif;letter-spacing:2px}
.theme-holtow .bc-stats{border-top:2px solid #2a1c12;border-bottom:2px solid #2a1c12}
.theme-holtow .bc-skill{flex-direction:row;text-align:left;align-items:center;gap:12px;padding:10px;background:transparent;border:0;border-bottom:1px dashed #2a1c1266}
.theme-holtow .bc-skills{gap:0 22px}
.theme-holtow .bc-glyph{width:52px;height:52px;border-radius:4px}
.theme-holtow .bc-skill::after{content:"✓";margin-left:auto;font:700 18px/1 Arial,sans-serif;color:#f36b00}
.theme-holtow .bc-banner{border-left:8px solid #f36b00}
@container(max-width:480px){.theme-holtow .bc-rank::after{display:none}.theme-holtow .bc-glyph{width:38px;height:38px}.theme-holtow .bc-skill{gap:8px;padding:8px 4px}.theme-holtow .bc-skill::after{font-size:13px}}`,
    skillCols: (n, mobile) => mobile ? 1 : 2,
  },
  // Sistemas de precisión: interfaz técnica gris grafito, rieles blancos y retícula roja.
  vaiiya: {
    font: ['Security', 'Jura-Medium'], kicker: 'SISTEMA · PERFIL DE JUGADOR', motto: 'Precisión. Control. Confianza.', skillsLabel: 'MÓDULOS · ESPECIALIZACIONES', rankLabel: 'OBJETIVO FIJADO',
    skillTag: (s, i) => `MOD-${pad(i)}`,
    deco: `<div class="bc-deco"><i class="va-grid"></i><i class="va-rail a"></i><i class="va-rail b"></i></div>`,
    css: `.theme-vaiiya{--bg:#17191d;--fg:#eef0f3;--accent:#ff2a4b;--on-accent:#fff;--muted:#8d939d;--line:#ffffff26;--panel:#1f2227;--glyph-bg:transparent;--glyph-fg:#fff;--banner-bg:#eef0f3;--banner-fg:#17191d;--logo-filter:brightness(0);--name-weight:500;--name-ls:3px;--rank-weight:500;--rank-ls:2px;--stat-weight:500;--skill-weight:500;--motto-weight:500;--motto-ls:2px;--tag-weight:500}
.theme-vaiiya .va-grid{position:absolute;inset:0;background:linear-gradient(90deg,#ffffff0a 1px,transparent 1px) 0 0/32px 32px,linear-gradient(#ffffff0a 1px,transparent 1px) 0 0/32px 32px}
.theme-vaiiya .va-rail{position:absolute;left:0;right:0;height:1px;background:#eef0f355}.theme-vaiiya .va-rail.a{top:96px}.theme-vaiiya .va-rail.b{bottom:150px}
.theme-vaiiya .bc-kicker::before{content:"";width:8px;height:8px;border:2px solid #ed0f35}
.theme-vaiiya .bc-tag{background:transparent;color:#ff2a4b;border:1px solid #ff2a4b;padding:3px 10px}
.theme-vaiiya .bc-portrait{padding:12px;background:linear-gradient(#ed0f35,#ed0f35) left top/22px 2px no-repeat,linear-gradient(#ed0f35,#ed0f35) left top/2px 22px no-repeat,linear-gradient(#eef0f3,#eef0f3) right bottom/22px 2px no-repeat,linear-gradient(#eef0f3,#eef0f3) right bottom/2px 22px no-repeat}
.theme-vaiiya .bc-rank{border-radius:50%;border:1px solid #eef0f366;background:radial-gradient(circle,#1f2227 0 63%,transparent 64%)}
.theme-vaiiya .bc-rank::before,.theme-vaiiya .bc-rank::after{content:"";position:absolute;background:#ed0f35}
.theme-vaiiya .bc-rank::before{left:50%;top:-4%;bottom:-4%;width:2px;margin-left:-1px;-webkit-mask:linear-gradient(#000 0 10%,transparent 10% 90%,#000 90%);mask:linear-gradient(#000 0 10%,transparent 10% 90%,#000 90%)}
.theme-vaiiya .bc-rank::after{top:50%;left:-4%;right:-4%;height:2px;margin-top:-1px;-webkit-mask:linear-gradient(90deg,#000 0 10%,transparent 10% 90%,#000 90%);mask:linear-gradient(90deg,#000 0 10%,transparent 10% 90%,#000 90%)}
.theme-vaiiya .bc-rank small{color:#ff2a4b}
.theme-vaiiya .bc-skill{border:1px solid #ffffff33;background:#1f2227}
.theme-vaiiya .bc-skill small{color:#ff2a4b}
.theme-vaiiya .bc-glyph{border:1px solid #ffffff55;border-radius:50%}
.theme-vaiiya .bc-banner{border-left:6px solid #ed0f35}`,
  },
  // Telecomunicaciones: red de nodos verde azulado, anillos de señal y la torreta ENGIMO.
  engimo: {
    font: ['Sans', 'InstrumentSans-Regular'], kicker: 'PERFIL DE JUGADOR · RED ENGIMO', motto: 'Siempre conectados', skillsLabel: 'NODOS · ESPECIALIZACIONES', rankLabel: 'SEÑAL',
    skillTag: (s, i) => `NODO ${pad(i)}`, sprite: ['../assets/sponsors/profile/engimo-signal-flux.webp', 'image/webp'],
    deco: `<div class="bc-deco"><i class="en-net"></i></div>`,
    css: `.theme-engimo{--bg:#0c1d21;--fg:#e9f6f7;--accent:#7cc3cc;--on-accent:#0c1d21;--muted:#7f9ea2;--line:#7cc3cc33;--panel:#11282d;--glyph-bg:#4d8e96;--glyph-fg:#fff;--banner-bg:#4d8e96;--banner-fg:#fff;--logo-filter:brightness(0) invert(1);--name-weight:700;--name-ls:-1.5px;--name-case:none}
.theme-engimo .en-net{position:absolute;right:0;top:0;width:60%;height:420px;background:${svg(`viewBox="0 0 300 220"><g stroke="#4d8e96" stroke-width=".8" fill="none" opacity=".55"><path d="M40 30L120 70 200 20 280 90 220 170 120 140 60 190M120 70L120 140M200 20L220 170M280 90L120 140"/></g><g fill="#7cc3cc" opacity=".8"><circle cx="40" cy="30" r="3"/><circle cx="120" cy="70" r="4"/><circle cx="200" cy="20" r="3"/><circle cx="280" cy="90" r="4"/><circle cx="220" cy="170" r="3"/><circle cx="120" cy="140" r="3"/><circle cx="60" cy="190" r="2.5"/></g><circle cx="280" cy="90" r="6" fill="#f08a3c"/>`)} right top/contain no-repeat;opacity:.7}
.theme-engimo .bc-kicker::before{content:"";width:10px;height:10px;border-radius:50%;background:#f08a3c;box-shadow:0 0 0 4px #f08a3c33}
.theme-engimo .bc-tag{border-radius:6px;background:#4d8e96;color:#fff}
.theme-engimo .bc-portrait{padding:6px;border-radius:28px 6px 28px 6px;background:#4d8e96}.theme-engimo .bc-portrait img{border-radius:23px 3px 23px 3px}
.theme-engimo .bc-rank{border-radius:50%;background:repeating-radial-gradient(circle,transparent 0 13px,#4d8e9640 13px 15px);}
.theme-engimo .bc-rank::before{content:"";position:absolute;inset:9%;border-radius:50%;background:#11282d;border:2px solid #7cc3cc;z-index:-1}
.theme-engimo .bc-rank{isolation:isolate;padding:16%}.theme-engimo .bc-rank img{width:44%}.theme-engimo .bc-rank strong{font-size:clamp(18px,4.8cqi,36px)}
.theme-engimo .bc-rank small{color:#f08a3c}
.theme-engimo .bc-skills{position:relative}
.theme-engimo .bc-skill{border-radius:40px 40px 14px 14px;background:#11282d}
.theme-engimo .bc-glyph{border-radius:50%;box-shadow:0 0 0 5px #4d8e9644}
.theme-engimo .bc-skill small{color:#f08a3c}
.theme-engimo .bc-banner{border-radius:30px 6px 30px 6px;padding-right:28%;margin-top:56px}
.theme-engimo .bc-sprite{height:160%;bottom:-6px}`,
  },
  // Energía y reactores: póster negro con arcos rojos, medio sol y celdas de combustible.
  dissun: {
    font: ['Sport', 'BigShoulders-Bold'], kicker: 'PERFIL DE JUGADOR · DISSUN ENERGÍA', motto: 'Poder en cada jugada', skillsLabel: 'CELDAS · ESPECIALIZACIONES', rankLabel: 'POTENCIA',
    skillTag: (s, i) => `CELDA ${pad(i)}`,
    deco: `<div class="bc-deco"><i class="di-arc a"></i><i class="di-arc b"></i><i class="di-band"></i></div>`,
    css: `.theme-dissun{--bg:#0a0a0b;--fg:#f7f1f2;--accent:#ff3654;--on-accent:#fff;--muted:#958a8c;--line:#ffffff24;--panel:#161112;--glyph-bg:#d21f3c;--glyph-fg:#fff;--banner-bg:#d21f3c;--banner-fg:#fff;--logo-filter:brightness(0) invert(1);--name-size:14cqi;--name-max:108px;--name-ls:0;--name-lh:.9}
.theme-dissun .di-arc{position:absolute;border-radius:50%;border:1.5px solid #d21f3c}
.theme-dissun .di-arc.a{width:620px;height:620px;right:-330px;top:-260px}.theme-dissun .di-arc.b{width:460px;height:460px;right:-260px;top:-170px;opacity:.6}
.theme-dissun .di-band{position:absolute;left:0;width:55%;top:208px;height:22px;background:#d21f3c;opacity:.85}
.theme-dissun .bc-tag{background:#fff;color:#0a0a0b}
.theme-dissun .bc-portrait{padding:6px;border:2px solid #d21f3c;border-radius:6px}
.theme-dissun .bc-rank{aspect-ratio:1/1.1;padding:12% 6% 2%;justify-content:flex-start;isolation:isolate}
.theme-dissun .bc-rank::before{content:"";position:absolute;left:11%;top:0;width:78%;aspect-ratio:1;border-radius:50%;z-index:-1;background:linear-gradient(#d21f3c 0 50%,transparent 50%),repeating-linear-gradient(transparent 0 7px,#d21f3c 7px 13px)}
.theme-dissun .bc-rank img{width:34%;margin:2% 0 0}.theme-dissun .bc-rank small{color:#fff}
.theme-dissun .bc-rank strong{margin-top:auto}
.theme-dissun .bc-rank strong{font-size:clamp(24px,7cqi,52px)}
.theme-dissun .bc-skill{border:0;border-top:4px solid #d21f3c;background:#161112;border-radius:0 0 8px 8px}
.theme-dissun .bc-skill::before{content:"";position:absolute;top:-10px;left:50%;width:30%;height:6px;margin-left:-15%;background:#d21f3c;border-radius:3px 3px 0 0}
.theme-dissun .bc-glyph{border-radius:50% 50% 0 0;width:84px;height:60px;padding-top:6px}
.theme-dissun .bc-banner{background:repeating-linear-gradient(-45deg,#d21f3c 0 18px,#b8162f 18px 36px)}
.theme-dissun .bc-skill strong{font-size:21px}
@container(max-width:480px){.theme-dissun .bc-glyph{width:60px;height:44px}.theme-dissun .bc-skill strong{font-size:16px}.theme-dissun .di-band{top:170px}}`,
  },
  // Defensa: expediente táctico, letra stencil, chapas de identificación y hexágonos.
  'alfa-acta': {
    font: ['Stencil', 'SairaStencilOne-Regular.woff2'], kicker: 'EXPEDIENTE · PERFIL DE JUGADOR', motto: 'Deja tu huella', skillsLabel: 'EQUIPO ASIGNADO · ESPECIALIZACIONES', rankLabel: 'GRADO',
    skillTag: (s, i) => `PLACA ${pad(i)}`,
    deco: `<div class="bc-deco"><i class="aa-hex"></i><i class="aa-stamp">CONFIDENCIAL</i></div>`,
    css: `.theme-alfa-acta{--bg:#16181a;--fg:#f2f0ea;--accent:#ff3a5c;--on-accent:#fff;--muted:#9a978f;--line:#ffffff26;--panel:#202326;--glyph-bg:#e70f3d;--glyph-fg:#fff;--banner-bg:#f2f0ea;--banner-fg:#16181a;--name-weight:400;--name-ls:1px;--rank-weight:400;--stat-weight:400;--skill-weight:400;--motto-weight:400;--tag-weight:400}
.theme-alfa-acta .aa-hex{position:absolute;right:-20px;top:40px;width:55%;height:360px;background:${svg(`viewBox="0 0 56 97" width="56" height="97"><path d="M28 0l28 16v32L28 64 0 48V16zM28 64v33" fill="none" stroke="#ffffff" stroke-width="1"/>`)} 0 0/42px 73px;opacity:.06}
.theme-alfa-acta .aa-stamp{position:absolute;right:20px;top:120px;padding:4px 10px;border:2px solid #e70f3d;color:#e70f3d;font:400 16px/1 Stencil,Arial,sans-serif;letter-spacing:3px;transform:rotate(8deg);opacity:.5;font-style:normal}
.theme-alfa-acta .bc-kicker::before{content:"";width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:12px solid #e70f3d}
.theme-alfa-acta .bc-tag{background:#e70f3d;letter-spacing:3px}
.theme-alfa-acta .bc-portrait{padding:6px;background:#2a2d30;border:2px solid #f2f0ea}
.theme-alfa-acta .bc-portrait::after{content:"SUJETO";position:absolute;left:-2px;bottom:-2px;padding:3px 8px;background:#f2f0ea;color:#16181a;font:400 12px/1 Stencil,Arial,sans-serif;letter-spacing:2px}
.theme-alfa-acta .bc-rank{background:#e70f3d;clip-path:polygon(50% 0,100% 88%,0 88%);justify-content:flex-end;padding:0 10% 18%;aspect-ratio:1/.92}
.theme-alfa-acta .bc-rank img{width:40%;margin:0 0 2%}.theme-alfa-acta .bc-rank small{color:#fff}
.theme-alfa-acta .bc-rank strong{font-size:clamp(18px,4.8cqi,36px)}
.theme-alfa-acta .bc-skill{border-radius:16px;background:#202326;border:2px solid #3a3d40;padding-top:22px}
.theme-alfa-acta .bc-skill::before{content:"";position:absolute;top:8px;left:50%;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#16181a;border:2px solid #5a5d60}
.theme-alfa-acta .bc-glyph{clip-path:polygon(25% 3%,75% 3%,100% 50%,75% 97%,25% 97%,0 50%);width:80px}
.theme-alfa-acta .bc-banner{border-top:6px solid #e70f3d}
.theme-alfa-acta .bc-banner .bc-sign{background:#16181a;padding:6px 8px;width:126px}
@container(max-width:480px){.theme-alfa-acta .bc-glyph{width:58px}.theme-alfa-acta .aa-stamp{display:none}.theme-alfa-acta .bc-banner .bc-sign{width:84px}}`,
  },
  // Minimalismo tecnológico: blanco, monoespaciada, líneas finas y cuartos de círculo.
  ivada: {
    font: ['Mono', 'DMMono-Regular'], light: true, kicker: 'IVADA / PERFIL DE JUGADOR', motto: 'Más allá de lo conocido', rankLabel: 'RANGO / 01', skillTag: (s, i) => `${pad(i)} /`,
    deco: `<div class="bc-deco"><i class="iv-q a"></i><i class="iv-q b"></i><i class="iv-dots"></i></div>`,
    css: `.theme-ivada{--bg:#f5f5f3;--fg:#111;--accent:#111;--on-accent:#f5f5f3;--muted:#7d7d7a;--line:#1111112e;--panel:transparent;--glyph-bg:#111;--glyph-fg:#fff;--banner-bg:#111;--banner-fg:#f5f5f3;--logo-filter:none;--name-weight:400;--name-ls:-2px;--name-case:none;--name-size:11cqi;--rank-weight:400;--rank-ls:-.5px;--stat-weight:400;--skill-weight:400;--motto-weight:400;--motto-case:none;--tag-weight:400}
.theme-ivada .iv-q{position:absolute;border:1px solid #11111140;border-radius:0 0 0 100%}
.theme-ivada .iv-q.a{right:-1px;top:-1px;width:260px;height:260px;border-top:0;border-right:0}.theme-ivada .iv-q.b{right:-1px;top:-1px;width:180px;height:180px;border-top:0;border-right:0;background:#e6e6e3}
.theme-ivada .iv-dots{position:absolute;left:0;bottom:0;width:40%;height:180px;background:radial-gradient(#11111126 1px,transparent 1.5px) 0 0/12px 12px}
.theme-ivada .bc-kicker{color:#7d7d7a;font-family:Mono,monospace;letter-spacing:1px}
.theme-ivada .bc-tag{background:transparent;color:#7d7d7a;padding:0;letter-spacing:0}
.theme-ivada .bc-portrait{padding:0;border:1px solid #111}
.theme-ivada .bc-portrait::after{content:"";position:absolute;right:-1px;bottom:-1px;width:30%;aspect-ratio:1;background:#111;border-radius:100% 0 0 0}
.theme-ivada .bc-rank{border:1px solid #111;border-radius:0 0 0 46%;align-items:flex-end;text-align:right;justify-content:space-between;padding:8%}
.theme-ivada .bc-rank img{align-self:center;width:50%}
.theme-ivada .bc-rank small{color:#7d7d7a;font-family:Mono,monospace;letter-spacing:1px}
.theme-ivada .bc-stats dt,.theme-ivada .bc-loadout h2,.theme-ivada .bc-skill small{font-family:Mono,monospace;letter-spacing:1px}
.theme-ivada .bc-hero:not(.has-portrait) .bc-stats>div{border-left:1px solid #111}
.theme-ivada .bc-skill{flex-direction:row;text-align:left;gap:12px;border:0;border-top:1px solid #111;padding:12px 0}
.theme-ivada .bc-glyph{width:46px;height:46px;border-radius:0 0 0 50%}
.theme-ivada .bc-banner{border-radius:0 0 0 40px}
.theme-ivada .bc-sign img{filter:none}
@container(max-width:480px){.theme-ivada .bc-glyph{width:34px;height:34px}.theme-ivada .bc-skill{gap:7px}}`,
    skillCols: (n, mobile) => mobile ? 2 : Math.min(Math.max(n, 2), 3),
  },
  // Agricultura del futuro: verde profundo y lima, formas de lente, semillas y cosecha.
  trentila: {
    font: ['Organic', 'BricolageGrotesque-Bold'], kicker: 'PERFIL DE JUGADOR · COSECHA TRENTILA', motto: 'Crecemos sobre lo imposible', skillsLabel: 'SEMILLAS · ESPECIALIZACIONES', rankLabel: 'COSECHA',
    skillTag: s => s.playerClass.toUpperCase(),
    deco: `<div class="bc-deco"><i class="tr-lens a"></i><i class="tr-lens b"></i><i class="tr-dots"></i></div>`,
    css: `.theme-trentila{--bg:#102012;--fg:#f1f8e2;--accent:#a7d825;--on-accent:#102012;--muted:#8fa883;--line:#a7d82533;--panel:#16301a;--glyph-bg:#a7d825;--glyph-fg:#102012;--glyph-filter:brightness(0);--banner-bg:#a7d825;--banner-fg:#102012;--logo-filter:brightness(0);--name-ls:-1.5px;--name-case:none}
.theme-trentila .tr-lens{position:absolute;border-radius:0 100% 0 100%;background:#a7d825}
.theme-trentila .tr-lens.a{right:-50px;top:70px;width:200px;height:200px;opacity:.14;transform:rotate(10deg)}.theme-trentila .tr-lens.b{right:120px;top:30px;width:70px;height:70px;opacity:.3}
.theme-trentila .tr-dots{position:absolute;left:0;top:300px;width:30%;height:220px;background:radial-gradient(#a7d82540 2px,transparent 2.5px) 0 0/16px 16px}
.theme-trentila .bc-kicker::before{content:"";width:14px;height:14px;background:#a7d825;border-radius:0 100% 0 100%}
.theme-trentila .bc-tag{border-radius:0 14px 0 14px}
.theme-trentila .bc-portrait{padding:7px;background:#a7d825;border-radius:0 48px 0 48px}.theme-trentila .bc-portrait img{border-radius:0 42px 0 42px}
.theme-trentila .bc-rank{background:#a7d825;color:#102012;border-radius:0 50% 0 50%}
.theme-trentila .bc-rank strong{color:#102012}
.theme-trentila .bc-skill{border-radius:0 34px 0 34px;border:0;background:#16301a}
.theme-trentila .bc-glyph{border-radius:50%}
.theme-trentila .bc-skill small{color:#a7d825}
.theme-trentila .bc-banner{border-radius:0 40px 0 40px;border-right:10px solid #779f13}`,
  },
  // Turismo espacial (Galaxy Estates): noche azul, estrellas, órbitas y el rango como planeta.
  cometa: {
    font: ['Orbit', 'CrimsonPro-Regular'], kicker: 'PERFIL DE JUGADOR · COMETA GALAXY ESTATES', motto: 'Haz que brille tu juego', skillsLabel: 'CONSTELACIÓN · ESPECIALIZACIONES', rankLabel: 'ÓRBITA',
    skillTag: (s, i) => `ESTRELLA ${pad(i)}`,
    deco: `<div class="bc-deco"><i class="co-stars"></i><i class="co-orbit a"></i><i class="co-orbit b"></i></div>`,
    css: `.theme-cometa{--bg:#0b1030;--fg:#fbf1e1;--accent:#ff9a1f;--on-accent:#0b1030;--muted:#9aa0c0;--line:#ffffff26;--panel:#121a45;--glyph-bg:#ff8a00;--glyph-fg:#0b1030;--glyph-filter:brightness(0);--banner-bg:#ff8a00;--banner-fg:#0b1030;--name-weight:400;--name-ls:0;--name-case:none;--name-size:13cqi;--name-max:100px;--rank-weight:400;--stat-weight:400;--skill-weight:400;--motto-weight:400;--motto-case:none;--tag-weight:400}
.theme-cometa .co-stars{position:absolute;inset:0;background:radial-gradient(#fff 1px,transparent 1.5px) 0 0/97px 89px,radial-gradient(#ffd9a0 1px,transparent 1.6px) 40px 30px/151px 131px,radial-gradient(#ffffff99 .8px,transparent 1.2px) 20px 60px/53px 61px}
.theme-cometa .co-orbit{position:absolute;border:1px solid #ff8a0066;border-radius:50%;transform:rotate(-18deg)}
.theme-cometa .co-orbit.a{right:-160px;top:-40px;width:520px;height:220px}.theme-cometa .co-orbit.b{right:-90px;top:10px;width:360px;height:140px;border-color:#ffffff33}
.theme-cometa .bc-id h1{font-style:italic}
.theme-cometa .bc-kicker::before{content:"✦";color:#ff8a00;font-size:14px}
.theme-cometa .bc-tag{border-radius:30px;background:transparent;color:#ff9a1f;border:1px solid #ff9a1f}
.theme-cometa .bc-portrait{padding:6px;border-radius:200px 200px 16px 16px;background:linear-gradient(#ff8a00,#ff8a00)}
.theme-cometa .bc-portrait img{border-radius:200px 200px 12px 12px}
.theme-cometa .bc-rank{isolation:isolate;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffb04d,#ff8a00 55%,#c95f00);color:#0b1030;width:86%}
.theme-cometa .bc-rank::after{content:"";position:absolute;left:-16%;right:-16%;top:38%;height:28%;border:2px solid #fbf1e1aa;border-radius:50%;transform:rotate(-16deg);z-index:-1}
.theme-cometa .bc-rank strong{color:#0b1030}
.theme-cometa .bc-skill{border-radius:16px;background:#121a45}
.theme-cometa .bc-glyph{border-radius:50%;box-shadow:0 0 0 6px #ff8a0022,0 0 0 12px #ff8a0011}
.theme-cometa .bc-skill strong{font-size:20px}
.theme-cometa .bc-banner{border-radius:60px}
.theme-cometa .bc-sign img{filter:none}
@container(max-width:480px){.theme-cometa .bc-skill strong{font-size:16px}}`,
  },
  // Medios y vigilancia: terminal negra, monoespaciada, líneas de barrido, censura y glitch.
  cns: {
    font: ['Code', 'GeistMono-Bold'], kicker: '> CNS // ARCHIVO DE JUGADOR', motto: 'La verdad tras los muros', skillsLabel: 'ARCHIVOS · ESPECIALIZACIONES', rankLabel: 'NIVEL DE ACCESO',
    skillTag: (s, i) => `ARCHIVO_${pad(i)}`,
    deco: `<div class="bc-deco"><i class="cn-scan"></i><i class="cn-bars"></i></div>`,
    css: `.theme-cns{--bg:#05080b;--fg:#d9f1ff;--accent:#2fb2ff;--on-accent:#05080b;--muted:#5f7f93;--line:#009dff33;--panel:#08131c;--glyph-bg:transparent;--glyph-fg:#2fb2ff;--banner-bg:#08131c;--banner-fg:#2fb2ff;--logo-filter:brightness(1.9) saturate(1.3);--name-ls:-1px;--name-case:none;--name-size:10.5cqi}
.theme-cns .cn-scan{position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 2px,#009dff0d 2px 4px)}
.theme-cns .cn-bars{position:absolute;right:26px;top:96px;width:120px;height:10px;background:linear-gradient(90deg,#ff2f6d 0 20%,#ffd23f 20% 40%,#3dff9a 40% 60%,#2fb2ff 60% 80%,#b45cff 80%);opacity:.75}
.theme-cns .bc-id h1{text-shadow:3px 0 #ff2f6d99,-3px 0 #2fb2ff99}
.theme-cns .bc-kicker{font-family:Code,monospace;letter-spacing:1px}
.theme-cns .bc-tag{background:#d9f1ff;color:#05080b;font-family:Code,monospace}
.theme-cns .bc-tag::after{content:"██████";margin-left:10px;color:#05080b;letter-spacing:-2px}
.theme-cns .bc-portrait{padding:10px;border:1px dashed #009dff88}
.theme-cns .bc-portrait::after{content:"REC ●";position:absolute;right:16px;top:16px;padding:3px 6px;background:#05080bcc;color:#ff2f6d;font:700 11px/1 Code,monospace}
.theme-cns .bc-portrait img{filter:contrast(1.05)}
.theme-cns .bc-rank{border:1px solid #009dff;background:#08131c}
.theme-cns .bc-rank::before{content:"";position:absolute;inset:8px;border:2px solid transparent;border-image:linear-gradient(90deg,#2fb2ff 0 18%,transparent 18% 82%,#2fb2ff 82%) 1}
.theme-cns .bc-rank small,.theme-cns .bc-stats dt,.theme-cns .bc-loadout h2,.theme-cns .bc-skill small{font-family:Code,monospace;letter-spacing:.5px}
.theme-cns .bc-rank strong{color:#2fb2ff}
.theme-cns .bc-skill{flex-direction:row;text-align:left;gap:12px;border:1px solid #009dff44;background:#08131c;padding:10px 12px}
.theme-cns .bc-skill::before{content:">";font:700 18px/1 Code,monospace;color:#2fb2ff}
.theme-cns .bc-glyph{width:50px;height:50px;border:1px solid #2fb2ff}
.theme-cns .bc-glyph img{filter:drop-shadow(2px 0 #ff2f6d) drop-shadow(-2px 0 #2fb2ff)}
.theme-cns .bc-skill strong{font-size:16px}
.theme-cns .bc-banner{border:1px solid #009dff;border-left:6px solid #009dff}.theme-cns .bc-banner strong{font-family:Code,monospace}
@container(max-width:480px){.theme-cns .bc-glyph{width:36px;height:36px}.theme-cns .bc-skill{gap:7px;padding:8px}.theme-cns .bc-skill::before{display:none}.theme-cns .bc-skill strong{font-size:13px}.theme-cns .cn-bars{display:none}.theme-cns .bc-tag::after{display:none}}`,
    skillCols: (n, mobile) => mobile ? 1 : 2,
  },
};

function render(id, data, width) {
  const t = themes[id], sponsor = getSponsor(id), logo = sponsorLogo(id);
  const [name, tag] = splitTag(data.embarkId), portrait = cardURI(data.cardImageData), badge = rankIcon(data.rank);
  const skills = specializations.filter(s => (data.specializationIds ?? []).includes(s.id)), mobile = width < 500;
  const cols = t.skillCols ? t.skillCols(skills.length, mobile) : mobile ? (skills.length > 4 ? 3 : Math.min(Math.max(skills.length, 2), 3)) : Math.min(Math.max(skills.length, 3), 4);
  const sprite = t.sprite ? asset(...t.sprite) : null, vex = vexLogo(), finals = finalsLogo();
  const skillHTML = skills.length ? skills.map((s, i) => {
    const glyph = specializationGlyph(s.id);
    return `<div class="bc-skill"><span class="bc-glyph">${glyph ? `<img src="${glyph}" alt="" decoding="sync">` : '<i aria-hidden="true">◎</i>'}</span><span class="bc-skill-text"><small>${escapeHTML((t.skillTag ?? (x => x.playerClass.toUpperCase()))(s, i))}</small><strong>${escapeHTML(s.label)}</strong></span></div>`;
  }).join('') : `<div class="bc-skill bc-empty"><strong>${escapeHTML(data.legacySpecialization || 'Selección pendiente')}</strong></div>`;
  const stats = `<dl class="bc-stats"><div><dt>RS ACTUAL</dt><dd>${fmt(currentRS(data))}</dd></div><div><dt>RÉCORD RS</dt><dd>${fmt(recordRS(data))}</dd></div><div><dt>CLASE</dt><dd>${escapeHTML(data.playerClass || 'Pendiente')}</dd></div></dl>`;
  const note = data.needsCompletion ? 'Completa tus especializaciones para encontrar equipo' : '';
  return `<!doctype html><html lang="es"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:"><style>${finalsFontCSS()}${font(...t.font)}
.bc{--display:${t.font[0]};--cols:${cols}}${baseCSS(width)}${t.css}</style>
<main lang="es" class="canvas profile-card theme-${id} bc${t.light ? ' light' : ''}">${t.deco ?? ''}
<header class="bc-top">${vex ? `<span class="bc-vex"><span class="bc-vex-mark"><img src="${vex}" alt="" decoding="sync"></span><b>VEX LATAM SQUAD</b></span>` : '<b>VEX LATAM SQUAD</b>'}${finals ? `<span class="bc-finals"><img src="${finals}" alt="" decoding="sync"><b>THE<br>FINALS</b></span>` : '<b>THE FINALS</b>'}</header>
<section class="bc-id"><span class="bc-kicker">${escapeHTML(t.kicker)}</span><h1 class="fit-name">${escapeHTML(name)}</h1>${tag ? `<span class="bc-tag">${escapeHTML((t.tagPrefix ?? '') + tag)}</span>` : ''}${note ? `<p class="bc-note">${escapeHTML(note)}</p>` : ''}</section>
<section class="bc-hero${portrait ? ' has-portrait' : ''}">${portrait ? `<figure class="bc-portrait"><img src="${portrait}" alt="Tarjeta del juego de ${escapeHTML(data.embarkId)}" decoding="sync"></figure>` : ''}<div class="bc-rank"><small>${escapeHTML(t.rankLabel ?? 'RANGO')}</small>${badge ? `<img src="${badge}" alt="Insignia de ${escapeHTML(data.rank)}" decoding="sync">` : '<span class="bc-no-rank" aria-hidden="true">—</span>'}<strong>${escapeHTML(data.rank || 'Sin rango')}</strong></div>${portrait ? '' : stats}</section>
${portrait ? stats : ''}<section class="bc-loadout"><h2>${escapeHTML(t.skillsLabel ?? 'ESPECIALIZACIONES')}</h2><div class="bc-skills">${skillHTML}</div></section>
<footer class="bc-banner"><span class="bc-sign">${logo ? `<img src="${logo}" alt="${sponsor.label}" decoding="sync">` : escapeHTML(sponsor.label)}</span><strong>${escapeHTML(t.motto)}</strong>${sprite ? `<img class="bc-sprite" src="${sprite}" alt="" decoding="sync">` : ''}</footer>
<div class="bc-foot"><span>VEX LATAM SQUAD · ${escapeHTML(sponsor.label)}</span><span>THE FINALS</span></div></main></html>`;
}

export const brandProfileDesigns = Object.fromEntries(Object.keys(themes).map(id => [id, (data, width) => render(id, data, width)]));
