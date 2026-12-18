// 🎬 CANLI SAHNELER (15.12.2026 Throw): çiftlik (ev, ahır, ağıl, kümes, köpek kulübesi, tarla), Türkiye haritası (tır/otobüs), petrol istasyonu
// Sadece görüntü: bütün bilgiler oyuncunun kaydından gelir. Çizimler SVG, dışarıdan dosya istemez.
K.sahne = (() => {
  const { V, $, $$, esc, kisa } = K;
  // aynı hayvan her çizimde aynı yerde dursun diye sabit "rastgele"
  const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const onceki = {};   // yeni gelen hayvanı ve petrolü canlandırmak için son görülen sayılar

  // ===================================================== HAYVANLAR
  const INEK = {
    yerli: { g: '#2b2320', k: '#171210', b: '#8d7468', boynuz: 1 },
    simental: { g: '#b5672f', k: '#8a4a1f', b: '#f0cdb4', yuz: '#fff4e8', leke: '#fff4e8' },
    montofon: { g: '#8c6f55', k: '#5f4a38', b: '#e2d3c2' },
    jersey: { g: '#c98f55', k: '#8e5f33', b: '#3a2a20' },
    holstein: { g: '#f6f5f1', k: '#1b1b1d', b: '#eab5a8', leke: '#1b1b1d' },
  };
  function inek(id, i) {
    const p = INEK[id] || INEK.yerli, g = (-rnd(i + 1) * 4).toFixed(2);
    const bacak = (x, c) => `<g class="bacak" style="animation-delay:${(x % 7) * -.13}s"><path d="M${x} 54h9l-1 24h-7z" fill="${c}"/><rect x="${x}" y="76" width="8" height="4.5" rx="1" fill="#2a211c"/></g>`;
    return `<g class="inek"><ellipse cx="66" cy="81" rx="46" ry="5" fill="#000" opacity=".28"/>
      ${bacak(44, p.k)}${bacak(94, p.k)}
      <path class="kuyruk" style="animation-delay:${g}s" d="M108 32c9 5 6 20 8 30" fill="none" stroke="${p.k}" stroke-width="3" stroke-linecap="round"/>
      <path d="M30 30C42 21 92 22 106 29c8 5 8 24 0 30-14 7-58 7-70 0-9-6-11-22-6-29z" fill="${p.g}"/>
      ${p.leke ? `<path d="M52 24c10-2 20 0 22 8s-6 15-15 13-16-18-7-21zM88 27c8-1 16 2 18 8 1 8-5 14-12 11-7-2-13-17-6-19zM70 56c6-5 15-4 18 2-5 4-14 5-18 4z" fill="${p.leke}"/>` : ''}
      <path d="M32 50c16 9 58 9 76 0-1 5-2 8-5 10-14 6-54 6-66 0-3-3-5-6-5-10z" fill="#000" opacity=".16"/><path d="M36 28c16-5 48-5 66 0" stroke="#fff" stroke-width="3" opacity=".16" fill="none"/>
      <path d="M84 60c2 7 12 7 14-1z" fill="#e8a9a0"/>${bacak(36, p.g)}${bacak(86, p.g)}
      <g class="kafa" style="animation-delay:${g}s"><path d="M42 27 22 15 12 36l22 17z" fill="${p.g}"/><path d="M29 17l8-5 2 5-8 5z" fill="${p.k}"/>
        ${p.boynuz ? '<path d="M20 11c-1-5 1-8 4-10 0 4 1 7 1 10z" fill="#e6dcc6"/>' : ''}
        <path d="M27 11C18 8 10 15 5 28c-3 8 2 14 9 12 6-2 13-9 16-17 1-5 0-10-3-12z" fill="${p.yuz || p.g}"/><ellipse cx="8" cy="34" rx="7" ry="5.6" transform="rotate(-25 8 34)" fill="${p.b}"/>
        <circle cx="5" cy="33" r="1.1" fill="#3b2723"/><circle cx="17" cy="20" r="2.1" fill="#111"/><circle cx="16.4" cy="19.3" r=".7" fill="#fff"/><rect x="24" y="17" width="6" height="5" rx="1" fill="#ffc83d"/></g></g>`;
  }
  function koyun(id, i) {
    const m = id === 'merinos', y = m ? '#f4efe4' : '#d8c3a0', kf = m ? '#2d2a2a' : '#6f4e37', g = (-rnd(i + 40) * 4).toFixed(2);
    const tuy = [[30, 30, 13], [42, 23, 13], [56, 22, 13], [69, 27, 13], [74, 38, 12], [64, 46, 13], [50, 48, 13], [36, 45, 13], [50, 35, 18]];
    return `<g class="koyun"><ellipse cx="50" cy="70" rx="32" ry="4" fill="#000" opacity=".25"/>${[34, 42, 60, 68].map(x => `<rect class="bacak" x="${x}" y="52" width="5" height="18" rx="2" fill="${kf}"/>`).join('')}
      ${tuy.map(([x, yy, r]) => `<circle cx="${x}" cy="${yy}" r="${r}" fill="${y}"/>`).join('')}<path d="M24 46c12 14 44 16 60-4-2 14-14 20-30 20s-27-5-30-16z" fill="#000" opacity=".12"/>
      ${[[38, 28], [52, 27], [64, 33], [46, 40], [58, 44]].map(([x, yy]) => `<path d="M${x - 4} ${yy}c2-4 7-4 8 0" stroke="#000" stroke-width="1.2" opacity=".13" fill="none"/>`).join('')}
      <g class="kafa" style="animation-delay:${g}s"><path d="M28 18c-8-3-16 3-18 13-1 6 4 9 9 7 6-2 12-8 13-13z" fill="${kf}"/><ellipse cx="29" cy="20" rx="7" ry="3" transform="rotate(25 29 20)" fill="${kf}"/><circle cx="26" cy="16" r="6" fill="${y}"/><circle cx="18" cy="25" r="1.7" fill="#fff"/><circle cx="17.6" cy="25.2" r="1" fill="#000"/></g></g>`;
  }
  const TAVUK = { koy: ['#a9532a', '#6e2f16'], leghorn: ['#fbfaf5', '#d9d5c8'], ataks: ['#8a3a1c', '#1d1a1a'], brahma: ['#ece7da', '#2b2b2b'] };
  function tavuk(id, i) {
    const [g, k] = TAVUK[id] || TAVUK.koy;
    return `<g class="tavuk"><ellipse cx="20" cy="37" rx="11" ry="2" fill="#000" opacity=".25"/><path d="M18 30v7m6-7v7m-9 0h5m3 0h5" stroke="#e29a2d" stroke-width="1.6"/>
      <path d="M30 14c6-5 8-2 8 4-1 8-7 14-16 14S8 27 8 20c0-3 2-5 5-5 6 1 11 3 17-1z" fill="${g}"/><path d="M32 12c5-4 8 0 6 6-3 1-6-1-6-6z" fill="${k}"/><path d="M16 20c4-2 11-1 13 3-3 5-10 5-13-3z" fill="${k}" opacity=".55"/>
      <g class="gaga" style="animation-delay:${(-rnd(i + 90) * 3).toFixed(2)}s"><path d="M8 22c-1-6 0-12 4-13s7 4 6 10z" fill="${g}"/><path d="M8 9c0-4 2-4 3-2 1-3 3-3 4 1l-1 2H9z" fill="#e0312d"/><path d="M8 12l-5 2 5 2z" fill="#f2a93b"/><circle cx="11" cy="12" r="1.1" fill="#111"/><path d="M8 16c-2 1-2 4 0 4s2-3 0-4z" fill="#e0312d"/></g></g>`;
  }
  const KOPEK = { coban: { g: '#3a3029', k: '#1f1a17', a: '#b07b45' }, akbas: { g: '#f5f1e8', k: '#ddd5c4', a: '#fffdf7' }, kangal: { g: '#d3a56b', k: '#a97b46', a: '#ecd2a8', maske: '#2a211b' } };
  function kopek(id) {
    const p = KOPEK[id] || KOPEK.kangal;
    return `<g class="kopek"><ellipse cx="52" cy="74" rx="38" ry="5" fill="#000" opacity=".28"/>
      <path class="sallar" d="M82 36c10-4 14-14 8-20-4-3-8 1-5 4 3 4-1 9-8 9z" fill="${p.g}"/>
      <path d="M36 48h8l-1 25h-7zM74 46h9l-2 27h-7z" fill="${p.k}"/><path d="M28 32c12-6 42-8 54-1 8 5 8 18 2 24-12 3-32 1-44 0-10-1-16-18-12-23z" fill="${p.g}"/><path d="M34 52c14 5 38 4 50-3-1 4-1 5-3 7-12 3-32 1-42 0z" fill="#000" opacity=".15"/>
      <path d="M28 46h9l-2 27h-7zM66 50h9l-2 23h-7z" fill="${p.g}"/><path d="M27 70h9v4h-11zM65 70h9v4H63z" fill="${p.a}"/>
      <g class="kafa"><path d="M40 30 30 14 14 18l6 24 14 8z" fill="${p.g}"/><path d="M33 8C22 4 12 9 9 19l-8 5c-2 4 1 8 6 8 10 1 19-2 24-9 4-5 5-12 2-15z" fill="${p.g}"/><path d="M11 18l-10 6c-2 4 1 8 6 8 6 0 10-1 12-4z" fill="${p.maske || p.a}"/>
        <ellipse cx="2.5" cy="25" rx="2.8" ry="2.2" fill="#0d0b0a"/><path class="dil" d="M8 31c1 5 5 5 5 0z" fill="#ef7b84"/><path d="M28 8c8 0 11 8 8 16-5 0-9-5-10-12z" fill="${p.maske || p.k}"/><circle cx="17" cy="16" r="2" fill="#140e0a"/><circle cx="16.4" cy="15.4" r=".7" fill="#fff"/>
        <path d="M17 34l19-8 3 5-19 9z" fill="#c62828"/><circle cx="24" cy="37" r="2.4" fill="#ffd54a"/></g></g>`;
  }

  // ===================================================== ÇİFTLİK
  const TANIM = `<defs>
    <linearGradient id="sGok" x2="0" y2="1"><stop offset="0" stop-color="#4b9be0"/><stop offset=".6" stop-color="#a9d7f5"/><stop offset="1" stop-color="#fbe9c8"/></linearGradient>
    <linearGradient id="sCim" x2="0" y2="1"><stop offset="0" stop-color="#8fbf57"/><stop offset=".45" stop-color="#6a9f3f"/><stop offset="1" stop-color="#3f6d27"/></linearGradient>
    <linearGradient id="sGolge" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
    <linearGradient id="sSacak" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="sCam" x2="1" y2="1"><stop offset="0" stop-color="#cfe9f7"/><stop offset=".5" stop-color="#6d9dbb"/><stop offset="1" stop-color="#3f6782"/></linearGradient>
    <linearGradient id="sIc" x2="0" y2="1"><stop offset="0" stop-color="#21140c"/><stop offset="1" stop-color="#5a3b22"/></linearGradient>
    <radialGradient id="sGunes"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#ffe27a"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient>
    <pattern id="pKiremit" width="16" height="11" patternUnits="userSpaceOnUse"><rect width="16" height="11" fill="#a5482f"/><path d="M0 0c0 9 8 9 8 0 0 9 8 9 8 0v11H0z" fill="#bd5a3b"/><path d="M0 10.5h16" stroke="#6f2a1b" stroke-width="1.2"/></pattern>
    <pattern id="pArduvaz" width="18" height="10" patternUnits="userSpaceOnUse"><rect width="18" height="10" fill="#46505b"/><path d="M0 9.5h18M0 0v5M9 5v5" stroke="#2b333b" stroke-width="1.2"/><path d="M1 1h16" stroke="#66727f" stroke-width=".8"/></pattern>
    <pattern id="pAhsap" width="60" height="9" patternUnits="userSpaceOnUse"><rect width="60" height="9" fill="#e8dcc6"/><path d="M0 8.4h60" stroke="#b7a68a" stroke-width="1.3"/></pattern>
    <pattern id="pKirmizi" width="15" height="60" patternUnits="userSpaceOnUse"><rect width="15" height="60" fill="#963024"/><path d="M14.3 0v60" stroke="#64190f" stroke-width="1.6"/><path d="M4 0v60" stroke="#ab4333" stroke-width="1"/></pattern>
    <pattern id="pTas" width="46" height="26" patternUnits="userSpaceOnUse"><rect width="46" height="26" fill="#79736a"/><rect x="1" y="1" width="20" height="11" rx="3" fill="#a59d90"/><rect x="23" y="1" width="22" height="11" rx="3" fill="#928a7d"/><rect x="-10" y="14" width="21" height="11" rx="3" fill="#8b8377"/><rect x="13" y="14" width="22" height="11" rx="3" fill="#aea698"/><rect x="37" y="14" width="20" height="11" rx="3" fill="#8b8377"/></pattern>
    <pattern id="pTel" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0l10 10M10 0L0 10" stroke="#e8e8e8" stroke-width=".7" opacity=".65"/></pattern>
    <pattern id="pSaman" width="26" height="12" patternUnits="userSpaceOnUse"><rect width="26" height="12" fill="#c9a24a"/><path d="M2 9l8-6M9 11l9-5M16 4l8 4M1 3l6 2" stroke="#ecd07e" stroke-width="1.4"/><path d="M12 2l5 3M20 11l5-3" stroke="#93712a" stroke-width="1.2"/></pattern>
    <pattern id="pToprak" width="22" height="12" patternUnits="userSpaceOnUse"><rect width="22" height="12" fill="#6b4526"/><path d="M0 4c6-3 16-3 22 0v4c-6-3-16-3-22 0z" fill="#835834"/></pattern></defs>`;
  const pencere = (x, y, w, h, perde = '#f3e3c8') => `<g><rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" fill="#fbf7ee"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sCam)"/><path d="M${x} ${y}h${w * .32}q-2 ${h * .5}-${w * .32} ${h * .75}zM${x + w} ${y}h-${w * .32}q2 ${h * .5} ${w * .32} ${h * .75}z" fill="${perde}" opacity=".85"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#fbf7ee" stroke-width="2.6"/><rect x="${x - 6}" y="${y + h + 3}" width="${w + 12}" height="4" fill="#d9cdb6"/></g>`;
  const cicek = (x, y, w) => `<g><rect x="${x}" y="${y}" width="${w}" height="7" fill="#7a4a2a"/>${Array.from({ length: Math.floor(w / 6) }, (_, i) => `<circle cx="${x + 4 + i * 6}" cy="${y - 2 - (i % 2) * 2}" r="3" fill="${['#e8476a', '#ffcf4a', '#f2f2f2'][i % 3]}"/>`).join('')}</g>`;
  const kapi = (x, y, w, h, c = '#5b3420') => `<g><rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 5}" fill="#fbf7ee"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/><path d="M${x + 5} ${y + 6}h${w - 10}v${h * .35}h-${w - 10}zM${x + 5} ${y + h * .52}h${w - 10}v${h * .38}h-${w - 10}z" fill="#000" opacity=".2"/><circle cx="${x + w - 6}" cy="${y + h * .52}" r="2.2" fill="#ffd66b"/></g>`;
  const baca = (x, y) => `<g><rect x="${x}" y="${y}" width="20" height="44" fill="url(#pTas)"/><rect x="${x - 3}" y="${y - 5}" width="26" height="7" fill="#5f5a52"/>${[0, 1, 2].map(i => `<circle class="duman" style="animation-delay:${i * 1.3}s" cx="${x + 10}" cy="${y - 8}" r="7" fill="#fff"/>`).join('')}</g>`;
  const direk = (x, y, h) => `<rect x="${x}" y="${y}" width="7" height="${h}" fill="#fbf7ee"/><rect x="${x + 5}" y="${y}" width="2" height="${h}" fill="#c9bda5"/>`;
  // ev: küçük = tek katlı taş ev · orta = iki katlı verandalı · büyük = üç bölümlü konak (zemin y=0, x 0..300)
  const EV = {
    kucuk: () => `${baca(178, -186)}<rect x="40" y="-96" width="200" height="96" fill="url(#pTas)"/><rect x="40" y="-96" width="200" height="96" fill="url(#sGolge)"/><path d="M22-92 70-172h140l48 80z" fill="url(#pKiremit)"/><path d="M22-92h236v6H22z" fill="#6f2a1b"/><rect x="40" y="-86" width="200" height="16" fill="url(#sSacak)"/>
      ${pencere(58, -66, 34, 32)}${cicek(54, -25, 42)}${pencere(188, -66, 34, 32)}${cicek(184, -25, 42)}${kapi(122, -64, 34, 64)}
      <path d="M106-68 138-90l34 22z" fill="url(#pKiremit)"/>${direk(108, -68, 68)}${direk(163, -68, 68)}<rect x="104" y="-4" width="70" height="8" fill="#a59d90"/><rect x="246" y="-26" width="34" height="26" fill="#6b4526"/>${[0, 1, 2, 3].map(i => `<circle cx="${252 + (i % 2) * 14}" cy="${-6 - Math.floor(i / 2) * 12}" r="6" fill="#c99a63" stroke="#7a5430"/>`).join('')}`,
    orta: () => `${baca(204, -262)}<rect x="30" y="-174" width="224" height="174" fill="url(#pAhsap)"/><rect x="30" y="-174" width="224" height="174" fill="url(#sGolge)"/><rect x="30" y="-16" width="224" height="16" fill="url(#pTas)"/><path d="M10-170 62-244h160l52 74z" fill="url(#pArduvaz)"/><path d="M10-170h264v6H10z" fill="#2b333b"/><rect x="30" y="-164" width="224" height="16" fill="url(#sSacak)"/>
      <path d="M96-168 142-236l46 68z" fill="url(#pAhsap)"/><path d="M86-164 142-248l56 84-9 0-47-70-47 70z" fill="#2b333b"/>${pencere(130, -204, 24, 26)}
      ${pencere(48, -144, 32, 38)}${pencere(126, -144, 32, 38)}${pencere(204, -144, 32, 38)}
      <path d="M18-84h248l-14-16H32z" fill="url(#pArduvaz)"/><rect x="18" y="-84" width="248" height="5" fill="#2b333b"/><rect x="30" y="-79" width="224" height="12" fill="url(#sSacak)"/>${pencere(50, -62, 34, 36)}${pencere(200, -62, 34, 36)}${kapi(124, -66, 36, 62, '#2f5d4a')}
      ${[24, 96, 182, 253].map(x => direk(x, -80, 80)).join('')}<path d="M28-26h70M188-26h70" stroke="#fbf7ee" stroke-width="4"/>${[36, 48, 60, 72, 84, 198, 210, 222, 234, 246].map(x => `<path d="M${x}-26V0" stroke="#fbf7ee" stroke-width="2.4"/>`).join('')}<path d="M110 0h66v5h-66zM104 5h78v5h-78z" fill="#a59d90"/>`,
    buyuk: () => `${baca(60, -250)}${baca(238, -250)}
      <rect x="0" y="-150" width="100" height="150" fill="url(#pTas)"/><rect x="200" y="-150" width="106" height="150" fill="url(#pTas)"/><rect x="200" y="-150" width="106" height="150" fill="url(#sGolge)"/><path d="M-14-146 26-206h66l26 60zM188-146l26-60h66l40 60z" fill="url(#pKiremit)"/><path d="M-14-146h334v6H-14z" fill="#6f2a1b"/>
      <rect x="84" y="-196" width="138" height="196" fill="#f0e6d2"/><rect x="84" y="-196" width="138" height="196" fill="url(#sGolge)" opacity=".6"/><path d="M70-192 153-268l83 76z" fill="url(#pKiremit)"/><path d="M96-196 153-248l57 52z" fill="#f0e6d2"/><path d="M70-192h166v7H70z" fill="#6f2a1b"/><circle cx="153" cy="-214" r="11" fill="url(#sCam)" stroke="#fbf7ee" stroke-width="4"/>
      ${pencere(16, -126, 26, 36)}${pencere(60, -126, 22, 36)}${pencere(222, -126, 26, 36)}${pencere(264, -126, 26, 36)}${pencere(16, -60, 26, 38)}${pencere(60, -60, 18, 38)}${pencere(264, -60, 26, 38)}${pencere(228, -60, 22, 38)}${cicek(10, -14, 38)}${cicek(258, -14, 38)}
      ${pencere(100, -174, 24, 44)}${pencere(141, -174, 24, 44)}${pencere(182, -174, 24, 44)}<rect x="88" y="-112" width="130" height="8" fill="#d9cdb6"/><path d="M92-130h122" stroke="#3b3b3b" stroke-width="3"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${93 + i * 10}-130v18" stroke="#3b3b3b" stroke-width="1.6"/>`).join('')}
      ${[92, 120, 178, 206].map(x => `<rect x="${x}" y="-104" width="9" height="104" fill="#fffaf0"/><rect x="${x + 6}" y="-104" width="3" height="104" fill="#cabda2"/><rect x="${x - 3}" y="-7" width="15" height="7" fill="#e2d6bd"/>`).join('')}${kapi(137, -78, 32, 74, '#4a2416')}<path d="M82 0h142v5H82zM76 5h154v5H76z" fill="#c9bda5"/>`,
  };
  const agac = (x, y, s, i = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="agac" style="animation-delay:${-i * .9}s"><path d="M-5 0c2-20 1-30-1-46h12c-2 16-2 28 1 46z" fill="#5a3c25"/><circle cx="-18" cy="-58" r="21" fill="#37652a"/><circle cx="18" cy="-60" r="22" fill="#3f7330"/><circle cx="0" cy="-80" r="26" fill="#4a8537"/><circle cx="-8" cy="-88" r="13" fill="#64a04a" opacity=".7"/></g></g>`;
  const tabela = (x, y, yazi, w = 110) => `<g><rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="21" rx="4" fill="#4a2d18" stroke="#2c190c" stroke-width="1.5"/><text x="${x}" y="${y + 2.5}" class="tb">${yazi}</text></g>`;
  const citler = (x, y, w, h = 30) => { const n = Math.round(w / 34); let s = `<path d="M${x} ${y - h * .72}h${w}M${x} ${y - h * .32}h${w}" stroke="#a8835a" stroke-width="5"/><path d="M${x} ${y - h * .72 + 2}h${w}M${x} ${y - h * .32 + 2}h${w}" stroke="#6e5233" stroke-width="1.5"/>`; for (let i = 0; i <= n; i++) s += `<path d="M${x + i * w / n - 3.5} ${y}v-${h}l3.5-4 3.5 4v${h}z" fill="#b8926a" stroke="#6e5233" stroke-width=".8"/>`; return s; };

  // ---- serbest dolaşma: her hayvan kendi çitinin içinde yürür, durur, otlar
  // alan: ayakların basabildiği yer. Her hayvanın derinlik şeridi sabit (öndeki hep önde çizilir), sağa sola ve biraz ileri geri gezer.
  const ALAN = {
    inek: { x: [392, 846], y: [300, 364], en: 120, ayak: 80, hiz: 20, giris: [600, 296] },
    koyun: { x: [880, 1180], y: [314, 360], en: 86, ayak: 70, hiz: 17, giris: [1028, 310] },
    tavuk: { x: [42, 358], y: [486, 560], en: 40, ayak: 37, hiz: 24, giris: [150, 520], solEngel: y => (y < 528 ? 196 : 42) },
  };
  const yerler = new Map();   // 'inek3' → { x0, y0, x, y, bas, sure, sag, sonra } (sayfa yeniden çizilince hayvan ışınlanmasın)
  const simdiki = y => { const o = y.sure ? Math.min(1, (Date.now() - y.bas) / y.sure) : 1; return [y.x0 + (y.x - y.x0) * o, y.y0 + (y.y - y.y0) * o]; };
  function sec(t, i, kac, s) {
    const a = ALAN[t], serit = (a.y[1] - a.y[0]) / kac, y = a.y[0] + serit * (i + Math.random());
    const sol = a.solEngel ? a.solEngel(y) : a.x[0], sag = a.x[1] - a.en * s;
    const kose = (i * .618 + .2) % 1, o = Math.min(1, Math.max(0, kose + (Math.random() - .5) * .5));
    return [sol + o * Math.max(1, sag - sol), y];
  }
  function suru(t, liste, s, ciz, ses, yeniden) {
    const a = ALAN[t], kac = liste.length;
    for (const k of yerler.keys()) if (k.startsWith(t) && +k.slice(t.length) >= kac) yerler.delete(k);
    return liste.map((id, i) => {
      const k = t + i; let y = yerler.get(k);
      if (!y || y.kac !== kac || y.s !== s) {
        // yeni alınan barınağın kapısından çıkar; sayı değişince şeritler kayar, herkes yeni şeridine yürür
        const [x, yy] = sec(t, i, kac, s), yeni = !y && yeniden, ilk = y ? simdiki(y) : yeni ? a.giris : [x, yy];
        y = { kac, s, x0: ilk[0], y0: ilk[1], x: ilk[0], y: ilk[1], bas: 0, sure: 0, sag: y?.sag ?? Math.random() < .5, sonra: Date.now() + (y || yeni ? 250 + (i % 8) * 200 : Math.random() * 5000) };
        yerler.set(k, y);
      }
      const [x, yy] = simdiki(y);
      return `<g class="gezer" data-k="${k}" style="transform:translate(${x.toFixed(1)}px,${(yy - a.ayak * s).toFixed(1)}px)"><g transform="scale(${s})"><g class="cevir"${y.sag ? ` transform="translate(${a.en} 0) scale(-1 1)"` : ''}><g class="tik" data-ses="${ses}">${ciz(id, i)}</g></g></g></g>`;
    }).join('');
  }
  let gezSayac = null;
  function gezdir(el) {
    clearInterval(gezSayac);
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const hepsi = [...el.querySelectorAll('.gezer')].map(g => ({ g, k: g.dataset.k, t: g.dataset.k.replace(/\d+$/, ''), i: +g.dataset.k.match(/\d+$/)[0], cv: g.querySelector('.cevir') }));
    const yuru = (h, y, kalan) => {
      const a = ALAN[h.t]; h.g.style.transition = `transform ${kalan}ms linear`; h.g.style.transform = `translate(${y.x.toFixed(1)}px,${(y.y - a.ayak * y.s).toFixed(1)}px)`;
      if (y.sag) h.cv.setAttribute('transform', `translate(${a.en} 0) scale(-1 1)`); else h.cv.removeAttribute('transform');
      h.g.classList.add('yuruyor');
    };
    el.getBoundingClientRect();
    for (const h of hepsi) { const y = yerler.get(h.k), kalan = y ? y.bas + y.sure - Date.now() : 0; if (kalan > 50) yuru(h, y, kalan); }
    const adim = () => {
      if (!el.isConnected) return clearInterval(gezSayac);
      if (document.hidden) return;
      const n = Date.now();
      for (const h of hepsi) {
        const y = yerler.get(h.k); if (!y) continue;
        if (y.bas + y.sure <= n) h.g.classList.remove('yuruyor');
        if (n < y.sonra) continue;
        const a = ALAN[h.t], [x0, y0] = simdiki(y), [x, yy] = y.hedef || sec(h.t, h.i, y.kac, y.s);
        // uzun yürüyüşü böl: hayvan birkaç adım atıp durur
        const u = Math.hypot(x - x0, yy - y0) || 1, enUzun = a.hiz * 7, o = Math.min(1, enUzun / u);
        y.hedef = o < 1 ? [x, yy] : null;
        Object.assign(y, { x0, y0, x: x0 + (x - x0) * o, y: y0 + (yy - y0) * o, bas: n });
        if (a.solEngel) y.x = Math.max(y.x, a.solEngel(y.y));
        y.sure = Math.hypot(y.x - x0, y.y - y0) / a.hiz * 1000; y.sag = y.x > x0; y.sonra = n + y.sure + 1500 + Math.random() * 6500;
        yuru(h, y, y.sure);
      }
    };
    gezSayac = setInterval(adim, 250);
  }
  // çitle çevrili otlak: arka çit + yanlar önce, ön çit hayvanlardan sonra çizilir
  const otlakArka = (x, en, yA, yO) => `<path d="M${x + 12} ${yA}h${en - 24}L${x + en} ${yO}H${x}z" fill="#8a9a4c"/><path d="M${x + 12} ${yA}h${en - 24}L${x + en} ${yO}H${x}z" fill="url(#sCim)" opacity=".45"/>${citler(x + 12, yA + 4, en - 24, 20)}${[x, x + en].map((k, i) => { const u = i ? x + en - 12 : x + 12; return `<path d="M${u} ${yA - 10}L${k} ${yO - 24}M${u} ${yA - 2}L${k} ${yO - 10}" stroke="#a8835a" stroke-width="4"/><path d="M${(u + k) / 2 - 3} ${(yA + yO) / 2 + 2}v-26h6v26z" fill="#b8926a" stroke="#6e5233" stroke-width=".8"/>`; }).join('')}`;
  const barinak = (x, en, ust, alt) => `<rect x="${x}" y="${ust + 40}" width="${en}" height="${alt - ust - 40}" fill="url(#sIc)"/><rect x="${x}" y="${ust + 40}" width="${en}" height="18" fill="url(#sSacak)"/><rect x="${x}" y="${alt - 16}" width="${en}" height="16" fill="url(#pSaman)"/>${Array.from({ length: Math.round(en / 98) + 1 }, (_, i, n = Math.round(en / 98)) => `<path d="M${x + i * en / n} ${ust + 40}V${alt}" stroke="#8a5c36" stroke-width="8"/><path d="M${x + i * en / n + 3} ${ust + 40}V${alt}" stroke="#4d3018" stroke-width="2"/>`).join('')}<path d="M${x - 22} ${ust + 48}L${x + 16} ${ust}H${x + en - 16}L${x + en + 22} ${ust + 48}z" fill="url(#pSaman)"/><path d="M${x - 22} ${ust + 48}h${en + 44}v7H${x - 22}z" fill="#7b5a24"/>`;

  // ---- 👷 elemanlar (gerçek oyuncular): herkes çiftliğin ayrı bir yerinde kendi işini yapar, üstünde chat adı yazar
  const tirmik = '<path d="M0-16V34" stroke="#8a5c36" stroke-width="3"/><path d="M-6 46V36h12v10M0 36v12" stroke="#9aa1a9" stroke-width="2.200" fill="none"/><path d="M-11 44q11-12 22 0l-4 7h-14z" fill="#d9b350"/>';
  const ISLER = [   // x, y = ayak · yon 1 sağa, -1 sola bakar · alet kolun ucunda
    { x: 404, y: 424, yon: 1, is: 'saman', soz: 'İnekler aç kalmasın!', alet: tirmik },
    { x: 214, y: 608, yon: 1, is: 'yem', soz: 'Gel bili bili!', alet: '<path d="M-7-2h14l-2 11h-10z" fill="#c9803f"/><ellipse cy="-2" rx="7" ry="2.400" fill="#f0cf6a"/>', ek: '<g class="yemler">' + [0, 1, 2, 3, 4].map(i => `<circle class="yem" style="animation-delay:${-i * .28}s;--yx:${14 + i * 7}px" cx="22" cy="-26" r="1.700" fill="#f5d774"/>`).join('') + '</g>' },
    { x: 648, y: 486, yon: 1, is: 'capa', soz: 'Tarla bana emanet!', alet: '<path d="M0-12V36" stroke="#8a5c36" stroke-width="3"/><path d="M-1 34h13l-2 7H-1z" fill="#7d868f"/>' },
    { x: 862, y: 414, yon: 1, is: 'kova', soz: 'Koyunların suyu tamam!', alet: '<path d="M-7 4Q0-8 7 4" stroke="#59636d" stroke-width="1.600" fill="none"/><path d="M-8 4h16l-3 14H-5z" fill="#9aa4ad"/><ellipse cy="4" rx="8" ry="2.600" fill="#5bb3dc"/>' },
    { x: 606, y: 612, yon: 1, is: 'kova', soz: 'Süt taze taze!', alet: '<path d="M-5-2h10v5l3 4v13H-8V7l3-4z" fill="#dfe4e8"/><path d="M-5-2h10" stroke="#9aa1a9" stroke-width="3"/>' },
    { x: 262, y: 400, yon: -1, is: 'supur', soz: 'Her yer pırıl pırıl!', alet: '<path d="M0-18V30" stroke="#8a5c36" stroke-width="3"/><path d="M-4 28h8l5 14H-9z" fill="#d9b350"/><path d="M-4 31h8" stroke="#8a2f23" stroke-width="2.200"/>' },
  ];
  const KIYAFET = [['#c0392b', '#2f4f7f', '#e8b48c'], ['#2f7d4f', '#5a4632', '#c98d63'], ['#d9a520', '#34495e', '#f0c8a0'], ['#6a4fa3', '#3d4b3a', '#a86f48'], ['#2980b9', '#6b4526', '#e0a77e'], ['#d35400', '#2c3e50', '#f1c7a0']];
  function eleman({ ad, kazanc }, i, yeni, artis) {
    const e = ISLER[i % ISLER.length], [g, p, ten] = KIYAFET[i % KIYAFET.length], yazi = '@' + ad, alt = kazanc ? `${kisa(kazanc)} kazandırdı` : 'işe yeni başladı', w = Math.max(54, yazi.length * 7 + 26, alt.length * 5.8 + 18);
    const bacakE = (x, c) => `<path d="M${x}-26h7l-.5 22h-6z" fill="${c}"/><path d="M${x - .5}-6h7.500l2.500 4v3H${x - .5}z" fill="#3b2414"/>`;
    return `<g transform="translate(${e.x} ${e.y})"><g class="eleman is-${e.is}${yeni ? ' yeni-eleman' : ''}"><ellipse rx="17" ry="4" fill="#000" opacity=".3"/><g class="tik" data-ses="${e.soz}"><g transform="scale(${e.yon * 1.1} 1.1)">
      <g class="govde-e"><g transform="translate(-4 -44)"><path d="M0 0Q-6 10 2 18" stroke="${g}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="3" cy="19" r="3" fill="${ten}"/></g>${bacakE(-7, p)}${bacakE(1, p)}
        <path d="M-9-47q9-5 18 0l1 23H-10z" fill="${g}"/><path d="M-7-38H8l1 15H-9z" fill="${p}"/><path d="M-6-47l1 10M6-47l1 10" stroke="${p}" stroke-width="3"/><circle cx="-4.500" cy="-36" r="1.300" fill="#ffd66b"/><circle cx="6.500" cy="-36" r="1.300" fill="#ffd66b"/><rect x="-3" y="-34" width="7" height="6" rx="1" fill="#000" opacity=".18"/>
        <path d="M-2.500-50h6v5h-6z" fill="${ten}"/><circle cx="1" cy="-56" r="8" fill="${ten}"/><path d="M-7-58q-1 7 3 9l1-8z" fill="#4a2f1c"/><circle cx="5" cy="-57" r="1.200" fill="#1a120c"/><path d="M4-52q2 1 4-.5" stroke="#8a4a35" stroke-width="1.200" fill="none"/><path d="M9-56q3 1 0 3z" fill="${ten}"/>
        <ellipse cx="1" cy="-61" rx="15" ry="3.400" fill="#e0b955"/><path d="M-7-61q0-10 8-10t8 10z" fill="#edcb70"/><path d="M-7-63q8 3 16 0v2q-8 3-16 0z" fill="${g}"/>
        <g transform="translate(5 -43)"><g class="kol-e"><path d="M0 0Q4 9 13 11" stroke="#000" stroke-width="7.500" fill="none" stroke-linecap="round" opacity=".2"/><path d="M0 0Q4 9 13 11" stroke="${g}" stroke-width="6" fill="none" stroke-linecap="round"/><g transform="translate(15 11)"><g class="alet">${e.alet}</g><circle r="3.200" fill="${ten}"/></g></g></g>${e.ek || ''}</g></g></g>
      <g transform="translate(0 -103)"><rect x="${-w / 2}" y="-12" width="${w}" height="32" rx="9" fill="#0c0c0c" opacity=".86" stroke="#ffd257" stroke-width="1.300"/><text y="2.500" class="eleman-ad">👷 ${esc(yazi)}</text><text y="15" class="eleman-kazanc${kazanc ? '' : ' yok'}">${esc(alt)}</text>${artis > 0 ? `<text y="-18" class="eleman-artis">+${kisa(artis)}</text>` : ''}</g></g></g>`;
  }

  function ciftlikSvg(c, isl, yayinDk, adlar) {
    const CF = V.CIFTLIK, tur = isl?.id || 'kucuk';
    const dizi = t => { const l = []; for (const [, id] of { inek: CF.inekler, tavuk: CF.tavuklar, koyun: CF.koyunlar || [] }[t]) for (let i = 0; i < (c?.[t]?.[id] || 0); i++) l.push(id); return l; };
    const I = dizi('inek'), T = dizi('tavuk'), S = dizi('koyun');
    const simdi = { inek: I.length, tavuk: T.length, koyun: S.length, adlar, kopek: c?.kopek || '' }, eski = c ? onceki.ciftlik : null;
    onceki.ciftlik = c ? simdi : null;
    const yeniden = !!eski;
    const isci = (...no) => no.filter(i => adlar[i]).map(i => { const e = adlar[i], o = eski?.adlar.find(x => x.ad === e.ad); return eleman(e, i, eski && !o, o ? e.kazanc - o.kazanc : 0); }).join('');

    // --- inek otlağı: arkada barınak, önünde çitle çevrili çayır
    const iK = isl?.inek || 3, iS = iK <= 3 ? .95 : iK <= 6 ? .82 : .62;
    const ahir = `<ellipse cx="619" cy="378" rx="250" ry="10" fill="#000" opacity=".2"/>${barinak(448, 342, 128, 296)}${otlakArka(384, 470, 290, 374)}<g transform="translate(404 296)"><rect width="40" height="20" rx="2" fill="url(#pSaman)" stroke="#93712a"/><path d="M12 0v20M28 0v20" stroke="#8a5a2a" stroke-width="1.600"/></g><g transform="translate(786 300)"><path d="M0 0h48l-5 16H5z" fill="#7d868f"/><ellipse cx="24" cy="1" rx="24" ry="4.500" fill="#5bb3dc"/></g>${I.length ? suru('inek', I, iS, inek, 'Möö!', yeniden) : '<text x="619" y="331" class="bosy">otlak boş</text>'}${citler(380, 378, 478, 34)}${tabela(619, 166, `🐄 İNEK AHIRI ${I.length}/${iK}`, 178)}`;

    // --- koyun ağılı
    const kK = isl?.koyun || 5;
    const agil = `<ellipse cx="1028" cy="370" rx="164" ry="10" fill="#000" opacity=".2"/>${barinak(930, 196, 168, 306)}${otlakArka(872, 312, 302, 366)}${S.length ? suru('koyun', S, .95, koyun, 'Meee!', yeniden) : '<text x="1028" y="331" class="bosy">ağıl boş</text>'}${citler(872, 370, 312, 34)}${tabela(1028, 206, `🐑 KOYUN AĞILI ${S.length}/${kK}`, 176)}`;

    // --- tavuk kümesi
    const tK = isl?.tavuk || 10, gT = T.slice(0, 30);
    let kumes = `<path d="M34 470h330v96H34z" fill="#9a8a50"/><ellipse cx="108" cy="516" rx="86" ry="9" fill="#000" opacity=".2"/><path d="M42 500v18M170 500v18" stroke="#5a3c25" stroke-width="7"/><rect x="36" y="424" width="140" height="80" fill="url(#pAhsap)"/><rect x="36" y="424" width="140" height="80" fill="url(#sGolge)"/><path d="M22 428 106 378l84 50z" fill="url(#pKiremit)"/><path d="M22 428h168v6H22z" fill="#6f2a1b"/><path d="M118 504v-38a15 15 0 0 1 30 0v38z" fill="#1d120b"/><path d="M118 504h30l34 42h-34z" fill="#9a6b42"/><path d="M126 514h30M134 524h30M142 534h30" stroke="#5a3c25" stroke-width="3"/><rect x="52" y="446" width="46" height="30" fill="#1d120b"/><rect x="52" y="446" width="46" height="30" fill="url(#pTel)" stroke="#fbf7ee" stroke-width="4"/>`;
    kumes += suru('tavuk', gT, .95, tavuk, 'Gıt gıdak!', yeniden);
    if (!T.length) kumes += '<text x="276" y="520" class="bosy">kümes boş</text>';
    kumes += `<path d="M190 528h174v40H34v-22h156z" fill="url(#pTel)"/>${[34, 100, 166, 232, 298, 364].map(x => `<path d="M${x} 570v-42" stroke="#8a5c36" stroke-width="5"/>`).join('')}<path d="M34 530h330M34 568h330" stroke="#8a5c36" stroke-width="3"/>${tabela(106, 418, `🐔 KÜMES ${T.length}/${tK}`, 130)}${T.length > gT.length ? `<text x="354" y="462" class="art" text-anchor="end">+${T.length - gT.length} tavuk içeride</text>` : ''}`;

    // --- köpek kulübesi: köpek zincirle kulübeye bağlı
    const kp = (CF.kopekler || []).find(x => x[1] === c?.kopek), kGir = eski && kp && eski.kopek !== c.kopek ? ' class="girer"' : '';
    const kulube = `<ellipse cx="500" cy="556" rx="100" ry="10" fill="#000" opacity=".2"/><path d="M540 476h60v74h-60z" fill="#8d5a33"/><path d="M460 476h88v76h-88z" fill="#b07845"/><path d="M460 490h88M460 506h88M460 522h88M460 538h88" stroke="#7a4d28" stroke-width="1.4"/><path d="M448 480 504 430l56 50z" fill="#b07845"/><path d="M442 482 504 424h62l46 56h-52l-56-48-54 52z" fill="#9b2f24"/><path d="M504 424h62l46 56h-52z" fill="#7a2119"/><path d="M482 552v-32a22 22 0 0 1 44 0v32z" fill="#170e08"/><rect x="484" y="466" width="40" height="14" rx="2" fill="#f3ead9"/><text x="504" y="476.500" class="kt">${kp ? esc(kp[2].split(' ')[0]).toLocaleUpperCase('tr') : 'BOŞ'}</text>
      <g transform="translate(626 546)"><path d="M-16 0h32l-4 10h-24z" fill="#c0392b"/><ellipse rx="16" ry="4.500" fill="${kp ? '#8a5a33' : '#4a1b15'}"/></g>
      ${kp ? `<g transform="translate(390 478) scale(1.120)"><g${kGir}><g class="tik" data-ses="Hav hav!">${kopek(c.kopek)}</g></g></g><g class="zincir"><path d="M417 522c4 40 44 62 112 34" fill="none" stroke="#3c4248" stroke-width="5.500"/><path d="M417 522c4 40 44 62 112 34" fill="none" stroke="#dfe4e8" stroke-width="3.400" stroke-dasharray="6 2.500"/><circle cx="531" cy="554" r="5" fill="none" stroke="#dfe4e8" stroke-width="3"/></g>` : '<path d="M474 546c-10 12-30 10-40 10" fill="none" stroke="#9aa1a9" stroke-width="3" stroke-dasharray="5 2.500"/>'}
      ${tabela(530, 412, '🐕 KÖPEK KULÜBESİ', 150)}`;

    // --- tarla (en çok 4) ve makineler
    const tar = c?.tarlalar || [], EK = new Map((CF.tarla?.urunler || []).map(u => [u[1], u]));
    const filiz = (id, x, y, o) => { const h = 8 + o * 26; const u = { bugday: `<path d="M0 0v-${h}" stroke="#c9a53a" stroke-width="2"/><path d="M-3-${h}q3-11 6 0l-3 7z" fill="#e8c65a"/>`, misir: `<path d="M0 0v-${h * 1.25}M0-${h * .4}q-9-4-10-11M0-${h * .6}q9-4 10-11" stroke="#4f8a2c" stroke-width="2.400" fill="none"/>${o > .6 ? `<ellipse cx="3" cy="-${h * .75}" rx="3" ry="7" fill="#f5c93b"/>` : ''}`, aycicegi: `<path d="M0 0v-${h * 1.2}" stroke="#4f8a2c" stroke-width="2.400"/>${o > .5 ? `<circle cy="-${h * 1.2}" r="7.500" fill="#f7b92b"/><circle cy="-${h * 1.2}" r="3.600" fill="#5a3418"/>` : `<circle cy="-${h * 1.2}" r="3" fill="#5f9a35"/>`}`, karpuz: `<path d="M-9 0q9-9 18 0" stroke="#4f8a2c" stroke-width="2.400" fill="none"/>${o > .4 ? `<ellipse cy="-2" rx="${4 + o * 6}" ry="${3 + o * 5}" fill="#2f7a35"/><path d="M-4-5q3 4 0 8M3-6q2 4 0 8" stroke="#8fcf6a" stroke-width="1.200" fill="none"/>` : ''}` }[id] || ''; return `<g transform="translate(${x} ${y})"><g class="ekin" style="animation-delay:${-x * .03}s">${u}</g></g>`; };
    let tarla = '';
    if (c) for (let i = 0; i < (CF.tarla?.enCok || 0); i++) {
      const x = 676 + i * 127, t = tar[i], u = t && EK.get(t.urun);
      if (!t) { tarla += `<rect x="${x}" y="420" width="116" height="74" rx="4" fill="#000" opacity=".07" stroke="#e9f3d8" stroke-dasharray="6 5" stroke-opacity=".5"/><text x="${x + 58}" y="461" class="art" text-anchor="middle">boş arazi</text>`; continue; }
      const kalan = Math.max(0, t.bitis - yayinDk), o = u ? Math.min(1, 1 - kalan / u[6]) : 0;
      tarla += `<rect x="${x}" y="420" width="116" height="74" rx="4" fill="url(#pToprak)" stroke="#4d3018" stroke-width="2"/>`;
      if (u) for (let r = 0; r < 3; r++) for (let s = 0; s < (u[1] === 'bugday' ? 11 : 5); s++) tarla += filiz(u[1], x + (u[1] === 'bugday' ? 8 + s * 10 : 13 + s * 22), 444 + r * 23, Math.max(.08, o));
      tarla += tabela(x + 58, 506, u ? (kalan ? `${esc(u[2])} ${kalan} dk` : `${esc(u[2])} ✅`) : 'Boş tarla', 108);
    }
    const mak = (CF.makineler || []).filter(m => c?.makineler?.[m[1]]);
    const makine = mak.map((m, i) => `<g transform="translate(${690 + i * 122} 524)"><ellipse cx="48" cy="84" rx="40" ry="5" fill="#000" opacity=".2"/><image href="${K.gorsel('kazi/ciftlik/makine-' + m[1] + '.svg?seffaf=1')}" width="98" height="88"><title>${esc(m[2])}</title></image><circle class="duman" style="animation-delay:${i * .7}s" cx="48" cy="4" r="5" fill="#fff"/></g>`).join('');

    return `<svg viewBox="0 0 1200 620" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Çiftlik">${TANIM}
      <rect width="1200" height="330" fill="url(#sGok)"/><circle class="gunes2" cx="1040" cy="76" r="92" fill="url(#sGunes)"/>
      ${[[0, 60, 1, 90], [1, 104, .7, 130], [2, 40, .8, 110]].map(([i, y, s, t]) => `<g class="bulut2" style="animation-duration:${t}s;animation-delay:${-i * 38}s"><g transform="translate(0 ${y}) scale(${s})" fill="#fff" opacity=".92"><ellipse cx="60" cy="30" rx="60" ry="17"/><circle cx="42" cy="18" r="20"/><circle cx="72" cy="12" r="25"/></g></g>`).join('')}
      <path d="M0 262 130 196l120 54 150-84 190 92 170-74 150 66 130-46 160 60v130H0z" fill="#7f9fa6" opacity=".65"/><path d="M0 300c150-64 280-54 420-18s280 22 420-18 250-18 360 12v80H0z" fill="#7fae5a"/><path d="M0 322c200-40 420-22 640-10s400-22 560 6v310H0z" fill="url(#sCim)"/>
      <path d="M150 372c60 24 200 14 250 22s240 2 560 4v10c-320-2-420 10-560 2s-240 6-300-34z" fill="#c9ab78" opacity=".75"/><path d="M228 372c20 50 130 50 150 214l48 34h-90c-10-120-120-190-150-248z" fill="#c9ab78" opacity=".55"/>
      ${agac(350, 344, .9, 1)}${agac(866, 322, .8, 2)}${agac(1188, 338, 1, 3)}${agac(14, 356, .85, 4)}
      <g transform="translate(38 372)"><ellipse cx="146" cy="6" rx="168" ry="13" fill="#000" opacity=".22"/>${EV[tur]()}</g>
      ${Array.from({ length: 46 }, (_, i) => `<path d="M${rnd(i) * 1200} ${392 + rnd(i + 60) * 220}q2-9 4 0q3-7 4 0" fill="none" stroke="${i % 3 ? '#86b955' : '#33591f'}" stroke-width="1.600"/>`).join('')}
      ${ahir}${agil}${isci(0, 3, 5)}${kumes}${kulube}${tarla}${isci(2)}${makine}${isci(1, 4)}</svg>`;
  }
  function ciftlik(el, c, isl, adlar = []) {
    if (!el) return;
    el.innerHTML = ciftlikSvg(c, isl, K.D.genel?.yayinDk || 0, c ? adlar : []);
    $$('.tik', el).forEach(h => h.onclick = () => {
      h.classList.remove('zipla2'); h.getBoundingClientRect(); h.classList.add('zipla2');
      const a = el.getBoundingClientRect(), r = h.getBoundingClientRect(), b = document.createElement('span');
      b.className = 'ses-balon'; b.textContent = h.dataset.ses; b.style.left = r.left - a.left + r.width * .35 + 'px'; b.style.top = r.top - a.top - 6 + 'px';
      el.appendChild(b); setTimeout(() => b.remove(), 1200);
    });
    gezdir(el);
  }

  // ===================================================== ARAÇLAR (yandan, burun sağda, teker altı y=0)
  const teker = (x, r = 9) => `<g transform="translate(${x} ${-r})"><circle r="${r}" fill="#17181b"/><g class="teker"><circle r="${r * .55}" fill="#b9c0c8"/><path d="M0-${r * .5}V${r * .5}M-${r * .5} 0H${r * .5}" stroke="#5b626b" stroke-width="1.600"/></g></g>`;
  const KABIN = { emektar: '#2e7d5b', frigo: '#2f6fc4', tanker: '#d35400', konteyner: '#b02a2a', agiryuk: '#e0a100' };
  function tir(id) {
    const r = KABIN[id] || '#2e7d5b';
    const kasa = {
      emektar: '<path d="M2-18h104v-30H2z" fill="#8a5c36"/><path d="M2-28h104M2-38h104M22-18v-30M42-18v-30M62-18v-30M82-18v-30" stroke="#5e3c20" stroke-width="1.600"/><path d="M4-48c10-14 24-6 32-12s24-2 34 0 24-4 34 12z" fill="#c98b3c"/>',
      frigo: '<rect x="0" y="-62" width="108" height="46" rx="2" fill="#f4f8fb"/><path d="M0-24h108" stroke="#4aa3df" stroke-width="5"/><path d="M54-56v24M44-50l20 12M64-50l-20 12" stroke="#4aa3df" stroke-width="2.600"/><rect x="100" y="-60" width="12" height="20" fill="#b9c4cc"/>',
      tanker: '<rect x="0" y="-56" width="108" height="38" rx="19" fill="#cfd6dc"/><path d="M8-48h92" stroke="#fff" stroke-width="5" opacity=".7"/><path d="M6-30h96" stroke="#d35400" stroke-width="6"/><path d="M40-56v-5h26v5" fill="none" stroke="#7d868f" stroke-width="3"/>',
      konteyner: `<rect x="0" y="-60" width="108" height="42" fill="#1f6f8b"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${6 + i * 8}-58v38" stroke="#134a5e" stroke-width="2.200"/>`).join('')}<rect x="0" y="-61" width="108" height="3" fill="#2e93b5"/>`,
      agiryuk: '<path d="M0-20h108v6H0z" fill="#4a4f55"/><g transform="translate(26 -20)"><rect x="0" y="-9" width="44" height="9" rx="4" fill="#23262a"/><rect x="4" y="-24" width="34" height="15" fill="#f2b200"/><rect x="20" y="-38" width="18" height="16" fill="#f2b200"/><rect x="23" y="-35" width="12" height="9" fill="#9fd0e8"/><path d="M6-22-10-38l-8 22" fill="none" stroke="#f2b200" stroke-width="5"/><path d="M-22-16h10l-2 8h-8z" fill="#8a8f95"/></g>',
    }[id] || '';
    return `<g class="arac"><rect x="0" y="-18" width="146" height="6" fill="#2d3136"/>${kasa}<path d="M112-12v-48q0-5 5-5h18q5 0 7 5l8 22v26z" fill="${r}"/><path d="M122-56h13l7 18h-20z" fill="#bfe3f2"/><path d="M112-26h38" stroke="#000" stroke-width="1.500" opacity=".3"/><rect x="144" y="-22" width="7" height="6" rx="2" fill="#fff2a8"/><rect x="108" y="-70" width="3" height="34" fill="#9aa1a9"/>${teker(16)}${teker(37)}${teker(92)}${teker(130)}</g>`;
  }
  function otobus(id) {
    const cam = (x, y, w, h, n) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * (w + 3)}" y="${y}" width="${w}" height="${h}" rx="2" fill="#a9d5e8"/>`).join('');
    const g = {
      minibus: `<path d="M20-10v-42q0-6 6-6h62q6 0 10 6l16 20 12 4v18z" fill="#f2f2ee"/><path d="M20-24h106" stroke="#2f6fc4" stroke-width="5"/>${cam(27, -51, 16, 17, 3)}<path d="M88-51h6l14 18H88z" fill="#a9d5e8"/>${teker(40)}${teker(106)}`,
      midibus: `<rect x="10" y="-62" width="124" height="52" rx="7" fill="#e8f0f4"/><path d="M10-26h124v10H10z" fill="#1b8f6a"/>${cam(17, -55, 17, 20, 5)}<path d="M118-55h14v26h-14z" fill="#8fc6df"/>${teker(34)}${teker(110)}`,
      halk: `<rect x="2" y="-64" width="144" height="54" rx="6" fill="#c8202b"/><path d="M2-30h144v5H2z" fill="#fff"/>${cam(9, -56, 18, 21, 6)}<rect x="60" y="-57" width="15" height="43" fill="#7fb7d1" stroke="#fff" stroke-width="1.500"/><rect x="130" y="-56" width="15" height="27" fill="#8fc6df"/><rect x="104" y="-63" width="36" height="6" fill="#111"/><path d="M107-60h30" stroke="#ffb020" stroke-width="2" stroke-dasharray="3 2"/>${teker(28)}${teker(120)}`,
      sehirlerarasi: `<path d="M0-10v-50q0-8 8-8h126q10 0 14 12l5 24v22z" fill="#fbfbfb"/><path d="M0-24c50-14 90 8 153-8v22H0z" fill="#0f5fb5"/><path d="M6-60h130l8 24H6z" fill="#27485c"/><path d="M30-60v24M56-60v24M82-60v24M108-60v24" stroke="#4e7288" stroke-width="2"/>${teker(26)}${teker(44)}${teker(124)}`,
      vip: `<path d="M0-10v-72q0-8 8-8h128q10 0 13 12l5 40v28z" fill="#15161a"/><path d="M6-84h130l4 20H6zM6-56h136l4 22H6z" fill="#3c5566"/><path d="M0-60h150M0-28h154" stroke="#ffc83d" stroke-width="3"/><path d="M60-20l4-7 4 5 4-5 4 7z" fill="#ffc83d"/>${teker(26)}${teker(44)}${teker(124)}`,
    }[id] || '';
    return `<g class="arac">${g}<rect x="${{ minibus: 121, midibus: 129, halk: 141, sehirlerarasi: 148, vip: 149 }[id] || 146}" y="-24" width="6" height="6" rx="2" fill="#fff2a8"/></g>`;
  }
  const aracCiz = (tur, id) => tur === 'otobus' ? otobus(id) : tir(id);

  // ===================================================== HARİTA (boylam, enlem)
  const X = b => (b + 12) * 20, Y = e => (57 - e) * 26;   // Avrupa dahil tek çizim, Türkiye'ye yakınlaşılır
  const cizgi = s => 'M' + s.trim().split(/\s+/).map(p => { const [b, e] = p.split(',').map(Number); return `${X(b).toFixed(1)} ${Y(e).toFixed(1)}`; }).join('L') + 'Z';
  const ANADOLU = '29.15,41.22 30,41.15 31,41.08 31.4,41.32 32,41.58 32.6,41.83 33.3,42.01 34,41.96 34.9,42.08 35.15,42.02 35.5,41.64 36,41.7 36.35,41.3 36.8,41.35 37.2,41.14 37.9,41.02 38.4,40.93 39.2,41.07 39.75,41 40.4,41.03 41,41.2 41.5,41.52 42.5,41.45 42.9,41.5 43.45,41.12 43.75,40.75 43.6,40.1 44.3,40.02 44.8,39.7 44.4,39.4 44.45,38.9 44.3,38.4 44.5,37.9 44.6,37.7 44.75,37.15 44.2,37 43.6,37.25 42.8,37.35 42.35,37.12 41.3,37.08 40.7,37.1 39.5,36.7 38.7,36.7 38,36.82 37.1,36.65 36.65,36.8 36.6,36.25 36.2,35.83 35.95,35.95 35.8,36.3 36.2,36.6 36,36.9 35.55,36.58 35.3,36.55 34.6,36.76 34,36.3 33.6,36.15 32.85,36.03 32.3,36.25 31.6,36.65 31,36.85 30.6,36.86 30.45,36.3 30.2,36.3 29.6,36.15 29.1,36.35 28.9,36.7 28.2,36.7 28,36.6 27.45,36.68 28.1,36.98 27.3,37 27.4,37.35 27.05,37.65 27.25,37.95 26.7,38.2 26.3,38.25 26.45,38.65 26.9,38.42 26.8,38.85 26.8,39.25 26.9,39.55 26.1,39.47 26.15,39.95 26.7,40.4 27.3,40.42 28,40.45 28.9,40.4 29.1,40.62 29.5,40.73 29.1,40.92 29.02,41.05';
  const TRAKYA = '28.97,41 28.3,41 27.5,40.95 27.2,40.65 26.6,40.4 26.2,40.05 26.2,40.3 26.8,40.62 26.05,40.73 26.35,41.2 26.6,41.4 26.35,41.7 26.6,41.95 27.1,42.08 27.6,41.95 28.05,41.98 28.1,41.6 28.7,41.35 29.08,41.23';
  const AVRUPA = ['28.05,41.98 27.6,42.5 28,43.4 28.7,44 29.7,45.2 31,46.6 33,46.1 32.6,45.3 34,44.4 36.5,45.3 35,46.3 38,47.1 39.2,47 37.5,45.4 39.5,43.8 41.5,42 41.5,41.52 42.5,41.45 42.9,41.5 43.45,41.12 43.75,40.75 44.8,39.7 48.9,38.4 49.6,40.4 48,42.5 50,44.5 52,47 52,60 23,60 24.3,57.8 22,57.6 21,55.3 19.8,54.4 18.5,54.8 16.5,54.4 14.2,53.9 12.4,54.3 11,54 9.8,55 10.5,57.5 8.2,57 8.2,55.4 8.8,54 7,53.4 5,53.3 4,52 3.3,51.4 1.6,50.9 1.5,50.1 .2,49.6 -1.3,49.7 -1.6,48.6 -4.7,48.5 -4.3,47.8 -2.2,47.2 -1.2,45.8 -1.5,43.6 -3.8,43.5 -8,43.7 -9.2,43 -8.8,41 -9.4,38.8 -8.9,37 -6.4,36.8 -5.6,36 -2.2,36.7 -.7,37.6 .1,38.8 -.3,39.6 .8,41 3.2,42.2 3.1,43.1 4.8,43.4 6.5,43.1 8.8,44.4 10.2,43.8 10.8,42.6 12.4,41.6 14,40.8 15.8,40 16.1,38.3 15.7,38 16.6,38.5 17.1,39 16.6,39.8 17.1,40.5 18.4,39.9 18.4,40.4 16,41.6 14.2,42.4 13.4,43.7 12.4,44.4 12.4,45.4 13.7,45.7 13.9,45 15,44.6 16.5,43.4 19.3,41.9 19.4,40.4 20.8,38.8 21.4,37 22.6,36.5 23.2,37.4 24,37.7 23,38.9 22.7,40.4 24,40.4 24,40.8 26.05,40.73 26.35,41.2 26.6,41.4 26.35,41.7 26.6,41.95 27.1,42.08',
    '-5.5,50.1 -3.5,50.3 1.3,50.9 1.6,52.7 .2,53 -1.5,55 -2,57.6 -5,58.5 -6,56.5 -4.8,54.8 -3,54 -4.5,53 -4.3,52 -5.2,51.8 -3,51.4', '-6,52.2 -6,54.5 -8,55.2 -10,54 -10,51.8', '12.5,37.8 15.5,38.2 15.1,36.7', '8.3,41 9.7,40.8 9.5,39.2 8.5,39', '8.7,42.6 9.4,43 9.4,41.5', '23.6,35.5 26.2,35.2 24,34.9', '36,36.2 36.6,36.3 37.1,36.65 38.7,36.7 40.7,37.1 42.35,37.12 44.75,37.15 44.5,38 44.8,39.7 48.9,38.4 52,36.8 52,30 34.5,30 35.5,33.2 35.9,35.2', '32.3,35 33.6,35.35 34.6,35.7 34,35 33,34.6'];
  const SEHIR = { 'İstanbul': [28.8, 41.12], 'Ankara': [32.85, 39.93], 'İzmir': [27.2, 38.42], 'Trabzon': [39.72, 40.9], 'Mersin': [34.64, 36.86], 'Edirne': [26.6, 41.62], 'Bursa': [29.06, 40.18], 'Van': [43.45, 38.45], 'Adana': [35.32, 37], 'Samsun': [36.33, 41.2], 'Antalya': [30.7, 36.95], 'Erzurum': [41.27, 39.9], 'Konya': [32.48, 37.87], 'Diyarbakır': [40.22, 37.91], 'Rize': [40.52, 40.95], 'Gaziantep': [37.38, 37.06], 'Esenler': [28.75, 41.1], 'Ankara AŞTİ': [32.8, 39.92], 'Bodrum': [27.5, 37.1], 'Kadıköy': [29.35, 40.96], 'Taksim': [28.78, 41.14], 'Alanya': [32, 36.6], 'Eskişehir': [30.52, 39.78], 'Nevşehir': [34.71, 38.62], 'Şanlıurfa': [38.79, 37.16], 'Kapıkule': [26.42, 41.7], 'Berlin': [13.4, 52.5], 'Paris': [2.35, 48.86], 'Roma': [12.5, 41.95], 'Amsterdam': [4.9, 52.37], 'Viyana': [16.37, 48.2], 'Madrid': [-3.7, 40.4], 'Tiflis': [44.8, 41.7], 'Londra': [-.1, 51.5] };
  const USTTE = new Set(['Mersin', 'Taksim', 'Esenler']);   // yakın komşusu olan şehirlerin adı üstte yazar
  const TR_GOSTER = ['İstanbul', 'Ankara', 'İzmir', 'Trabzon', 'Mersin', 'Edirne', 'Bursa', 'Van', 'Adana', 'Samsun', 'Antalya', 'Erzurum', 'Konya', 'Diyarbakır', 'Gaziantep', 'Eskişehir'];
  // yol üstündeki noktalar (denizden değil karadan gitsin)
  const BALKAN = [[26.5, 41.7], [23.3, 42.7], [20.5, 44.7]];
  const ARA = { 'İstanbul → Ankara': [[30.4, 40.75], [31.6, 40.73]], 'İzmir → Trabzon': [[29.4, 38.7], [32.85, 39.8], [36.2, 40.6], [38.4, 40.6]], 'Mersin → Edirne': [[33.9, 37.6], [32.5, 38.9], [30.5, 39.8], [29.5, 40.75], [28.8, 41.12]], 'Bursa → Van': [[30.5, 39.78], [32.85, 39.7], [35.5, 38.75], [38.3, 38.4], [41.5, 38.6], [42.2, 38.3]], 'Adana → Samsun': [[35, 37.7], [35.4, 38.7], [35.6, 40.2]], 'Antalya → Erzurum': [[32.4, 37.8], [35.4, 38.7], [37, 39.75], [39.5, 39.75]], 'Konya → Diyarbakır': [[34.3, 37.6], [35.3, 37.15], [37.4, 37.2], [38.8, 37.3]], 'Rize → Gaziantep': [[39.5, 40.5], [38.3, 39.6], [37.6, 38.2]],
    'Kapıkule → Berlin': [[23.3, 42.7], [20.5, 44.7], [19, 47.4], [14.4, 50.1]], 'İstanbul → Paris': [...BALKAN, [16, 45.8], [11.6, 48.1], [7.7, 48.6]], 'İzmir → Roma': [[28, 39.6], [26.9, 40.5], [24, 41.1], [21.4, 42], [20.5, 44.7], [16, 45.8], [12.3, 45.6], [11.3, 44.5]], 'Bursa → Amsterdam': [[29.3, 40.75], [28.8, 41.12], ...BALKAN, [16, 47.6], [11.1, 49.4], [7, 51]], 'Edirne → Viyana': [[23.3, 42.7], [20.5, 44.7], [19, 47.4]], 'Mersin → Madrid': [[32.5, 38.5], [29.5, 40.75], [28.8, 41.12], ...BALKAN, [16, 45.8], [9.2, 45.5], [5, 43.9], [2.8, 42.3], [-.9, 41.6]], 'Trabzon → Tiflis': [[40.6, 40.9], [41.7, 41.6], [43, 41.95]], 'Ankara → Londra': [[30.4, 40.75], [28.8, 41.12], ...BALKAN, [16, 47.6], [9.5, 49.5], [4.4, 50.6], [1.6, 50.95]],
    'Esenler → Ankara AŞTİ': [[30.4, 40.75], [31.6, 40.73]], 'İzmir → Bodrum': [[27.85, 37.85], [27.8, 37.35]], 'Antalya → Alanya': [[31.3, 36.88]], 'Bursa → Eskişehir': [[29.9, 39.95]], 'Konya → Nevşehir': [[33.9, 38.4]], 'Gaziantep → Şanlıurfa': [[38, 37.05]], 'Trabzon → Rize': [], 'Adana → Mersin': [], 'Kadıköy → Taksim': [[29.06, 41.06]] };
  const yumusak = n => { let d = `M${n[0][0]} ${n[0][1]}`; for (let i = 0; i < n.length - 1; i++) { const a = n[i - 1] || n[i], b = n[i], c = n[i + 1], e = n[i + 2] || c; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`; } return d; };
  let haritaDurum = null;
  // araclar: [{ id, ad, yol, kalan (yayın dk), sure, dis }] · sadece yoldakiler haritada, hepsi yol kamerasında
  function harita(el, tur, araclar) {
    if (!el) return;
    const yolda = araclar.filter(a => a.yol && a.kalan > 0), yollar = [...new Set(yolda.map(a => a.yol))], dis = yolda.some(a => a.dis);
    const noktalar = yollar.map(y => { const [a, b] = y.split(' → '); return { y, a, b, n: [SEHIR[a], ...(ARA[y] || []), SEHIR[b]].filter(Boolean) }; }).filter(r => r.n.length > 1);
    // görüş alanı: boşta Türkiye, yurt dışında bütün yol, kısa yolda o bölge
    let kutu = [X(25.2), Y(42.9), X(45.3), Y(35.3)];
    let yakin = false;
    if (noktalar.length) { const hep = noktalar.flatMap(r => r.n), xs = hep.map(p => X(p[0])), ys = hep.map(p => Y(p[1]));
      const g = Math.max(...xs) - Math.min(...xs);
      if (dis) kutu = [Math.min(...xs) - 40, Math.min(...ys) - 40, Math.max(X(30), Math.max(...xs)) + 40, Math.max(...ys) + 45];
      else if (g < 75) { const ox = (Math.min(...xs) + Math.max(...xs)) / 2, oy = (Math.min(...ys) + Math.max(...ys)) / 2; kutu = [ox - 120, oy - 53, ox + 120, oy + 53]; yakin = true; } }
    let [x0, y0, x1, y1] = kutu, w = x1 - x0, h = y1 - y0; const oran = 1000 / 440;
    if (w / h < oran) { const e = h * oran - w; x0 -= e / 2; w += e; } else { const e = w / oran - h; y0 -= e / 2; h += e; }
    const b = w / 1000;   // 1 ekran birimi
    const uc = new Set(noktalar.flatMap(r => [r.a, r.b])), sehirler = [...new Set([...(dis && w > 480 ? [] : TR_GOSTER), ...uc])];
    const etiket = s => { const p = SEHIR[s], u = uc.has(s); if (!p) return ''; if (!u && [...uc].some(v => Math.hypot(X(SEHIR[v][0]) - X(p[0]), Y(SEHIR[v][1]) - Y(p[1])) < 42 * b)) return '';
      return `<g transform="translate(${X(p[0])} ${Y(p[1])}) scale(${b})">${u ? '<circle class="vurgu" r="9" fill="none" stroke="#ffb020" stroke-width="3"/>' : ''}<circle r="${u ? 6 : 3.600}" fill="${u ? '#ffb020' : '#f4f1e6'}" stroke="#1b1b1b" stroke-width="1.500"/><text y="${USTTE.has(s) ? -12 : u ? 25 : 18}" class="sehir${u ? ' uc' : ''}">${esc(s)}</text></g>`; };
    const daglar = [[30, 37.4], [31.8, 37.2], [33.6, 37.1], [35.3, 37.8], [37, 37.9], [39.3, 39.1], [41, 38.6], [42.8, 37.7], [42, 39.5], [40.6, 40.55], [38.6, 40.45], [36.6, 40.6], [34.2, 41.3], [32.4, 41.1], [29.2, 39.9], [44.2, 39.6], [38, 38.9], [28.7, 37.6]];
    el.innerHTML = `<svg class="hrt" viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="Sefer haritası"><defs>
        <radialGradient id="hDeniz" cx=".5" cy=".4" r=".9"><stop offset="0" stop-color="#2c6c8f"/><stop offset="1" stop-color="#0f3349"/></radialGradient>
        <linearGradient id="hKara" x2="1" y2=".4"><stop offset="0" stop-color="#8fae62"/><stop offset=".45" stop-color="#b6ad6c"/><stop offset="1" stop-color="#a88a58"/></linearGradient></defs>
      <rect x="${x0 - w}" y="${y0 - h}" width="${w * 3}" height="${h * 3}" fill="url(#hDeniz)"/>
      <g fill="#56636a" stroke="#39454b" stroke-width="${1.2 * b}" stroke-linejoin="round">${AVRUPA.map(a => `<path d="${cizgi(a)}"/>`).join('')}</g>
      <g transform="translate(${3 * b} ${5 * b})" fill="#000" opacity=".35"><path d="${cizgi(ANADOLU)}"/><path d="${cizgi(TRAKYA)}"/></g>
      <g fill="url(#hKara)" stroke="#f7f0d4" stroke-width="${2 * b}" stroke-linejoin="round"><path d="${cizgi(ANADOLU)}"/><path d="${cizgi(TRAKYA)}"/></g>
      ${daglar.map(([a, e], i) => `<path transform="translate(${X(a)} ${Y(e)}) scale(${.42 + rnd(i) * .18})" d="M-13 7-3-9 3-1l4-5 9 13z" fill="#6f6238" opacity=".5"/>`).join('')}
      <g fill="#2f7599" stroke="#1d516d" stroke-width="${b}"><path d="${cizgi('42.4,38.45 42.9,38.75 43.5,39 43.6,38.7 43.2,38.55 43.3,38.3 42.7,38.3')}"/><path d="${cizgi('33.2,38.95 33.45,39 33.6,38.6 33.35,38.5')}"/></g>
      ${sehirler.filter(s => !uc.has(s)).map(etiket).join('')}
      ${noktalar.map((r, i) => `<path d="${yumusak(r.n.map(p => [X(p[0]), Y(p[1])]))}" fill="none" stroke="#1d1f22" stroke-width="${8 * b}" stroke-linecap="round" opacity=".85"/><path id="rota${i}" d="${yumusak(r.n.map(p => [X(p[0]), Y(p[1])]))}" fill="none" stroke="#ffd257" stroke-width="${2 * b}" stroke-dasharray="${8 * b} ${7 * b}" stroke-linecap="round"/>`).join('')}
      ${[...uc].map(etiket).join('')}
      ${yolda.map((a, i) => `<g class="harita-arac" data-i="${i}"><g class="yon">${aracCiz(tur, a.id)}</g></g>`).join('')}</svg>${yakin ? `<svg class="mini-hrt" viewBox="${X(25.2)} ${Y(42.6)} ${X(45.3) - X(25.2)} ${Y(35.5) - Y(42.6)}" aria-hidden="true"><path d="${cizgi(ANADOLU)}" fill="#b6ad6c"/><path d="${cizgi(TRAKYA)}" fill="#b6ad6c"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#ff3d3d" fill-opacity=".18" stroke="#ff3d3d" stroke-width="5"/></svg>` : ''}
      <div class="harita-bilgi">${noktalar.length ? noktalar.map(r => { const l = yolda.filter(a => a.yol === r.y); return `<div><b>${esc(r.a)} → ${esc(r.b)}</b><span data-rota="${esc(r.y)}">${l.length} ${tur === 'otobus' ? 'otobüs' : 'tır'}</span></div>`; }).join('') : `<div><b>${araclar.length ? 'Araçların garajda' : 'Henüz aracın yok'}</b><span>${araclar.length ? 'Sefere çıkınca yolu burada görürsün' : 'Alınca burada yola çıkar'}</span></div>`}</div>`;
    const zaman = Date.now();
    haritaDurum = { el, tur, yolda, noktalar, b, zaman };
    haritaAdim();
  }
  // tır gidip döner: sürenin ilk yarısı gidiş, ikinci yarısı dönüş
  function haritaAdim() {
    const d = haritaDurum; if (!d || !d.el.isConnected) { haritaDurum = null; return; }
    const gecen = (Date.now() - d.zaman) / 60000, sira = {};
    d.yolda.forEach((a, i) => {
      const ri = d.noktalar.findIndex(r => r.y === a.yol), p = ri >= 0 && d.el.querySelector('#rota' + ri), g = d.el.querySelector(`.harita-arac[data-i="${i}"]`); if (!p || !g) return;
      const n = sira[a.yol] = (sira[a.yol] ?? -1) + 1, kalan = Math.max(.15, a.kalan - Math.min(gecen, 1.5));
      const t = Math.min(1, Math.max(0, 1 - kalan / a.sure)), donus = t > .5, L = p.getTotalLength();
      // konvoy: öndeki yolun tam yerinde, arkadakiler aralıkla gelir; henüz çıkmayan ya da dönmüş olan görünmez
      const ham = (donus ? (1 - t) * 2 : t * 2) * L + (donus ? n : -n) * 96 * d.b, s = Math.max(0, Math.min(L, ham));
      g.style.display = n && (ham < 0 || ham > L) ? 'none' : '';
      const q = p.getPointAtLength(s), q2 = p.getPointAtLength(donus ? Math.max(0, s - 2 * d.b) : Math.min(L, s + 2 * d.b)), q1 = p.getPointAtLength(donus ? Math.min(L, s + 2 * d.b) : Math.max(0, s - 2 * d.b));
      const sol = q2.x < q1.x, aci = Math.max(-32, Math.min(32, Math.atan2(q2.y - q1.y, Math.abs(q2.x - q1.x)) * 180 / Math.PI));
      g.setAttribute('transform', `translate(${q.x} ${q.y}) scale(${d.b * .58})`);
      g.firstElementChild.setAttribute('transform', `${sol ? 'scale(-1 1)' : ''} rotate(${aci}) translate(-75 6)`);
      const y = d.el.querySelectorAll('[data-rota]'); const e = [...y].find(x => x.dataset.rota === a.yol);
      if (e && n === 0) { const ad = d.yolda.filter(x => x.yol === a.yol).length; e.textContent = `${ad} ${d.tur === 'otobus' ? 'otobüs' : 'tır'} · ${donus ? '↩️ dönüyor' : '➡️ gidiyor'} · ${Math.max(1, Math.ceil(a.kalan - gecen))} dk kaldı`; }
    });
  }

  // yol kamerası: yoldakiler asfaltta, bekleyenler garajın önünde
  function kamera(el, tur, araclar) {
    if (!el) return;
    const yolda = araclar.filter(a => a.kalan > 0), duran = araclar.filter(a => !(a.kalan > 0)), w = 1000, aralik = Math.min(190, 900 / Math.max(1, yolda.length));
    const garaj = `<g transform="translate(20 96)"><rect x="0" y="-70" width="250" height="70" fill="#59636d"/><path d="M-8-70h266l-14-14H6z" fill="${tur === 'otobus' ? '#c8202b' : '#e08a1e'}"/>${[0, 1, 2].map(i => `<rect x="${12 + i * 79}" y="-54" width="68" height="54" fill="#2a3036"/>${[0, 1, 2, 3].map(j => `<path d="M${12 + i * 79}-${46 - j * 9}h68" stroke="#3d454d" stroke-width="2"/>`).join('')}`).join('')}<text x="125" y="-73" class="kt" style="font-size:10px;fill:#fff">${tur === 'otobus' ? 'OTOBÜS GARAJI' : 'TIR GARAJI'}</text></g>`;
    el.innerHTML = `<svg viewBox="0 0 ${w} 210" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Yol"><defs><linearGradient id="kGok" x2="0" y2="1"><stop offset="0" stop-color="#5e8fc2"/><stop offset="1" stop-color="#f7d9a8"/></linearGradient></defs>
      <rect width="${w}" height="210" fill="url(#kGok)"/><g class="${yolda.length ? 'kay yavas' : ''}">${[0, 1000].map(o => `<path transform="translate(${o} 0)" d="M0 96 90 52l80 34 110-58 120 62 110-40 130 46 110-52 130 48 120-36v70H0z" fill="#7d95a3"/>`).join('')}</g>
      <rect y="92" width="${w}" height="40" fill="#7da354"/><g class="${yolda.length ? 'kay' : ''}">${[0, 1000].map(o => `<g transform="translate(${o} 0)">${[60, 190, 340, 470, 620, 760, 890].map((x, i) => agac(x, 112 + (i % 3) * 4, .42 + (i % 3) * .08, i)).join('')}</g>`).join('')}</g>
      ${duran.length || !yolda.length ? garaj : ''}${duran.map((a, i) => `<g transform="translate(${285 + i * 136} 124) scale(.8)" class="durgun">${aracCiz(tur, a.id)}${a.kuru ? '<text x="60" y="-72" class="kt" style="font-size:20px">⛽</text>' : ''}</g>`).join('')}
      <rect y="128" width="${w}" height="82" fill="#33373c"/><path d="M0 131h${w}M0 206h${w}" stroke="#e8e4d4" stroke-width="3"/><g class="${yolda.length ? 'kay hizli' : ''}"><path d="M0 168h2000" stroke="#f5f1e0" stroke-width="5" stroke-dasharray="50 50"/></g>
      ${yolda.map((a, i) => `<g transform="translate(${40 + i * aralik} ${i % 2 ? 160 : 198}) scale(${Math.min(1, aralik / 172)})"><g class="sarsil" style="animation-delay:${-i * .17}s">${aracCiz(tur, a.id)}</g></g>`).join('')}</svg>`;
  }

  // ===================================================== PETROL İSTASYONU
  // 🏪 istasyon marketi: x sol kenar, W genişlik · vitrinden raflar, dolap ve kasiyer görünür, kapı açılınca müşteri çıkar
  function market(x, W, gece, kasiyer) {
    const R = ['#e23b3b', '#f4b400', '#2f8fdd', '#35a853', '#f07c1f', '#8e44ad', '#f5f5f0', '#d81b60'], vx = 82, vw = W - 96, dolap = vw > 150 ? 58 : 0, rafB = vx + 4 + (vw > 130 ? 62 : 0), rafE = vx + vw - dolap - 4;
    const urun = (a, b, y, h, tohum) => { let o = '', p = a, i = 0; while (p < b - 6) { const w = 5 + Math.floor(rnd(tohum + i) * 5), boy = h * (.6 + rnd(tohum + i + 70) * .4), c = R[Math.floor(rnd(tohum + i + 30) * R.length)]; o += rnd(tohum + i + 9) > .45 ? `<rect x="${p}" y="${y - boy}" width="${w}" height="${boy}" rx="1" fill="${c}"/><rect x="${p + 1}" y="${y - boy * .65}" width="${w - 2}" height="2.500" fill="#fff" opacity=".7"/>` : `<path d="M${p} ${y}v-${boy * .6}q0-2 2-3v-${boy * .3}h${w - 4}v${boy * .3}q2 1 2 3v${boy * .6}z" fill="${c}"/><rect x="${p}" y="${y - boy * .5}" width="${w}" height="3" fill="#fff" opacity=".65"/>`; p += w + 1.5; i++; } return o; };
    const raflar = [204, 226, 248].map((y, i) => `<rect x="${rafB}" y="${y}" width="${rafE - rafB}" height="2.600" fill="#8d7b63"/>${urun(rafB + 2, rafE - 1, y, 16, i * 40 + W)}`).join('');
    const dx = rafE + 6, dolapCiz = dolap ? `<rect x="${dx}" y="184" width="50" height="76" rx="2" fill="#20303c"/><rect x="${dx + 3}" y="193" width="44" height="64" fill="#d8f3ff"/><text x="${dx + 25}" y="191" class="kt" style="font-size:6px;fill:#9fe0ff">SOĞUK İÇECEK</text>${[213, 234, 255].map((y, i) => `<path d="M${dx + 3} ${y}h44" stroke="#8fb4c4" stroke-width="1.500"/>${urun(dx + 5, dx + 47, y, 15, i * 33 + 7)}`).join('')}<path d="M${dx + 25} 193v64" stroke="#20303c" stroke-width="2.500"/><path d="M${dx + 22} 218v14M${dx + 28} 218v14" stroke="#e8eef2" stroke-width="1.500"/>` : '';
    const kx2 = vx + 8, kasa = vw > 130 ? `${kasiyer ? `<g class="calisir"><path d="M${kx2 + 14} 262v-20q0-8 12-8t12 8v20z" fill="#a83279"/><path d="M${kx2 + 19} 244h14v18h-14z" fill="#fff" opacity=".9"/><circle cx="${kx2 + 26}" cy="225" r="8" fill="#e2b08a"/><path d="M${kx2 + 17} 225q-1-11 9-11t9 11q-3-5-9-5t-9 5z" fill="#3b2217"/><circle cx="${kx2 + 23}" cy="226" r="1" fill="#1a120c"/><circle cx="${kx2 + 29}" cy="226" r="1" fill="#1a120c"/><path d="M${kx2 + 23} 229.500q3 2 6 0" stroke="#8a4a35" stroke-width="1" fill="none"/></g>` : ''}<rect x="${kx2 - 4}" y="246" width="60" height="16" fill="#7a4a2a"/><rect x="${kx2 - 4}" y="243" width="60" height="4" fill="#c99a63"/><rect x="${kx2 + 38}" y="233" width="15" height="10" rx="1.500" fill="#2b2f33"/><rect x="${kx2 + 40}" y="235" width="11" height="4" fill="#4dff7a"/><rect x="${kx2 - 2}" y="236" width="8" height="7" fill="#f4b400"/>` : '';
    const bolme = Math.max(1, Math.round(vw / 78)), serit = Math.ceil((W - 12) / 14), yesil = 'AÇIK';
    const kapiX = 18, kapiG = 50;
    return `<g transform="translate(${x} 0)">
      <ellipse cx="${W / 2}" cy="288" rx="${W / 2 + 10}" ry="5" fill="#000" opacity=".25"/>
      <g transform="translate(${W - 62} 106)"><rect width="38" height="20" rx="2" fill="#b9c0c6"/><circle cx="13" cy="10" r="7.500" fill="#5f6a73"/><g class="teker"><path d="M13 4v12M7 10h12" stroke="#c9d1d7" stroke-width="2"/></g><path d="M25 5h10M25 9h10M25 13h10" stroke="#7d868f" stroke-width="1.400"/></g><path d="M30 126v-22M27 104h6" stroke="#7d868f" stroke-width="2.500"/>
      <rect y="128" width="${W}" height="156" fill="${gece ? '#cfc6b4' : '#efe7d8'}"/><path d="${Array.from({ length: 9 }, (_, i) => `M0 ${176 + i * 12}h${W}`).join('')}" stroke="#000" stroke-width=".7" opacity=".1"/><rect y="262" width="${W}" height="22" fill="url(#pTas)"/><rect y="262" width="${W}" height="3" fill="#59524a"/>
      <rect x="-7" y="122" width="${W + 14}" height="7" rx="1.500" fill="#f7f4ec"/><rect x="-4" y="129" width="${W + 8}" height="30" fill="#b3232b"/><rect x="-4" y="129" width="${W + 8}" height="10" fill="#fff" opacity=".12"/><rect x="-4" y="156" width="${W + 8}" height="3" fill="#ffd257"/>
      <text x="${W / 2 + 1.5}" y="151.500" class="kt" style="font-size:19px;letter-spacing:3px;fill:#5d0d12">MARKET</text><text x="${W / 2}" y="150" class="kt${gece ? ' tabela-isik' : ''}" style="font-size:19px;letter-spacing:3px;fill:#fff">MARKET</text>${W > 250 ? `<text x="26" y="150" style="font-size:15px">☕</text><text x="${W - 42}" y="150" style="font-size:15px">🥐</text>` : ''}
      <rect x="${vx - 5}" y="175" width="${vw + 10}" height="90" fill="#3d444b"/><rect x="${vx}" y="180" width="${vw}" height="82" fill="${gece ? '#fff0bf' : '#f3ead2'}"/><rect x="${vx}" y="180" width="${vw}" height="4" fill="#fff"/><path d="${Array.from({ length: Math.max(1, Math.floor(vw / 60)) }, (_, i) => `M${vx + 18 + i * 60} 183h26`).join('')}" stroke="#fffbe0" stroke-width="4"/>${raflar}${dolapCiz}${kasa}
      <path d="M${vx} 180h${vw}v82h-${vw}z" fill="#9fd4ea" opacity="${gece ? .08 : .2}"/>${Array.from({ length: bolme }, (_, i) => `<path d="M${vx + (i + .25) * vw / bolme} 180h14l-26 82h-14z" fill="#fff" opacity=".2"/>`).join('')}${Array.from({ length: bolme - 1 }, (_, i) => `<path d="M${vx + (i + 1) * vw / bolme} 180v82" stroke="#3d444b" stroke-width="4"/>`).join('')}<rect x="${vx - 8}" y="263" width="${vw + 16}" height="5" fill="#d9d4c8"/>
      <g transform="translate(${vx + 5} 185)"><rect width="42" height="15" rx="4" fill="#101010" opacity=".88"/><text x="21" y="11" class="kt acik-neon" style="font-size:9px;fill:#4dff7a">${yesil}</text></g>
      <rect x="${kapiX - 5}" y="181" width="${kapiG + 10}" height="103" fill="#3d444b"/><rect x="${kapiX}" y="187" width="${kapiG}" height="97" fill="${gece ? '#ffe9a8' : '#d9c9a4'}"/><path d="M${kapiX + 6} 210h38M${kapiX + 6} 232h38M${kapiX + 6} 254h38" stroke="#8d7b63" stroke-width="2"/>${urun(kapiX + 7, kapiX + 44, 210, 13, 400)}${urun(kapiX + 7, kapiX + 44, 232, 13, 450)}${urun(kapiX + 7, kapiX + 44, 254, 13, 500)}<path d="M${kapiX} 276h${kapiG}v8h-${kapiG}z" fill="#8f8a80"/>
      <svg x="${kapiX}" y="187" width="${kapiG}" height="97" viewBox="0 0 ${kapiG} 97"><g class="kapi-sol"><rect width="25" height="97" fill="#a9d8ea" opacity=".72"/><path d="M4 0h8L2 60V20zM1 0v97M24 0v97" stroke="#59636d" stroke-width="1.800" fill="#fff" fill-opacity=".3"/><rect x="20" y="44" width="2.500" height="16" fill="#3d444b"/></g><g class="kapi-sag"><rect x="25" width="25" height="97" fill="#a9d8ea" opacity=".72"/><path d="M34 0h7L29 66V30zM26 0v97M49 0v97" stroke="#59636d" stroke-width="1.800" fill="#fff" fill-opacity=".3"/><rect x="27.500" y="44" width="2.500" height="16" fill="#3d444b"/></g></svg>
      <text x="${kapiX + kapiG / 2}" y="185.500" class="kt" style="font-size:5.500px;fill:#ffd257">24 SAAT</text><rect x="${kapiX - 8}" y="282" width="${kapiG + 16}" height="5" fill="#59524a"/>
      ${Array.from({ length: serit }, (_, i) => `<path d="M${4 + i * 14} 159h14l2 16q-7 8-14 0z" fill="${i % 2 ? '#fff' : '#c62a31'}"/>`).join('')}<path d="M4 159h${serit * 14}v4H4z" fill="#000" opacity=".16"/>
      ${vw > 110 ? `<g transform="translate(${vx + (vw > 220 ? 150 : 74)} 250)"><rect width="60" height="36" rx="2" fill="#2f6fc4"/><rect x="2" y="2" width="56" height="13" fill="#e5f5ff" opacity=".85"/><text x="30" y="27" class="kt" style="font-size:8.500px;fill:#fff">DONDURMA</text><path d="M30 2v13" stroke="#2f6fc4" stroke-width="2"/></g>` : ''}
      ${vw > 220 ? `<g transform="translate(${vx + 74} 246)"><rect width="66" height="40" fill="none" stroke="#59636d" stroke-width="2.500"/><path d="M33 0v40" stroke="#59636d" stroke-width="2"/>${[0, 1, 2, 3].map(i => `<g transform="translate(${9.5 + i * 15.5} 38)"><path d="M-5.500 0v-21q0-5 5.500-5t5.500 5V0z" fill="${i % 2 ? '#e08a1e' : '#4a90c9'}"/><rect x="-2.500" y="-31" width="5" height="5" fill="#7d868f"/><path d="M-3-20v17" stroke="#fff" stroke-width="1.500" opacity=".5"/></g>`).join('')}</g>` : ''}
      <g transform="translate(${vx + 8} 286)"><path d="M-8-15H8L6 0H-6z" fill="#8a4a2a"/><g class="agac"><circle cx="-5" cy="-21" r="7" fill="#3f7a30"/><circle cx="5" cy="-21" r="7" fill="#478a36"/><circle cy="-27" r="8" fill="#5aa045"/><circle cx="-4" cy="-28" r="1.800" fill="#ff6b81"/><circle cx="5" cy="-22" r="1.800" fill="#ffd257"/></g></g>
      <g class="market-musteri"><ellipse cx="43" cy="286" rx="9" ry="2.500" fill="#000" opacity=".3"/><g class="yuru-mus"><path d="M40 284v-19M46 284v-19" stroke="#2b3a55" stroke-width="5"/><path d="M34 244q9-5 18 0l-1 23H35z" fill="#3a8f6a"/><circle cx="43" cy="235" r="7.500" fill="#e9bd97"/><path d="M35 234q0-9 8-9t8 9q-8-5-16 0z" fill="#2a1a10"/><path d="M51 247l3 14" stroke="#3a8f6a" stroke-width="4.500" stroke-linecap="round"/><path d="M49 261h11l1 13H48z" fill="#f7f4ec"/><path d="M51 261q3-6 7 0" stroke="#b9b3a5" stroke-width="1.200" fill="none"/><text x="54.500" y="271" class="kt" style="font-size:6px;fill:#b3232b">M</text></g></g></g>`;
  }

  function istasyon(el, s) {   // s: { no, ad, petrol, depo, calisan: [id] } · istasyon yoksa el boş kalır
    if (!el) return;
    const gece = s.no === 3, pompa = s.no + 1, dolu = Math.min(1, s.petrol / s.depo), gelen = onceki.petrol != null && s.petrol > onceki.petrol; onceki.petrol = s.petrol;
    const kx = 400, kw = 150 + pompa * 105, px = i => kx + 62 + i * 105;
    const otomobil = c => `<g class="otomobil"><ellipse cx="50" cy="1" rx="52" ry="4" fill="#000" opacity=".3"/><path d="M2-9v-15q0-4 5-5l9-1 10-13q3-4 9-4h19q5 0 9 3l15 13 15 3q7 1 8 8v11z" fill="${c}"/><path d="M2-9v-5h99v5z" fill="#000" opacity=".25"/><path d="M22-30l8-11q1-2 4-2h9v13zM47-43h7q4 0 6 2l12 11H47z" fill="#cbe8f5"/><path d="M50-42l9 11" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M45-43v33M72-30v18" stroke="#000" stroke-width="1.100" opacity=".25"/><path d="M78-30l15 3" stroke="#fff" stroke-width="1.600" opacity=".4"/><rect x="50" y="-26" width="7" height="2" rx="1" fill="#000" opacity=".35"/><path d="M70-31l5-1v5h-4z" fill="${c}" stroke="#000" stroke-opacity=".3" stroke-width=".8"/><path d="M94-25q6 1 7 6h-6z" fill="#fff6b8"/><path d="M2-25h4v7H2z" fill="#ff4a3a"/><rect x="97" y="-14" width="6" height="4" rx="1.500" fill="#6d757c"/><rect x="0" y="-14" width="5" height="4" rx="1.500" fill="#6d757c"/>${teker(21, 8.5)}${teker(79, 8.5)}</g>`;
    const kisi = (x, y, c, sapka, ek = '', i = 0) => `<g transform="translate(${x} ${y})"><ellipse rx="10" ry="3" fill="#000" opacity=".3"/><g class="calisir" style="animation-delay:${-i * .6}s"><path d="M-5-2v-20h10v20M0-2v-16" stroke="#22303f" stroke-width="4.500" fill="none"/><path d="M-9-44h18l2 24H-11z" fill="${c}"/><path d="M-9-34h18" stroke="#fff" stroke-width="2.500" opacity=".75"/><path class="kol" d="M8-42 17-28" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cy="-52" r="7" fill="#e2b08a"/><path d="M-8-54q8-11 16 0h5v2H-8z" fill="${sapka}"/>${ek}</g></g>`;
    const C = new Set(s.calisan), ekip = [['pompa', kx + 118, 300, '#d35400', '#d35400'], ['pompa2', kx + 228, 300, '#1f6fb5', '#1f6fb5'], ['kasa', kx + kw + 112, 302, '#a83279', '#5a2d1a'], ['usta', 250, 312, '#3f4a54', '#222'], ['yikama', 1120, 318, '#1b9aa0', '#1b9aa0']];
    const cisim = { 1: '<path d="M0 250 160 178l150 56 190-92 210 88 180-66 310 70v60H0z" fill="#8aa08f"/>', 2: Array.from({ length: 15 }, (_, i) => { const h = 70 + rnd(i) * 110, x = i * 82; return `<rect x="${x}" y="${262 - h}" width="74" height="${h}" fill="${['#8094a5', '#6f8394', '#94a5b3'][i % 3]}"/>${Array.from({ length: Math.floor(h / 22) * 3 }, (_, j) => `<rect x="${x + 10 + (j % 3) * 21}" y="${270 - h + Math.floor(j / 3) * 22}" width="11" height="11" fill="${rnd(i * 9 + j) > .55 ? '#ffe9a6' : '#c3d7e2'}" opacity=".8"/>`).join('')}`; }).join(''), 3: `${Array.from({ length: 40 }, (_, i) => `<circle class="yildiz" style="animation-delay:${-rnd(i) * 4}s" cx="${rnd(i) * 1200}" cy="${rnd(i + 50) * 170}" r="${1 + rnd(i + 9)}" fill="#fff"/>`).join('')}<circle cx="1080" cy="66" r="30" fill="#f6f1d8"/><circle cx="1068" cy="58" r="27" fill="#101a35"/><path d="M0 250 200 190l220 50 260-70 240 62 280-40v70H0z" fill="#1d2a45"/>` }[s.no];
    el.innerHTML = `<svg viewBox="0 0 1200 430" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(s.ad)}"><defs><linearGradient id="iGok" x2="0" y2="1"><stop offset="0" stop-color="${gece ? '#070d1f' : '#5aa2dc'}"/><stop offset="1" stop-color="${gece ? '#2d3a63' : '#ffe6bf'}"/></linearGradient><linearGradient id="iIsik" x2="0" y2="1"><stop offset="0" stop-color="#fff4c4" stop-opacity="${gece ? .5 : .22}"/><stop offset="1" stop-color="#fff4c4" stop-opacity="0"/></linearGradient><linearGradient id="iCelik" x2="0" y2="1"><stop offset="0" stop-color="#f4f7f9"/><stop offset=".5" stop-color="#b9c3cb"/><stop offset="1" stop-color="#7d8891"/></linearGradient><clipPath id="iTank"><rect x="36" y="216" width="168" height="66" rx="33"/></clipPath></defs>
      <rect width="1200" height="270" fill="url(#iGok)"/>${cisim}<rect y="252" width="1200" height="92" fill="${gece ? '#5c6167' : '#a7a9a6'}"/><path d="M0 290h1200M180 252l-60 92M470 252l-20 92M760 252l20 92M1040 252l60 92" stroke="#000" opacity=".1" stroke-width="2"/>
      <rect y="344" width="1200" height="86" fill="#2e3236"/><path d="M0 346h1200" stroke="#e8e4d4" stroke-width="4"/><path d="M0 388h1200" stroke="#f5f1e0" stroke-width="5" stroke-dasharray="46 40"/>
      <g><path d="M60 282v14M180 282v14" stroke="#59636d" stroke-width="10"/><rect x="36" y="216" width="168" height="66" rx="33" fill="url(#iCelik)"/><g clip-path="url(#iTank)"><rect class="sivi" x="36" y="${282 - 66 * dolu}" width="168" height="66" fill="#e08a1e" opacity=".85"/></g><rect x="36" y="216" width="168" height="66" rx="33" fill="none" stroke="#59636d" stroke-width="3"/><text x="120" y="256" class="kt" style="font-size:17px;fill:#16181b">%${Math.round(dolu * 100)}</text><text x="120" y="208" class="kt" style="font-size:12px;fill:${gece ? '#fff' : '#1b1b1b'}">PETROL DEPOSU</text></g>
      ${market(kx + kw + 22, 1172 - kx - kw - 22, gece, s.calisan.includes('kasa'))}
      <g transform="translate(330 0)"><rect x="0" y="120" width="9" height="180" fill="#59636d"/><rect x="-32" y="66" width="74" height="106" rx="6" fill="#14171a" stroke="#e08a1e" stroke-width="3"/><text x="5" y="88" class="kt" style="font-size:22px">⛽</text>${['BENZİN', 'MOTORİN', 'LPG'].map((t, i) => `<text x="-26" y="${110 + i * 22}" class="kt" style="font-size:8px;text-anchor:start;fill:#cfd6dc">${t}</text><rect x="12" y="${101 + i * 22}" width="24" height="12" fill="#000"/><text x="24" y="${110.5 + i * 22}" class="kt" style="font-size:9px;fill:#4dff7a">${['1000', '980', '540'][i]}</text>`).join('')}</g>
      <path d="M${kx + 10} 148h${kw - 20}l26 146H${kx - 16}z" fill="url(#iIsik)"/>${Array.from({ length: pompa }, (_, i) => `<g transform="translate(${px(i)} 296)"><rect x="-26" y="-4" width="52" height="8" rx="3" fill="#d9d9d4"/><rect x="-15" y="-62" width="30" height="58" rx="4" fill="${['#c8202b', '#1f6fb5', '#1b8f6a', '#e08a1e'][i]}"/><rect x="-10" y="-56" width="20" height="14" fill="#0d1210"/><text y="-46" class="kt pompa-sayi" style="font-size:8px;fill:#4dff7a">${100 + i * 35}</text><path d="M15-44q14 4 10 22t-8 14" fill="none" stroke="#1b1b1b" stroke-width="3"/><text y="-22" class="kt" style="font-size:11px;fill:#fff">${i + 1}</text></g>`).join('')}
      <path d="M${kx + 24} 148h11v152h-11zM${kx + kw - 36} 148h11v152h-11z" fill="#dfe4e8"/><rect x="${kx - 10}" y="112" width="${kw + 20}" height="38" rx="5" fill="#f6f6f3"/><rect x="${kx - 10}" y="138" width="${kw + 20}" height="12" fill="#e08a1e"/><text x="${kx + kw / 2}" y="132" class="kt" style="font-size:15px;fill:#b3232b">${esc(s.ad).toLocaleUpperCase('tr')}</text>
      ${ekip.filter(e => C.has(e[0]) && !(e[0] === 'kasa' && 1172 - kx - kw - 22 - 96 > 130)).map(([id, x, y, c, sp], i) => kisi(x, y, c, sp, id === 'yikama' ? '<path class="su" d="M17-28q16-4 26 12" stroke="#9fdcff" stroke-width="3" stroke-dasharray="4 4" fill="none"/>' : '', i)).join('')}${C.has('yikama') ? `<g transform="translate(1096 338) scale(.9)">${otomobil('#7b3fa0')}${[0, 1, 2, 3].map(i => `<circle class="kopuk" style="animation-delay:${-i * .5}s" cx="${22 + i * 18}" cy="${-34 - (i % 2) * 8}" r="${4 + i % 3}" fill="#fff"/>`).join('')}</g>` : ''}
      ${['#1f6fb5', '#d8d8d4', '#b3232b'].slice(0, pompa - 1).map((c, i) => `<g class="musteri" style="--dur:${px(i) - 70}px;--sur:${17 + i * 2}s;--gec:${-i * 6.3}s"><g transform="translate(0 ${326 + i * 5})">${otomobil(c)}</g></g>`).join('')}
      <g class="gecen"><g transform="translate(0 380)">${otomobil('#3f4a54')}</g></g><g class="gecen ters"><g transform="translate(0 424) scale(-1 1)">${tir('konteyner')}</g></g>
      ${gelen ? `<g class="tanker-gelir"><g transform="translate(0 338) scale(1.15)">${tir('tanker')}</g></g>` : ''}</svg>`;
  }

  return { ciftlik, harita, haritaAdim, kamera, istasyon, aracCiz };
})();
