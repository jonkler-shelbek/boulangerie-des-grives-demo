(() => {
  const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)], racine = document.documentElement;
  const anime = racine.classList.contains('anime') && window.gsap && window.ScrollTrigger;
  if (!anime) racine.classList.remove('anime');

  // Horaires et salutations, à l'heure de Paris, revus chaque minute. Jours fériés, 24 décembre : horaires à confirmer avec la boulangerie
  const particulier = d => {
    const a = d.getUTCFullYear(), c = Math.floor(a / 100), g = a % 19, e = (c - (c >> 2) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = e - (e / 28 | 0) * (1 - (29 / (e + 1) | 0) * ((21 - g) / 11 | 0)), l = i - (a + (a >> 2) + i + 2 - c + (c >> 2)) % 7;
    const paques = Date.UTC(a, 2, 28 + l), ecart = Math.round((d - paques) / 864e5);
    return [1, 39, 50].includes(ecart) || ['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-24', '12-25'].includes(`${d.getUTCMonth() + 1}-${d.getUTCDate()}`);
  };
  const dit = (s, t) => { const e = $(s); if (e.textContent !== t) e.textContent = t; };
  const horloge = () => {
    const [mois, date, annee, h, m] = new Date().toLocaleString('en-US', { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Paris' }).split(/\D+/).map(Number), heure = h + m / 60;
    const jour = new Date(Date.UTC(annee, mois - 1, date)), demain = new Date(+jour + 864e5), special = particulier(jour), n = String(jour.getUTCDay());
    let ferme; $$('[data-jours]').forEach(e => { const oui = e.dataset.jours.split(' ').includes(n); e.classList.toggle('jour', oui && !special); if (oui) ferme = Number(e.dataset.ferme); });
    dit('#etat', special ? 'Horaires du jour à\u00a0confirmer' : heure < 7 ? 'Ouvre à 7\u00a0h' : heure < ferme ? `Ouvert jusqu’à ${ferme}\u00a0h` : particulier(demain) ? 'Fermé, horaires de demain à\u00a0confirmer' : 'Fermé, ouvre demain à 7\u00a0h');
    dit('#titre-sortie', heure >= 18 || heure < 4 ? 'Bonne soirée\u00a0!' : 'Bonne journée\u00a0!');
  };
  horloge(); setInterval(horloge, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) horloge(); });

  // Un rayon s'ouvre en plein écran ; le bouton retour du téléphone le referme
  $$('[data-rayon]').forEach(b => b.addEventListener('click', () => { $('#rayon-' + b.dataset.rayon).showModal(); history.pushState({ rayon: 1 }, ''); }));
  $$('dialog').forEach(d => { $('[data-ferme-rayon]', d).addEventListener('click', () => d.close()); d.addEventListener('close', () => { if (history.state?.rayon) history.back(); }); });
  addEventListener('popstate', () => $('dialog[open]')?.close());
  // toute la surface d'une famille ouvre son rayon, pas seulement le bouton
  $$('.lot:has([data-rayon])').forEach(l => l.addEventListener('click', e => { if (!e.target.closest('a,button') && !getSelection().toString()) $('[data-rayon]', l).click(); }));

  if (!anime) return;
  const vitrine = $('#vitrine'), piste = $('.piste');
  piste.removeAttribute('tabindex'); // seulement utile quand la vitrine se fait défiler à la main
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Miettes sous le doigt, sur les pains et les gâteaux
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-miettes]') || e.target.closest('a,button')) return;
    for (let i = 0; i < 14; i++) {
      const m = document.createElement('span'), t = 4 + Math.random() * 9, x = e.clientX, y = e.clientY, dx = (Math.random() - .5) * 150, haut = 20 + Math.random() * 50;
      m.className = 'miette'; m.style.cssText = `width:${t}px;height:${t * .8}px;background:${['#c98a45', '#a8642a', '#e0b070', '#8a4d1f'][i % 4]}`; document.body.append(m);
      m.animate([{ transform: `translate(${x}px,${y}px)`, easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: `translate(${x + dx * .55}px,${y - haut}px) rotate(${dx * 2}deg)`, offset: .32, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${x + dx}px,${y + 150 + Math.random() * 90}px) rotate(${dx * 6}deg)`, opacity: 0 }], { duration: 480 + Math.random() * 120 }).finished.then(() => m.remove(), () => m.remove());
    }
  });

  // Suites d'images. shortcut: le format est choisi au chargement ; recharger après une rotation si un jour cela gêne
  const format = matchMedia('(max-aspect-ratio: 1/1)').matches ? 'tel' : 'ordi';
  const suite = (nom, n) => {
    const vues = [], toiles = new Set(), saute = i => nom !== 'mangue' && i % 2 && (i < 20 || i > 43 && i < n - 1), /* même règle que DESIGN/blender/vues.py : porte immobile, une vue sur deux suffit */ prend = i => { if (vues[i] || saute(i)) return; const v = vues[i] = new Image(); v.fetchPriority = 'low'; v.onload = () => toiles.forEach(f => f()); v.src = `vues/${nom}-${String(i).padStart(2, '0')}.webp`; };
    return { nom, n, vues, toiles, pret: () => { let q = 0; for (let i = 0; i < n; i++) if (saute(i) || vues[i]?.complete) q++; return q / n; }, charge: (pas = 1) => { for (let i = 0; i < n; i += pas) prend(i); prend(n - 1); } };
  };
  // Entre deux vues, l'image suit la caméra : chaque vue est agrandie et déplacée pour que le plan visé (la porte, puis le comptoir) tombe au bon endroit, puis fondue dans la suivante
  const camera = window.CAMERA[format], focale = format === 'tel' ? 32 / 36 * 1.690 / .780 : 27 / 36; // en largeurs d'image
  const vise = (c, z, y) => { const [cx, cy, cz, a, sx, sy] = c, X = -cx, Y = y - cy, d = Y * Math.cos(a) - X * Math.sin(a), m = Math.max(1, format === 'tel' ? 1.690 / .780 : 1); return [focale * (X * Math.cos(a) + Y * Math.sin(a)) / d - sx * m, -focale * (z - cz) / d + sy * m]; };
  const recale = (de, vers, y) => { const A1 = vise(de, 1.2, y), A2 = vise(de, 2.2, y), B1 = vise(vers, 1.2, y), B2 = vise(vers, 2.2, y), e = (B2[1] - B1[1]) / (A2[1] - A1[1]); return [e, B1[0] - e * A1[0], B1[1] - e * A1[1]]; };
  const toile = (section, S, depart) => {
    const c = $('canvas', section), x = c.getContext('2d'), etat = { i: depart }, suitCamera = S === Rue;
    const la = k => S.vues[k]?.complete && S.vues[k].naturalWidth ? S.vues[k] : null;
    const pose = (v, [e, dx, dy] = [1, 0, 0]) => { const k = Math.max(c.width / v.naturalWidth, c.height / v.naturalHeight), l = v.naturalWidth * k, h = v.naturalHeight * k; x.drawImage(v, c.width / 2 + dx * l - l * e / 2, c.height / 2 + dy * l - h * e / 2, l * e, h * e); };
    let repos;
    const dessine = arret => {
      if (!c.width) return;
      clearTimeout(repos); if (arret !== true) repos = setTimeout(dessine, 120, true); // à l'arrêt, une seule vue, celle d'avant : agrandie, elle couvre toujours l'écran
      const k = Math.min(S.n - 2, Math.floor(etat.i)); let p = k, q = k + 1; // si une vue manque encore, la caméra permet de glisser entre ses voisines
      if (suitCamera) { while (p > 0 && !la(p)) p--; while (q < S.n - 1 && !la(q)) q++; }
      const a = la(p), b = la(q), part = (etat.i - p) / (q - p), f = arret === true ? +(part > .99) : gsap.utils.clamp(0, 1, (part - .3) / .4);
      if (a && b) {
        const ici = suitCamera && camera[k].map((v, j) => v + (camera[k + 1][j] - v) * (etat.i - k)), plan = suitCamera && camera[k + 1][1] < -1.4 ? .08 : 4.7;
        if (f < .99) pose(a, ici ? recale(camera[p], ici, plan) : undefined); if (f > .01) { x.globalAlpha = f; pose(b, ici ? recale(camera[q], ici, plan) : undefined); x.globalAlpha = 1; }
        return;
      }
      let v; for (let d = 0; d < S.n && !v; d++) v = la(Math.round(etat.i) - d) || la(Math.round(etat.i) + d); if (v) pose(v); // vues pas encore arrivées : la plus proche
    };
    const taille = () => { const d = Math.min(devicePixelRatio, 1.5), l = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (l !== c.width || h !== c.height) { c.width = l; c.height = h; } dessine(); };
    S.toiles.add(dessine); addEventListener('resize', taille); taille(); return { etat, dessine };
  };
  const nRue = Number($('#rue').dataset.vues), Rue = suite('rue-' + format, nRue), Coupe = suite('mangue', 34);
  const rue = $('#rue'), coupe = $('#coupe'), sortie = $('#sortie'), A = toile(rue, Rue, 0), B = toile(coupe, Coupe, 0), D = toile(sortie, Rue, 40);
  // les vues de la rue partent au premier geste, pendant que le papier se soulève : une sur quatre d'abord
  addEventListener('scroll', () => { Rue.charge(4); Rue.charge(); }, { once: true, passive: true });
  // les photos du comptoir partent hors écran : sans cela le navigateur les demanderait trop tard
  ScrollTrigger.create({ trigger: vitrine, start: 'top 250%', once: true, onEnter: () => $$('img', vitrine).forEach(i => { i.loading = 'eager'; }) });
  ScrollTrigger.create({ trigger: vitrine, start: 'top top', once: true, onEnter: () => Coupe.charge() });

  const papier = $('#ouverture'), leve = () => papier.offsetHeight * .9;
  const lien = (section, start = 'top top') => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start, end: 'bottom bottom', scrub: .35 } });
  // Une étiquette se plante par la pointe ; elle ne ressort plus
  const plante = (liste, st) => { gsap.set(liste, { scale: .85, rotation: -9 }); ScrollTrigger.create({ once: true, ...st, onEnter: () => gsap.to(liste, { opacity: 1, scale: 1, rotation: 0, duration: .55, ease: 'back.out(2.2)', stagger: .07 }) }); };
  const part = (section, q) => ({ trigger: section, start: () => { const d = section === rue ? leve() : 0; return `top+=${Math.round(d + (section.offsetHeight - innerHeight - d) * q)} top`; } });

  // Le papier se soulève, les produits montent à des vitesses différentes
  $$('.tas picture').forEach((p, i) => gsap.to(p, { y: () => -innerHeight * [.05, .1, .16, .24, .3, .38][i], ease: 'none', scrollTrigger: { trigger: papier, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } }));
  $('#mot a').addEventListener('focus', () => { if (scrollY < leve() * .6) scrollTo({ top: leve() * .8, behavior: 'instant' }); });  // au clavier, le lien est sous le papier
  lien(rue, () => `top+=${leve()} top`).to('#mot', { autoAlpha: 0, y: 24, duration: .05 }, .02).to('#rue .demo', { opacity: 0, duration: .1 }, .74)
    .to(A.etat, { i: nRue - 1, duration: .86, ease: p => p + Math.sin(p * 6.2832) * .072, onUpdate: A.dessine }, 0) // plus lent au milieu : on voit la porte s'ouvrir
    .to('.arrivee', { autoAlpha: 1, duration: .05 }, .84).fromTo('#bonjour', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .07 }, .87).to({}, { duration: .06 }, .94);
  plante($$('.arrivee .pique'), part(rue, .9));
  // Pousser la porte : le même trajet que le défilement, joué d'une traite. Le moindre geste rend la main
  const trajet = { y: 0 }; let marcheSeule;
  const rendLaMain = () => { marcheSeule?.kill(); marcheSeule = null; rue.classList.remove('pousse'); };
  const avance = (y, duree, fin) => {
    rendLaMain(); rue.classList.add('pousse'); trajet.y = scrollY;
    marcheSeule = gsap.to(trajet, { y, duration: duree, ease: t => t < .2 ? t * t * 3.125 : t > .8 ? 1 - (1 - t) ** 2 * 3.125 : (t - .1) * 1.25, /* pas de marche régulier, départ et arrêt adoucis */ onUpdate: () => scrollTo({ top: trajet.y, behavior: 'instant' }), onComplete: () => { rendLaMain(); fin?.(); } });
  };
  const entre = async clavier => {
    const debut = rue.offsetTop + leve(), fin = rue.offsetTop + rue.offsetHeight - innerHeight, reste = (fin - scrollY) / (fin - debut); if (reste < .1 || marcheSeule) return;
    Rue.charge(4); Rue.charge(); rue.classList.add('pousse');
    for (let i = 0; i < 15 && Rue.pret() < .7; i++) await new Promise(ok => setTimeout(ok, 100)); // 1,5 s au plus, le temps que les vues arrivent
    if (rue.classList.contains('pousse')) avance(fin, 1.6 + 5 * Math.min(1, reste), () => clavier && $('#bonjour').focus({ preventScroll: true }));
  };
  $('#rue .ecran').addEventListener('click', e => { e.preventDefault(); entre(!e.detail); });
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, rendLaMain, { passive: true }));

  // La vitrine : le défilement fait longer le comptoir. Les photos restent en retrait derrière la vitre, les noms sont peints dessus
  const reflet = Object.assign(document.createElement('div'), { className: 'reflet' }); $('.scene-vitrine').append(reflet);
  const dist = () => piste.offsetWidth - innerWidth, regle = () => { vitrine.style.height = innerHeight + dist() * (innerWidth > innerHeight ? .55 : .85) + 'px'; };
  regle(); ScrollTrigger.addEventListener('refreshInit', regle);
  // Au clavier, un rayon hors de l'écran s'amène tout seul
  piste.addEventListener('focusin', e => { const r = e.target.getBoundingClientRect(); if (r.left >= 0 && r.right <= innerWidth) return; const x = r.left - piste.getBoundingClientRect().left - (innerWidth - r.width) / 2; scrollTo({ top: vitrine.offsetTop + gsap.utils.clamp(0, 1, x / dist()) * (vitrine.offsetHeight - innerHeight), behavior: 'instant' }); });
  const cours = { trigger: vitrine, start: 'top top', end: 'bottom bottom', scrub: .35, invalidateOnRefresh: true };
  const penche = gsap.quickTo('#vitrine .pique span', 'rotation', { duration: .5, ease: 'power3' });
  const marche = gsap.to(piste, { x: () => -dist(), ease: 'none', scrollTrigger: { ...cours, onUpdate: s => penche(gsap.utils.clamp(-7, 7, s.getVelocity() / -400)) } });
  ScrollTrigger.addEventListener('scrollEnd', () => penche(0));
  gsap.fromTo(reflet, { x: () => innerWidth }, { x: () => -innerWidth * .5, ease: 'none', scrollTrigger: { ...cours } });
  const passe = t => ({ containerAnimation: marche, trigger: t, start: 'left right', end: 'right left', scrub: true });
  $$('.rayon').forEach(r => {
    $$('.photo', r).forEach(p => {
      gsap.fromTo($('.fond', p), { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: passe(p) });
      if ($('.pique', p)) plante($$('.pique', p), { containerAnimation: marche, trigger: p, start: 'left 62%' });
    });
    $$('.colonne', r).forEach(c => gsap.fromTo($('.photo', c), { clipPath: 'inset(0% 0% 34% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { containerAnimation: marche, trigger: c, start: 'left 96%', end: 'left 45%', scrub: true } }));  // la photo se découvre comme un plateau qu'on tire
    gsap.fromTo($('h3', r), { x: () => innerWidth * .1 }, { x: () => -innerWidth * .06, ease: 'none', scrollTrigger: passe(r) });
  });

  const [avant, apres] = $$('#titre-coupe span');
  lien(coupe).to(B.etat, { i: 33, duration: .66, onUpdate: B.dessine }, .14).to(avant, { opacity: 0, y: -24, duration: .05 }, .36).fromTo(apres, { y: 24 }, { opacity: 1, y: 0, duration: .06 }, .42).fromTo('#signature>p', { y: 26 }, { opacity: 1, y: 0, duration: .05 }, .66).fromTo('#signature .losange', { scale: .85, rotation: 4 }, { opacity: 1, scale: 1, rotation: 0, duration: .06 }, .72).to({}, { duration: .1 }, .84);
  // La carte : chaque produit glisse et tourne un peu sur son pan de couleur
  $$('.produit').forEach((p, i) => gsap.fromTo(p, { y: 46, rotation: i % 2 ? 7 : -7 }, { y: -30, rotation: i % 2 ? -3 : 3, ease: 'none', scrollTrigger: { trigger: p.parentElement, start: 'top bottom', end: 'bottom top', scrub: .35 } }));
  // Les lettres se posent comme une étiquette sur la vitre, une seule fois
  $$('.lot h2, .lot h3, #titre-creations, .trompe h3, .flan h4, #venir h2').forEach(h => { gsap.set(h, { opacity: 0, y: 34, rotation: -2.5, transformOrigin: '0 100%' }); ScrollTrigger.create({ trigger: h, start: 'top 90%', once: true, onEnter: () => gsap.to(h, { opacity: 1, y: 0, rotation: 0, duration: .55, ease: 'back.out(1.6)' }) }); });
  // Les créations : le nom se cale contre la photo, qui avance un peu dans son cadre
  $$('.couche').forEach((c, i) => { const lit = { trigger: c, start: 'top bottom', end: 'top 45%', scrub: .35 }; gsap.fromTo($('img', c), { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: .35 } }); gsap.fromTo($('h3', c), { x: () => innerWidth * (i % 2 ? .1 : -.1) }, { x: 0, ease: 'power1.out', scrollTrigger: lit }); gsap.fromTo($('ul', c), { x: () => innerWidth * (i % 2 ? -.06 : .06), opacity: 0 }, { x: 0, opacity: 1, ease: 'power1.out', scrollTrigger: { ...lit, end: 'top 60%' } }); });
  // Le brunch : le mot se lève derrière la table, comme un soleil
  const matin = { trigger: '#brunch', start: 'top 80%', end: 'top 5%', scrub: .35 };
  gsap.fromTo('#titre-brunch span', { y: () => innerHeight * .13 }, { y: 0, ease: 'power1.out', scrollTrigger: matin }); gsap.fromTo('.table', { y: () => innerHeight * .1, rotation: -4 }, { y: 0, rotation: 0, ease: 'power1.out', scrollTrigger: { ...matin } });
  // On ressort : la même rue, à l'envers
  lien(sortie).to(D.etat, { i: 0, duration: .8, onUpdate: D.dessine }, 0).fromTo('#titre-sortie', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .12 }, .3).to({}, { duration: .2 });

  // Rotation : on retrouve la même section, au même avancement
  const lieux = $$('main > section'), course = s => Math.max(1, s.matches('.scene,#vitrine') ? s.offsetHeight - innerHeight : s.offsetHeight); let large = innerWidth, place;
  addEventListener('scroll', () => { if (innerWidth !== large) return; const s = lieux.findLast(e => e.offsetTop <= scrollY + 1) || lieux[0]; place = [s, (scrollY - s.offsetTop) / course(s)]; }, { passive: true });
  ScrollTrigger.addEventListener('refresh', () => { if (innerWidth === large) return; large = innerWidth; if (place) scrollTo(0, place[0].offsetTop + place[1] * course(place[0])); });

  const tete = $('header');
  ScrollTrigger.create({ trigger: rue, start: () => `top+=${leve() * .45} top`, end: () => `top+=${leve() + (rue.offsetHeight - innerHeight - leve()) * .93} top`, toggleClass: { targets: tete, className: 'dehors' } }); // devant la boutique, rien d'autre que la boutique
  [['#ouverture', 'ouvre', 60], ['#vitrine', 'plein', 60], ['#coupe', 'plein', 60], ['#creations', 'plein', 60], ['#brunch', 'plein', 60], ['#carte', 'plein', 60], ['#venir', 'plein', 320]].forEach(([t, c, a]) => ScrollTrigger.create({ trigger: t, start: `top ${a}px`, end: t === '#venir' ? () => ScrollTrigger.maxScroll(window) + 10 : `bottom ${t === '#brunch' ? 0 : a}px`, toggleClass: { targets: tete, className: c } }));
  document.fonts.ready.then(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView(); });
})();
