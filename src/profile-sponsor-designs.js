import { readFileSync } from 'node:fs';

// Temas de perfil por patrocinador. Cada uno conserva la misma estructura de la ficha
// (retrato, nombre, rango, RS, clase y especializaciones) y cambia su lenguaje visual.
// Las superficies de lectura son planas; los motivos viven en el fondo y en pseudoelementos.

const fontFiles = { Sport: 'BigShoulders-Bold' };
const fontCache = new Map();
function font(name) {
  if (!fontCache.has(name)) {
    try {
      const data = readFileSync(new URL(`../assets/fonts/sponsor-cards/${fontFiles[name]}.ttf`, import.meta.url)).toString('base64');
      fontCache.set(name, `@font-face{font-family:${name};src:url(data:font/ttf;base64,${data})}`);
    } catch { fontCache.set(name, ''); } // Sin la fuente queda FinalsDisplay.
  }
  return fontCache.get(name);
}
const svgURI = svg => `url("data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}")`;

// OSPUZE · bebida energética: lata amarilla, tinta negra, estallido, burbujas y pulso.
const ink = '#171714', can = '#f8bc2c';
const burst = (() => {
  const points = Array.from({ length: 32 }, (_, n) => {
    const r = n % 2 ? 36 : 50, a = (n / 32) * Math.PI * 2 - Math.PI / 2;
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
  return svgURI(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><polygon points="${points}" fill="${ink}"/></svg>`);
})();
const pulse = svgURI(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 40" preserveAspectRatio="none"><path d="M0 22H70l8-14 10 28 12-34 10 30 7-10h123" fill="none" stroke="${can}" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`);
const ring = (x, y, r, w = 3) => `radial-gradient(circle at ${x} ${y},transparent ${r}px,${ink} ${r + .5}px ${r + w}px,transparent ${r + w + .5}px)`;

const ospuze = () => `
${font('Sport')}
.profile-card.theme-ospuze{--accent:${ink};--ink:${ink};--can:${can};color:${ink};border:0;border-top:0;
 background:${[ring('97%', '42%', 17), ring('94%', '27%', 6, 2.5), ring('88%', '73%', 7, 2.5)].join(',')},
 repeating-linear-gradient(-58deg,transparent 0 26px,#0000000d 26px 28px),${can}}
.profile-card.theme-ospuze::before,.profile-card.theme-ospuze::after{display:none}
.theme-ospuze header{background:${can};border-bottom:3px solid ${ink};border-radius:0}
.theme-ospuze .brand-name,.theme-ospuze .finals-lockup>span{color:${ink}}
.theme-ospuze .brand-name small{color:#3d3219}
.theme-ospuze .vex-mark img{filter:invert(1);mix-blend-mode:multiply}
.theme-ospuze .finals-lockup{background:${can}}.theme-ospuze .finals-lockup .finals-logo{filter:brightness(0)}
.theme-ospuze .profile-details,.theme-ospuze .profile-heading,.theme-ospuze .rank,.theme-ospuze .rs-metrics,.theme-ospuze .loadout{background:transparent}
.theme-ospuze .portrait{z-index:0;padding:0;border:5px solid ${ink};border-radius:0 0 26px 0;background:${ink};transform:rotate(-2.5deg);margin:14px 4px 0 10px}
.theme-ospuze .portrait::before{display:none}
.theme-ospuze .portrait::after{content:"";position:absolute;left:-22%;top:-12%;width:78%;aspect-ratio:1;z-index:-1;background:${burst} center/contain no-repeat;transform:rotate(9deg)}
.theme-ospuze .profile-details{position:relative;z-index:1}
.theme-ospuze .portrait img{border-radius:0 0 21px 0}
.theme-ospuze .profile-heading{border-bottom:0;padding-bottom:6px;margin-bottom:10px}
.theme-ospuze .profile-heading::before{content:"PERFIL DE JUGADOR";display:inline-block;margin-bottom:8px;padding:4px 8px 3px;background:${ink};color:${can};font:11px/1.2 FinalsBody,Arial,sans-serif;letter-spacing:2px;transform:skew(-8deg)}
.theme-ospuze .profile-heading h1{font-family:Sport,FinalsDisplay,'Arial Narrow',sans-serif;font-weight:700;text-transform:uppercase;font-size:clamp(40px,8.6cqi,66px);line-height:.9;letter-spacing:-.5px;transform:skew(-6deg);transform-origin:left bottom;color:${ink};white-space:nowrap;overflow:hidden;padding-right:6px}
.theme-ospuze .profile-heading .subtitle{color:#3d3219}
.theme-ospuze .rank{width:fit-content;max-width:100%;gap:8px;padding:4px 16px 4px 6px;background:${ink};border-radius:0 22px 22px 0}
.theme-ospuze .rank h2{color:#fff;font-size:24px}.theme-ospuze .rank-badge{width:46px;height:46px}
.theme-ospuze .rs-metrics{margin-bottom:14px}
.theme-ospuze .rs-metrics dt{color:#3d3219;font-weight:700}
.theme-ospuze .rs-metrics dd{font-family:Sport,FinalsDisplay,sans-serif;font-weight:700;font-style:normal;color:${ink};transform:skew(-6deg);transform-origin:left bottom;font-size:clamp(60px,14cqi,104px);line-height:.92}
.theme-ospuze .rs-metrics>div+div{display:none}
.theme-ospuze .rs-charge{display:block;margin:0 0 16px}
.theme-ospuze .rs-charge .charge-meter{position:relative;height:24px;padding:3px;border:3px solid ${ink};border-radius:4px 12px 12px 4px;background:${can}}
.theme-ospuze .rs-charge .charge-meter::after{content:"";position:absolute;right:-9px;top:50%;width:5px;height:10px;margin-top:-5px;background:${ink};border-radius:0 2px 2px 0}
.theme-ospuze .rs-charge .charge-fill{height:100%;background:repeating-linear-gradient(90deg,${ink} 0 calc(10% - 3px),transparent calc(10% - 3px) 10%);clip-path:inset(0 calc(100% - var(--charge)) 0 0)}
.theme-ospuze .rs-charge .charge-label{display:flex;justify-content:space-between;gap:8px;margin-top:7px;font:11px/1.3 FinalsBody,Arial,sans-serif;letter-spacing:1.3px;color:#3d3219;font-weight:700}
.theme-ospuze .rs-charge .charge-label b{font:20px/1 FinalsDisplay,Arial,sans-serif;letter-spacing:0;color:${ink}}
.theme-ospuze .loadout{border-top:3px solid ${ink};padding-top:13px}
.theme-ospuze .class-icon{background:${ink};color:${can};border-radius:50%;width:32px;height:32px;font-size:20px;display:flex;align-items:center;justify-content:center}
.theme-ospuze .eyebrow,.theme-ospuze .loadout section>.eyebrow{color:#3d3219;font-weight:700}
.theme-ospuze .class h3{color:${ink}}
.theme-ospuze .skill-frame{background:${ink};border:2px solid ${ink};border-bottom:2px solid ${ink};border-radius:50%;padding:5px}
.theme-ospuze .skill-frame img{border-radius:50%;object-fit:cover}
.theme-ospuze .skill-fallback{color:${can}}
.theme-ospuze .chip{background:${ink};color:${can};border:0;border-radius:14px}
.theme-ospuze .sponsor-banner{position:relative;overflow:hidden;background:${ink};color:${can};border:0;border-radius:0 34px 0 0;clip-path:none;margin-top:22px;padding:12px 18px;min-height:72px}
.theme-ospuze .sponsor-banner::after{content:"";position:absolute;right:16px;top:50%;width:34%;height:36px;margin-top:-18px;background:${pulse} center/100% 100% no-repeat;opacity:.9}
.theme-ospuze .sponsor-sign{width:104px;height:48px;background:transparent;padding:0}
.theme-ospuze .sponsor-caption{border-left:2px solid ${can};position:relative;z-index:1}
.theme-ospuze .sponsor-caption strong{font-family:Sport,FinalsDisplay,sans-serif;font-weight:700;font-size:30px;letter-spacing:.5px;transform:skew(-6deg);color:${can}}
.theme-ospuze footer{color:${ink};font-weight:700}.theme-ospuze footer>span{background:${can}}
.theme-ospuze .profile-layout:not(.has-portrait){grid-template-columns:minmax(0,.85fr) minmax(0,1.5fr);align-items:center}
.theme-ospuze .profile-layout:not(.has-portrait) .profile-details{display:flex;padding:2px 0 0}
.theme-ospuze .profile-layout:not(.has-portrait) .profile-heading{margin:0 0 10px}
.theme-ospuze .profile-layout:not(.has-portrait) .rank{margin:0 0 12px;align-self:flex-start}
.theme-ospuze .profile-layout:not(.has-portrait) .rs-metrics{margin:0 0 14px}
.theme-ospuze .profile-layout:not(.has-portrait) .loadout{margin:0}
.theme-ospuze .portrait-empty{display:grid;place-items:center;position:relative;z-index:0;width:100%;aspect-ratio:1;margin-left:-6%;background:${burst} center/contain no-repeat;transform:rotate(-8deg)}
.theme-ospuze .portrait-empty span{display:grid;place-items:center;width:58%;aspect-ratio:1;border-radius:50%;background:#3a3a33;border:7px solid ${can};outline:4px solid ${ink};color:${can};font:700 clamp(44px,10cqi,76px)/1 Sport,FinalsDisplay,sans-serif;transform:rotate(8deg) skew(-6deg)}
.theme-ospuze .portrait-empty::after{content:"";position:absolute;right:2%;bottom:6%;width:15%;aspect-ratio:1;border:3px solid ${ink};border-radius:50%}
@container(max-width:480px){
 .theme-ospuze .portrait{margin:10px 2px 0 6px;border-width:4px;border-radius:0 0 18px 0}
 .theme-ospuze .profile-heading,.theme-ospuze .rank,.theme-ospuze .rs-metrics,.theme-ospuze .loadout{background:transparent}
 .theme-ospuze .rank{background:${ink};padding:3px 12px 3px 4px}
 .theme-ospuze .rank h2{font-size:20px}.theme-ospuze .rank-badge{width:34px;height:34px}
 .theme-ospuze .profile-heading::before{font-size:9px;letter-spacing:1.2px;margin-bottom:6px}
 .theme-ospuze .profile-heading h1{font-size:clamp(28px,9.5cqi,40px)}
 .theme-ospuze .rs-metrics dd{font-size:clamp(46px,16cqi,66px);margin-bottom:0}
 .theme-ospuze .rs-charge{grid-column:1/-1;margin:2px 6px 0 0}
 .theme-ospuze .loadout{padding:12px 0 0}
 .theme-ospuze .sponsor-banner::after{display:none}
 .theme-ospuze .profile-layout:not(.has-portrait){grid-template-columns:minmax(0,.82fr) minmax(0,1fr);align-items:start}
 .theme-ospuze .profile-layout:not(.has-portrait) .profile-details{display:contents}
 .theme-ospuze .portrait-empty{grid-column:1;grid-row:1 / 4;align-self:center;margin:0 0 0 -8%}
 .theme-ospuze .portrait-empty span{border-width:5px;outline-width:3px;font-size:clamp(34px,12cqi,48px)}
 .theme-ospuze .profile-layout:not(.has-portrait) .profile-heading{grid-column:2;grid-row:1;margin:0}
 .theme-ospuze .profile-layout:not(.has-portrait) .rank{grid-column:2;grid-row:2;margin:0;align-self:start}
 .theme-ospuze .profile-layout:not(.has-portrait) .rs-metrics{grid-column:2;grid-row:3;margin:0}
 .theme-ospuze .sponsor-sign{width:74px;height:38px}
 .theme-ospuze .sponsor-caption strong{font-size:24px}
}
`;

const designs = { ospuze };
export const hasProfileDesign = id => Object.hasOwn(designs, id);
export const profileSponsorCSS = id => hasProfileDesign(id) ? designs[id]() : '';
