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
    const [titre, detail] = special ? ['Horaires', 'à\u00a0confirmer'] : heure < 7 ? ['Bientôt', 'dès 7\u00a0h'] : heure < ferme ? ['Ouvert', `jusqu’à ${ferme}\u00a0h`] : particulier(demain) ? ['À demain', 'horaires à\u00a0confirmer'] : ['À demain', 'dès 7\u00a0h'];
    dit('#pancarte strong', titre); dit('#pancarte span', detail);
    const soir = heure >= 18 || heure < 4; dit('#bonjour', soir ? 'Bonsoir\u00a0!' : 'Bonjour\u00a0!'); dit('#titre-sortie', soir ? 'Bonne soirée\u00a0!' : 'Bonne journée\u00a0!');
  };
  horloge(); setInterval(horloge, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) horloge(); });

  // Un rayon s'ouvre en plein écran ; le bouton retour du téléphone le referme
  $$('[data-rayon]').forEach(b => b.addEventListener('click', () => { $('#rayon-' + b.dataset.rayon).showModal(); history.pushState({ rayon: 1 }, ''); }));
  $$('dialog').forEach(d => { $('[data-ferme-rayon]', d).addEventListener('click', () => d.close()); d.addEventListener('close', () => { if (history.state?.rayon) history.back(); }); });
  addEventListener('popstate', () => $('dialog[open]')?.close());

  if (!anime) return;
  const vitrine = $('#vitrine'), piste = $('.piste');
  piste.removeAttribute('tabindex'); // seulement utile quand la vitrine se fait défiler à la main
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // La pancarte se balance quand on la touche
  const pancarte = $('#pancarte'); let elan;
  const balance = s => {
    const t = new DOMMatrix(getComputedStyle(pancarte).transform), ici = Math.atan2(t.b, t.a) * 180 / Math.PI; elan?.cancel(); // repart de sa position
    elan = pancarte.animate([ici, 12 * s, -6 * s, 2 * s, 0].map(d => ({ transform: `rotate(${d}deg)`, easing: 'ease-in-out' })), 600);
  };
  pancarte.addEventListener('pointerdown', e => { const r = pancarte.getBoundingClientRect(); balance(e.clientX < r.left + r.width / 2 ? 1 : -1); });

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
    const vues = [], toiles = new Set(), prend = i => { if (vues[i]) return; const v = vues[i] = new Image(); v.onload = () => toiles.forEach(f => f()); v.src = `vues/${nom}-${format}-${String(i).padStart(2, '0')}.webp`; };
    return { n, vues, toiles, charge: (pas = 1) => { for (let i = 0; i < n; i += pas) prend(i); prend(n - 1); } };
  };
  const toile = (section, S, depart) => {
    const c = $('canvas', section), x = c.getContext('2d'), etat = { i: depart };
    const dessine = () => {
      const k = Math.round(etat.i); let v;
      for (let d = 0; d < S.n && !v; d++) v = [S.vues[k - d], S.vues[k + d]].find(q => q?.complete && q.naturalWidth);
      if (!v || !c.width) return;
      const e = Math.max(c.width / v.naturalWidth, c.height / v.naturalHeight), l = v.naturalWidth * e, h = v.naturalHeight * e; x.drawImage(v, (c.width - l) / 2, (c.height - h) / 2, l, h);
    };
    const taille = () => { const d = Math.min(devicePixelRatio, 2), l = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (l !== c.width || h !== c.height) { c.width = l; c.height = h; } dessine(); };
    S.toiles.add(dessine); addEventListener('resize', taille); taille(); return { etat, dessine };
  };
  const nRue = Number($('#rue').dataset.vues), Rue = suite('rue', nRue), Coupe = suite('coupe', 50);
  const rue = $('#rue'), coupe = $('#coupe'), sortie = $('#sortie'), A = toile(rue, Rue, 0), B = toile(coupe, Coupe, 0), D = toile(sortie, Rue, nRue - 1);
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

  // On pousse la porte : les deux mots s'écartent comme deux battants
  // Le papier se soulève, les produits montent à des vitesses différentes ; la pancarte bouge quand la façade apparaît
  $$('.tas picture').forEach((p, i) => gsap.to(p, { y: () => -innerHeight * [.05, .1, .16, .24, .3, .38][i], ease: 'none', scrollTrigger: { trigger: papier, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } }));
  ScrollTrigger.create({ trigger: papier, start: 'bottom 35%', once: true, onEnter: () => balance(1) });
  $('.pied a').addEventListener('focus', () => { if (scrollY < leve() * .6) scrollTo({ top: leve() * .8, behavior: 'instant' }); });  // au clavier, le lien est sous le papier
  lien(rue, () => `top+=${leve()} top`).to('#mot span:first-child', { x: () => -innerWidth, duration: .2 }, 0).to('#mot span+span', { x: () => innerWidth, duration: .2 }, 0).to('#pancarte, .pied', { autoAlpha: 0, duration: .07 }, .03)
    .to(A.etat, { i: nRue - 1, duration: .72, onUpdate: A.dessine }, 0)
    .to('.arrivee', { autoAlpha: 1, duration: .08 }, .68).to('.arrivee .fond', { scale: 1.06, transformOrigin: '50% 60%', duration: .32 }, .68).fromTo('#bonjour', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .08 }, .76);
  plante($$('.arrivee .pique'), part(rue, .82));

  // La vitrine : le défilement fait longer le comptoir. Les photos restent en retrait derrière la vitre, les noms sont peints dessus
  const reflet = Object.assign(document.createElement('div'), { className: 'reflet' }); $('.scene-vitrine').append(reflet);
  const dist = () => piste.offsetWidth - innerWidth, regle = () => { vitrine.style.height = innerHeight + dist() * (innerWidth > innerHeight ? .62 : 1) + 'px'; };
  regle(); ScrollTrigger.addEventListener('refreshInit', regle);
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
    gsap.fromTo($('h3', r), { x: () => innerWidth * .1 }, { x: () => -innerWidth * .06, ease: 'none', scrollTrigger: passe(r) });
  });

  const [avant, apres] = $$('#titre-coupe span');
  lien(coupe).to(B.etat, { i: 49, duration: .58, onUpdate: B.dessine }, .14).to(avant, { opacity: 0, y: -24, duration: .05 }, .36).fromTo(apres, { y: 24 }, { opacity: 1, y: 0, duration: .06 }, .42).fromTo('#couches li', { y: 26 }, { opacity: 1, y: 0, duration: .05, stagger: .055 }, .73).to({}, { duration: .1 });
  // La carte : chaque produit glisse et tourne un peu sur son pan de couleur
  $$('.produit').forEach((p, i) => gsap.fromTo(p, { y: 46, rotation: i % 2 ? 7 : -7 }, { y: -30, rotation: i % 2 ? -3 : 3, ease: 'none', scrollTrigger: { trigger: p.parentElement, start: 'top bottom', end: 'bottom top', scrub: .35 } }));
  // On ressort : la même rue, à l'envers
  lien(sortie).to(D.etat, { i: 0, duration: .82, onUpdate: D.dessine }, 0).fromTo('#titre-sortie', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .14 }, .55).to({}, { duration: .06 });

  // Rotation : on retrouve la même section, au même avancement
  const lieux = $$('main > section'), course = s => Math.max(1, s.matches('.scene,#vitrine') ? s.offsetHeight - innerHeight : s.offsetHeight); let large = innerWidth, place;
  addEventListener('scroll', () => { if (innerWidth !== large) return; const s = lieux.findLast(e => e.offsetTop <= scrollY + 1) || lieux[0]; place = [s, (scrollY - s.offsetTop) / course(s)]; }, { passive: true });
  ScrollTrigger.addEventListener('refresh', () => { if (innerWidth === large) return; large = innerWidth; if (place) scrollTo(0, place[0].offsetTop + place[1] * course(place[0])); });

  const tete = $('header');
  [['#ouverture', 'ouvre', 60], ['#vitrine', 'plein', 60], ['#coupe', 'plein', 60], ['#brunch', 'plein', 60], ['#carte', 'plein', 60], ['#venir', 'plein', 320]].forEach(([t, c, a]) => ScrollTrigger.create({ trigger: t, start: `top ${a}px`, end: t === '#venir' ? () => ScrollTrigger.maxScroll(window) + 10 : `bottom ${a}px`, toggleClass: { targets: tete, className: c } }));
  document.fonts.ready.then(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView(); });
})();
