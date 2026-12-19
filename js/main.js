/* Impact-NVA — version 5
   Chaque bloc est isolé : si l'un échoue, le reste de la page continue de fonctionner. */
(function () {
  'use strict';

  var d = document, racine = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var borne = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var entre = function (p, a, b) { return borne((p - a) / (b - a)); };
  var doux = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var sortie = function (t) { return 1 - Math.pow(1 - t, 4); };
  var anime = racine.classList.contains('anime');
  var tactile = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);

  /* ------------------------------------------------------------
     1. Apparition douce — installée en premier, avec filets de sécurité
     ------------------------------------------------------------ */
  try {
    var aMonter = $$('[data-monte]');
    if (anime && !tactile && 'IntersectionObserver' in window) {
      var montrer = function (el) { el.classList.remove('attente'); };
      var hauteur = window.innerHeight;
      aMonter.forEach(function (el) {
        if (el.getBoundingClientRect().top > hauteur * 0.92) el.classList.add('monte', 'attente');
      });
      var veille = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { montrer(e.target); veille.unobserve(e.target); } });
      }, { rootMargin: '0px 0px 20% 0px', threshold: 0.01 });
      aMonter.forEach(function (el) { if (el.classList.contains('attente')) veille.observe(el); });
      var secours = function () {
        var h = window.innerHeight;
        aMonter.forEach(function (el) {
          if (el.classList.contains('attente') && el.getBoundingClientRect().top < h * 0.95) montrer(el);
        });
      };
      window.addEventListener('scroll', secours, { passive: true });
      setInterval(secours, 1500);
    }
  } catch (e) { $$('.attente').forEach(function (el) { el.classList.remove('attente'); }); }

  window.__nvaPret = true;

  /* ------------------------------------------------------------
     1 bis. L'ouverture : celle de la Signature (la nuit, l'étincelle, la révélation), puis le logo éclate.
            Le minutage 3D est dans js/monde.js ; ici, les particules, « Passer », la fin, et « Revoir l'ouverture ».
     ------------------------------------------------------------ */
  var lancerIntro = function () {};
  try {
    var intro0 = $('#intro'), modeleIntro = intro0 ? intro0.outerHTML : null;   /* copié avant les particules, pour pouvoir la rejouer */
    var enIntro = false, introEl = null, minuterieIntro = null;
    var finIntro = function (vite) {
      if (!enIntro) return;
      enIntro = false; clearTimeout(minuterieIntro);
      racine.classList.remove('intro-en-cours'); racine.classList.add('intro-sortie', 'intro-finie');
      var el = introEl;
      if (el && vite) el.classList.add('passe');
      setTimeout(function () {
        if (!enIntro) racine.classList.remove('intro-sortie');
        if (el && el.parentNode) el.parentNode.removeChild(el);
      }, vite ? 600 : 1300);
    };
    var demarrerIntro = function () {
      introEl = $('#intro');
      if (!introEl) return;
      enIntro = true;
      var ecoule = (performance.now() - (window.__introT0 || performance.now())) / 1000;
      var gerbe = $('#introBurst', introEl);
      if (gerbe) for (var gi = 0; gi < 30; gi++) {
        var grain = d.createElement('div'), angle = Math.PI * 2 * gi / 30 + Math.random() * 0.4, loin = 120 + Math.random() * 220, taille = 3 + Math.random() * 4;
        grain.className = 'p';
        grain.style.setProperty('--dx', Math.cos(angle) * loin + 'px');
        grain.style.setProperty('--dy', Math.sin(angle) * loin + 'px');
        grain.style.background = Math.random() < 0.4 ? 'radial-gradient(circle,#eafff3,#8fe0b3)' : 'radial-gradient(circle,#fff,#e7cc86)';
        grain.style.width = grain.style.height = taille + 'px';
        grain.style.animationDelay = Math.max(0, 3.38 + Math.random() * 0.14 - ecoule) + 's';
        gerbe.appendChild(grain);
      }
      $('#introSkip', introEl).addEventListener('click', function () { finIntro(true); });
      minuterieIntro = setTimeout(function () { finIntro(false); }, Math.max(0, (9.6 - ecoule) * 1000));
    };
    d.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') finIntro(true); });
    if (racine.classList.contains('intro-en-cours')) {
      if (!intro0 || window.pageYOffset > 40) { enIntro = true; introEl = intro0; finIntro(true); }   /* page rechargée plus bas : pas d'ouverture */
      else demarrerIntro();
    } else if (intro0 && intro0.parentNode) intro0.parentNode.removeChild(intro0);

    /* « Revoir l'ouverture » : la nuit, l'étincelle et la révélation reviennent, depuis le haut de la page */
    lancerIntro = function () {
      if (!anime || !modeleIntro || enIntro) return;
      var vieux = $('#intro'); if (vieux && vieux.parentNode) vieux.parentNode.removeChild(vieux);
      try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
      d.body.insertAdjacentHTML('afterbegin', modeleIntro);
      racine.classList.remove('intro-finie', 'intro-sortie');
      void racine.offsetWidth;
      window.__introT0 = performance.now();
      var jeton = window.__introJeton = (window.__introJeton || 1) + 1;   /* le filet de sécurité du chargement ne coupe pas une ouverture rejouée */
      racine.classList.add('intro-en-cours');
      try { window.dispatchEvent(new CustomEvent('nva-intro')); } catch (e) {}
      demarrerIntro();
      setTimeout(function () { if (window.__introJeton === jeton && enIntro) finIntro(true); }, 9800);
    };
    $$('[data-revoir-intro]').forEach(function (b) {
      if (!anime) { b.hidden = true; return; }
      b.addEventListener('click', function (ev) { ev.preventDefault(); lancerIntro(); });
    });
  } catch (e) { racine.classList.remove('intro-en-cours'); }

  /* le fond suit le défilement d'un bout à l'autre de la page ; la barre du haut se pose dès qu'on descend */
  try {
    var navEl = $('#nav'), attenteFond = false;
    var majFond = function () {
      attenteFond = false;
      var course = racine.scrollHeight - window.innerHeight;
      racine.style.setProperty('--sy', (course > 0 ? window.pageYOffset / course : 0).toFixed(4));
      if (navEl) navEl.classList.toggle('descendu', window.pageYOffset > 40);
    };
    window.addEventListener('scroll', function () { if (!attenteFond) { attenteFond = true; requestAnimationFrame(majFond); } }, { passive: true });
    window.addEventListener('resize', majFond);
    majFond();
  } catch (e) {}


  /* ------------------------------------------------------------
     2. Le nom du visiteur, partagé par toute la page
     ------------------------------------------------------------ */
  var q = $('#q'), q2 = $('#q2'), griffe = $('#griffe'), griffeTxt = $('#griffeTxt');
  var nom = '', orNom = null;

  function nettoyer(s) { return (s || '').replace(/\s+/g, ' ').trim().slice(0, 34); }
  /* « MAC PRESTA » s'écrit « Mac Presta » à la main */
  function manuscrit(s) {
    if (s === s.toUpperCase() && /[A-ZÀ-Ý]/.test(s)) {
      return s.toLowerCase().replace(/(^|[\s\-'’&.])([a-zà-ÿ])/g, function (m, a, b) { return a + b.toUpperCase(); });
    }
    return s;
  }
  function ajusterGriffe() {
    if (!griffeTxt) return;
    griffeTxt.style.fontSize = '';
    var boite = griffe.parentNode;
    var dispo = Math.min(boite.clientWidth - 2 * parseFloat(getComputedStyle(boite).paddingLeft || 0), 1180);
    var large = griffeTxt.getBoundingClientRect().width;
    if (dispo > 0 && large > dispo) {
      var base = parseFloat(getComputedStyle(griffeTxt).fontSize);
      var taille = Math.max(30, Math.floor(base * dispo / large));
      griffeTxt.style.fontSize = taille + 'px';
      var paraphe = $('.paraphe', griffe); if (paraphe) paraphe.style.fontSize = taille + 'px';
    } else {
      var p2 = $('.paraphe', griffe); if (p2) p2.style.fontSize = '';
    }
    if (orNom) orNom.redessiner();
  }
  function poserNom(v, source) {
    nom = nettoyer(v);
    try { if (nom) sessionStorage.setItem('nva-nom', nom); else sessionStorage.removeItem('nva-nom'); } catch (e) {}
    $$('[data-nom-griffe]').forEach(function (el) { el.textContent = nom ? manuscrit(nom) : el.getAttribute('data-defaut'); });
    $$('[data-nom-phrase]').forEach(function (el) {
      el.textContent = nom ? manuscrit(nom) + ', révélez la vôtre.' : el.getAttribute('data-defaut');
    });
    $$('[data-nom-champ]').forEach(function (el) { if (!el.getAttribute('data-touche')) el.value = nom; });
    if (source !== 'q' && q && q.value !== nom) q.value = nom;
    if (source !== 'q2' && q2 && q2.value !== nom) q2.value = nom;
    ajusterGriffe();
    majFantome();
  }
  var majFantome = function () {};

  /* ------------------------------------------------------------
     3. Moteur de défilement : chaque scène reçoit --p (parcours) et --q (approche)
     ------------------------------------------------------------ */
  var scenes = [], enCours = false, apresImage = [];
  function mesurer(s) {
    var r = s.el.getBoundingClientRect(), h = window.innerHeight, course = r.height - h;
    s.qc = borne((h - r.top) / h);
    s.pc = course > h * 0.25 ? borne(-r.top / course) : borne((h - r.top) / (h + r.height));
  }
  function boucle() {
    var actif = false, k = tactile ? 1 : 0.17;
    for (var i = 0; i < scenes.length; i++) {
      var s = scenes[i]; mesurer(s);
      var np = s.p < 0 ? s.pc : s.p + (s.pc - s.p) * k, nq = s.q < 0 ? s.qc : s.q + (s.qc - s.q) * k;
      if (Math.abs(s.pc - np) < 0.0005) np = s.pc;
      if (Math.abs(s.qc - nq) < 0.0005) nq = s.qc;
      if (np !== s.p || nq !== s.q) {
        s.p = np; s.q = nq; actif = true;
        s.el.style.setProperty('--p', np.toFixed(4));
        s.el.style.setProperty('--q', nq.toFixed(4));
        if (s.maj) { try { s.maj(np, nq); } catch (e) {} }
      }
    }
    for (var j = 0; j < apresImage.length; j++) { try { apresImage[j](); } catch (e) {} }
    if (actif) requestAnimationFrame(boucle); else enCours = false;
  }
  function reveiller() { if (!enCours) { enCours = true; requestAnimationFrame(boucle); } }
  function scene(el, maj) {
    var s = { el: el, p: -1, q: -1, pc: 0, qc: 0, maj: maj };
    scenes.push(s); return s;
  }
  if (anime) {
    window.addEventListener('scroll', reveiller, { passive: true });
    window.addEventListener('resize', reveiller);
    window.addEventListener('load', reveiller);
  }

  /* ------------------------------------------------------------
     4. La recherche : du métier au nom
     ------------------------------------------------------------ */
  var sceneRecherche = null;
  if ($('#recherche')) try {
    var hero = $('#recherche'), pin = $('#recherchePin'), m1 = $('#m1'), m2 = $('#m2'), bloc = $('#m1Bloc');
    var barre = $('#barre'), envoi = $('.barre-envoi', barre), fantome = $('#fantome'), fantomeBoite = $('#fantomeBoite');
    var aide = $('#barreAide'), lignes = $$('.res', hero), titres = $$('.res-t', hero);

    var requetes = [
      { q: 'paysagiste près de chez moi', m: 'Paysagiste' },
      { q: 'couturière sur mesure', m: 'Couturière' },
      { q: 'chauffeur d’engins de chantier', m: 'Chauffeur d’engins' },
      { q: 'menuisier pas cher', m: 'Menuisier' }
    ];
    var gabarits = ['{m} : devis gratuit', '{m} pas cher, près de chez vous', '{m} : comparez les prix', '{m}, tarifs imbattables',
      '{m} disponible rapidement', '{m} : meilleur prix garanti', '{m}, devis en ligne', '{m} : promotions du mois'];
    var iReq = 0, minuterie = null, libre = true, texteFantome = requetes[0].q;

    var poserMetier = function (i) {
      titres.forEach(function (t, n) { t.textContent = gabarits[n % gabarits.length].replace('{m}', requetes[i].m); });
    };
    var ecrireFantome = function (t) { texteFantome = t; fantome.textContent = t; };
    poserMetier(0);

    majFantome = function () {
      var cache = !!q.value || d.activeElement === q;
      fantomeBoite.classList.toggle('cache', cache);
    };
    q.setAttribute('placeholder', 'Le nom de votre entreprise');
    q.addEventListener('focus', majFantome);
    q.addEventListener('blur', majFantome);
    q.addEventListener('input', majFantome);

    /* frappe libre, tant qu'on n'a pas commencé à défiler */
    var etape = function (mode, n) {
      if (!libre) return;
      var cible = requetes[iReq].q;
      if (mode === 'efface') {
        if (n > 0) { ecrireFantome(cible.slice(0, n - 1)); minuterie = setTimeout(etape, 28, 'efface', n - 1); }
        else { iReq = (iReq + 1) % requetes.length; poserMetier(iReq); minuterie = setTimeout(etape, 260, 'ecrit', 0); }
      } else {
        if (n < cible.length) { ecrireFantome(cible.slice(0, n + 1)); minuterie = setTimeout(etape, 55 + Math.random() * 50, 'ecrit', n + 1); }
        else { minuterie = setTimeout(etape, 2600, 'efface', cible.length); }
      }
    };
    var lancerLibre = function () {
      clearTimeout(minuterie); libre = true;
      minuterie = setTimeout(etape, 2600, 'efface', requetes[iReq].q.length);
    };
    var figer = function () {
      if (!libre) return;
      libre = false; clearTimeout(minuterie);
      ecrireFantome(requetes[iReq].q); poserMetier(iReq);
    };
    if (anime) lancerLibre();

    /* les résultats échangent leurs places : ils sont interchangeables */
    var rangs = lignes.map(function (_, i) { return i; });
    var hauteurLigne = function () { return lignes[0] ? lignes[0].offsetHeight : 78; };
    var poserRangs = function () {
      var h = hauteurLigne();
      lignes.forEach(function (l, i) { l.style.translate = '0 ' + ((rangs[i] - i) * h) + 'px'; });
    };
    if (anime) setInterval(function () {
      if (!libre || d.hidden) return;
      var a = Math.floor(Math.random() * 4);            /* parmi les lignes visibles en haut */
      var ia = rangs.indexOf(a), ib = rangs.indexOf(a + 1);
      rangs[ia] = a + 1; rangs[ib] = a; poserRangs();
    }, 2100);

    /* géométrie : de combien la barre remonte, et d'où part l'encre */
    var geometrie = function () {
      if (!anime) return;
      var cible = window.innerWidth <= 560 ? 80 : 92;
      var repos = barre.offsetTop + bloc.offsetTop + m1.offsetTop;
      var monte = Math.max(0, repos - cible);
      pin.style.setProperty('--lift', monte + 'px');
      var fx = bloc.offsetLeft + barre.offsetLeft + envoi.offsetLeft + envoi.offsetWidth / 2;
      var fy = repos - monte + barre.offsetHeight / 2;
      pin.style.setProperty('--fx', fx + 'px');
      pin.style.setProperty('--fy', fy + 'px');
      ajusterGriffe();
    };

    var dernierTexte = null;
    var majRecherche = function (p) {
      var a = doux(entre(p, 0, 0.18)), b = entre(p, 0.18, 0.36), c = entre(p, 0.34, 0.56);
      var dd = doux(entre(p, 0.42, 0.58)), e1 = sortie(entre(p, 0.48, 0.56));
      var w = entre(p, 0.50, 0.64), k = sortie(entre(p, 0.56, 0.66)), e3 = sortie(entre(p, 0.58, 0.70));
      var st = pin.style;
      st.setProperty('--a', a.toFixed(4)); st.setProperty('--d', dd.toFixed(4)); st.setProperty('--e1', e1.toFixed(4));
      st.setProperty('--w', w.toFixed(4)); st.setProperty('--k', k.toFixed(4)); st.setProperty('--e3', e3.toFixed(4));
      st.setProperty('--lb', entre(p, 0.38, 0.46).toFixed(4));

      var n = lignes.length;
      for (var i = 0; i < n; i++) {
        var r = entre(c, (n - 1 - rangs[i]) * 0.075, (n - 1 - rangs[i]) * 0.075 + 0.4);
        lignes[i].style.setProperty('--s', borne(r * 2).toFixed(3));
        lignes[i].style.setProperty('--o', (1 - borne((r - 0.45) * 2)).toFixed(3));
      }

      if (p < 0.02) { if (!libre && !q.value) lancerLibre(); }
      else {
        figer();
        if (!q.value) {
          var base = requetes[iReq].q, cible = 'votre nom', t;
          if (b <= 0) t = base;
          else if (b < 0.45) t = base.slice(0, Math.round(base.length * (1 - b / 0.45)));
          else if (b < 0.55) t = '';
          else t = cible.slice(0, Math.round(cible.length * ((b - 0.55) / 0.45)));
          if (t !== dernierTexte) { dernierTexte = t; fantome.textContent = t; }
        }
      }
      var passe = dd > 0.5;
      if (m1.inert !== passe) m1.inert = passe;
      if (m2.inert !== !passe) m2.inert = !passe;
      m2.classList.toggle('actif', dd > 0.92);
      if (orNom) { orNom.reveler(w, k); orNom.voir(dd > 0.15); }
    };

    /* défilement accompagné jusqu'à la révélation */
    var trajet = null;
    var arreter = function () { trajet = null; };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, arreter, { passive: true }); });
    var defilerVers = function (cible, duree) {
      var depart = window.pageYOffset, t0 = null, moi = {};
      trajet = moi;
      var pas = function (t) {
        if (trajet !== moi) return;
        if (t0 === null) t0 = t;
        var x = borne((t - t0) / duree);
        window.scrollTo({ top: depart + (cible - depart) * doux(x), behavior: 'instant' });
        if (x < 1) requestAnimationFrame(pas); else trajet = null;
      };
      requestAnimationFrame(pas);
    };
    var reveler = function () {
      if (!anime) { m2.scrollIntoView(); return; }
      var haut = hero.getBoundingClientRect().top + window.pageYOffset;
      var course = hero.offsetHeight - window.innerHeight;
      var cible = haut + course * 0.94;
      var reste = Math.abs(cible - window.pageYOffset) / Math.max(1, course);
      if (reste < 0.03) return;
      setTimeout(function () { defilerVers(cible, 1200 + 2600 * reste); }, 60);
    };

    barre.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = nettoyer(q.value);
      if (!v) {
        barre.classList.remove('refus'); void barre.offsetWidth; barre.classList.add('refus');
        aide.textContent = 'Écrivez d’abord le nom de votre entreprise, puis Entrée.';
        q.focus(); return;
      }
      poserNom(v, 'q'); q.blur(); reveler();
    });

    /* « Essayez avec le vôtre » : la griffe se réécrit en direct */
    var attente = null;
    var rejouer = function () {
      if (orNom) { orNom.fondre(1100); return; }
      if (!anime || !griffeTxt.animate) return;
      griffeTxt.animate([{ clipPath: 'inset(-30% 100% -30% -10%)' }, { clipPath: 'inset(-30% 0% -30% -10%)' }],
        { duration: 750, easing: 'cubic-bezier(.2,.7,.2,1)' });
    };
    if (q2) q2.addEventListener('input', function () {
      poserNom(q2.value, 'q2');
      clearTimeout(attente); attente = setTimeout(rejouer, 280);
    });
    if ($('#essai')) $('#essai').addEventListener('submit', function (ev) { ev.preventDefault(); poserNom(q2.value, 'q2'); q2.blur(); });

    if (anime) {
      sceneRecherche = scene(hero, majRecherche);
      geometrie();
      window.addEventListener('resize', geometrie);
      window.addEventListener('load', geometrie);
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(geometrie);
    } else {
      window.addEventListener('resize', ajusterGriffe);
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(ajusterGriffe);
    }
  } catch (e) {
    /* la scène n'a pas pu se monter : on revient à la page simple, entièrement lisible */
    racine.classList.remove('anime'); anime = false;
  }

  /* la petite vidéo de l'option Prismatik ne tourne que lorsqu'elle est à l'écran */
  try {
    var petites = $$('[data-joue-a-l-ecran]');
    if (anime && petites.length && 'IntersectionObserver' in window) {
      var veilleVideo = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          try { if (e.isIntersecting) { var r = e.target.play(); if (r && r.catch) r.catch(function () {}); } else e.target.pause(); } catch (err) {}
        });
      }, { threshold: 0.35 });
      petites.forEach(function (v) {
        v.addEventListener('timeupdate', function () { if (v.currentTime > 0.05) v.parentNode.classList.add('joue'); });
        veilleVideo.observe(v);
      });
    }
  } catch (e) {}

  /* nom déjà saisi pendant cette visite */
  try { var garde = sessionStorage.getItem('nva-nom'); if (garde) poserNom(garde); } catch (e) {}

  /* ------------------------------------------------------------
     5. L'ouverture et l'histoire : deux mouvements qui se succèdent au même endroit
     ------------------------------------------------------------ */
  try {
    if (anime) {
      var ouverture = $('#haut');
      if (ouverture) scene(ouverture);

      var histoire = $('#histoire'), plans = $$('[data-plan]', histoire), fil = $$('#histoireFil li');
      var phrase = $('#pourquoiPhrase'), mots = [], planPhrase = phrase ? phrase.closest('[data-plan]') : null;
      if (phrase) {
        Array.prototype.slice.call(phrase.childNodes).forEach(function (n) {
          if (n.nodeType !== 3) return;
          var frag = d.createDocumentFragment();
          n.nodeValue.split(/(\s+)/).forEach(function (bout) {
            if (!bout) return;
            if (/^\s+$/.test(bout)) { frag.appendChild(d.createTextNode(' ')); return; }
            var s = d.createElement('span'); s.className = 'mot'; s.textContent = bout; frag.appendChild(s);
          });
          phrase.replaceChild(frag, n);
        });
        mots = $$('.mot', phrase);
      }
      var courantPrec = -1;
      if (histoire && plans.length) scene(histoire, function (p) {
        var n = plans.length, courant = 0;
        for (var i = 0; i < n; i++) {
          var l = p * n - i;                                   /* 0 → 1 pendant ce chapitre */
          var arrive = i === 0 ? 1 : doux(borne((l + 0.02) / 0.12)), part = i === n - 1 ? 0 : doux(borne((l - 0.86) / 0.12));
          var v = l < -0.02 ? (i === 0 ? 1 : 0) : Math.min(arrive, 1 - part);
          var s = (1 - arrive) - part;
          var pl = plans[i], vs = v.toFixed(3);
          if (pl.__v !== vs) {
            pl.__v = vs; pl.style.setProperty('--v', vs); pl.style.setProperty('--s', s.toFixed(3));
            pl.classList.toggle('vu', v > 0.01);
          }
          if (l >= 0.1) courant = i;
          if (pl === planPhrase) {
            var f = entre(l, 0.14, 0.66) * (mots.length + 2);
            for (var m = 0; m < mots.length; m++) {
              var o = (0.26 + 0.74 * borne(f - m)).toFixed(2);
              if (mots[m].__o !== o) { mots[m].__o = o; mots[m].style.setProperty('--o', o); }
            }
          }
        }
        if (courant !== courantPrec) {
          courantPrec = courant;
          fil.forEach(function (li, k) { li.classList.toggle('actif', k === courant); });
        }
      });
    }
  } catch (e) { $$('[data-plan]').forEach(function (pl) { pl.classList.add('vu'); pl.style.setProperty('--v', 1); }); }

  /* ------------------------------------------------------------
     6. Réalisations, courbe, piliers
     ------------------------------------------------------------ */
  try {
    if (anime) {
      $$('.cas[data-scene]').forEach(function (el) { scene(el); });
      var mesure = $('#mesure');
      if (mesure) scene(mesure, function (p) {
        var k = entre(p, 0.2, 0.52);
        mesure.style.setProperty('--k', k.toFixed(4));
        mesure.style.setProperty('--pt', k > 0.985 ? 1 : 0);
      });
      var piliers = $$('[data-pilier]');
      apresImage.push(function () {
        var h = window.innerHeight;
        for (var i = 0; i < piliers.length; i++) {
          var r = piliers[i].getBoundingClientRect();
          if (r.bottom < -h || r.top > 2 * h) continue;
          var ecart = Math.abs(r.top + r.height * 0.4 - h * 0.5);
          var f = 1 - borne((ecart - h * 0.1) / (h * 0.36));
          f = (f * f * (3 - 2 * f)).toFixed(3);
          if (piliers[i].__f !== f) { piliers[i].__f = f; piliers[i].style.setProperty('--f', f); }
        }
      });
    }
  } catch (e) {}

  /* ------------------------------------------------------------
     7. Avant / après
     ------------------------------------------------------------ */
  try {
    var avap = $('#avap'), reglage = $('#avapReglage'), imgAvant = $('#avapAvant'), imgApres = $('#avapApres'), legendeAvap = $('#avapLegende');
    var poserPos = function () { avap.style.setProperty('--pos', reglage.value + '%'); };
    reglage.addEventListener('input', poserPos); poserPos();
    $$('.avap-onglets button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.avap-onglets button').forEach(function (x) { x.classList.remove('actif'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('actif'); b.setAttribute('aria-pressed', 'true');
        imgAvant.src = b.getAttribute('data-avant'); imgApres.src = b.getAttribute('data-apres');
        imgAvant.alt = 'Avant : ' + b.textContent.trim().toLowerCase();
        imgApres.alt = 'Après : ' + b.getAttribute('data-legende');
        legendeAvap.textContent = b.getAttribute('data-legende');
        reglage.value = 50; poserPos();
      });
    });
  } catch (e) {}

  /* ------------------------------------------------------------
     8. Location ou propriété : le calcul
     ------------------------------------------------------------ */
  try {
    var loyer = $('#loyer'), loyerVal = $('#loyerVal'), totalLoc = $('#totalLoc'), noteLoc = $('#noteLoc');
    var barreLoc = $('#barreLoc'), barreNva = $('#barreNva'), ECHELLE = 300 * 48;
    var euros = function (n) { return n.toLocaleString('fr-FR').replace(/[  \s]/g, ' ') + ' €'; };
    var calculer = function () {
      var mois = +($('input[name=duree]:checked').value), l = +loyer.value, total = l * mois;
      loyerVal.textContent = euros(l) + ' HT';
      totalLoc.textContent = euros(total) + ' HT';
      noteLoc.textContent = 'payés au bout de ' + mois + ' mois';
      barreLoc.style.transform = 'scaleX(' + Math.max(0.025, total / ECHELLE).toFixed(4) + ')';
      barreNva.style.transform = 'scaleX(' + (1290 / ECHELLE).toFixed(4) + ')';
    };
    loyer.addEventListener('input', calculer);
    $$('input[name=duree]').forEach(function (r) { r.addEventListener('change', calculer); });
    calculer();
  } catch (e) {}

  /* ------------------------------------------------------------
     8. Le store à trois niveaux : la Prestige se déroule du haut sur l'Essentiel,
        puis le store remonte et la Signature descend à son tour.
        v va de 0 à 200 : 0 → 100 la Prestige, 100 → 200 la Signature.
        V5.3 (retour de Loïc, 14/10) : le store suit le défilement de la page. On arrive sur l'Essentiel,
        on descend : le Prestige se déroule, puis la Signature recouvre les deux. Plus de démonstration automatique.
     ------------------------------------------------------------ */
  (function () { try {
    var section = $('#store'), store = $('#cmpSlider'), boutonsNiveau = $$('#cmpNiveaux button'), demos = $$('#store .cmp-demo'), ecart = $('#cmpEcart'), indice = $('#cmpHint');
    var noms = ['Essentiel', 'Prestige', 'Signature'];
    var ecarts = [
      'Être présent : votre site d’une page, vos réalisations, un contact facile.',
      'Être valorisé : une refonte en plusieurs sections, vos avant/après, vos avis clients.',
      'Être unique : une création entièrement sur mesure, des textes personnalisés, et votre logo qui peut prendre vie.'
    ];
    var v = 0, niveau = -1, saisi = false, phase = 0;
    var poserStore = function (nv) {
      v = Math.max(0, Math.min(200, nv));
      var p1 = Math.min(100, v), p2 = Math.max(0, v - 100);
      var st = store.style;
      st.setProperty('--p1', p1 + '%'); st.setProperty('--p2', p2 + '%');
      st.setProperty('--pos', (v < 100 ? p1 : p2) + '%');
      var n = v < 34 ? 0 : v < 134 ? 1 : 2;
      store.setAttribute('aria-valuenow', Math.round(v / 2));
      if (n !== niveau) {
        niveau = n;
        store.setAttribute('aria-valuetext', noms[n]);
        boutonsNiveau.forEach(function (b, i) { b.classList.toggle('actif', i === n); b.setAttribute('aria-pressed', i === n ? 'true' : 'false'); });
        demos.forEach(function (a, i) { a.classList.toggle('show', i === n); });
        if (ecart) ecart.textContent = ecarts[n];
        store.setAttribute('data-niveau', n);
      }
    };

    /* le défilement mène le store : un palier sur chaque niveau, pour avoir le temps de regarder */
    var suit = anime && section && typeof scene === 'function';
    var versV = function (p) {
      if (p < 0.08) return 0;
      if (p < 0.42) return (p - 0.08) / 0.34 * 100;
      if (p < 0.56) return 100;
      if (p < 0.90) return 100 + (p - 0.56) / 0.34 * 100;
      return 200;
    };
    var versP = function (nv) {
      if (nv <= 0) return 0.04;
      if (nv < 100) return 0.08 + 0.34 * nv / 100;
      if (nv === 100) return 0.49;
      if (nv < 200) return 0.56 + 0.34 * (nv - 100) / 100;
      return 0.95;
    };
    var aller = function (nv, doux) {
      nv = Math.max(0, Math.min(200, nv));
      if (!suit) { poserStore(nv); return; }
      var haut = section.getBoundingClientRect().top + window.pageYOffset;
      var course = section.offsetHeight - window.innerHeight;
      try { window.scrollTo({ top: haut + course * versP(nv), behavior: doux ? 'smooth' : 'instant' }); }
      catch (e) { window.scrollTo(0, haut + course * versP(nv)); }
      if (!doux) poserStore(nv);
    };
    if (suit) {
      scene(section, function (p) { if (!saisi) poserStore(versV(p)); });
      if (indice) indice.textContent = 'Continuez à descendre : le store se déroule avec la page';
    }
    poserStore(0);

    var lacher = function () { saisi = false; store.classList.remove('saisi'); };
    var versY = function (y) {
      var r = store.getBoundingClientRect(), f = (y - r.top) / r.height * 100;
      f = Math.max(0, Math.min(100, f));
      if (phase === 0 && f >= 99) { aller(100); lacher(); phase = 1; return; }   /* la Prestige est entière : le store remonte, la Signature attend en haut */
      aller(phase * 100 + f);
    };
    store.addEventListener('pointerdown', function (ev) {
      /* au doigt, seule la poignée tire le store : ailleurs, le doigt fait défiler la page */
      if (ev.pointerType === 'touch' && !ev.target.closest('.cmp-handle')) return;
      phase = v >= 100 ? 1 : 0;
      saisi = true; store.classList.add('saisi');
      try { store.setPointerCapture(ev.pointerId); } catch (e) {}
      versY(ev.clientY);
    });
    store.addEventListener('pointermove', function (ev) { if (saisi) versY(ev.clientY); });
    ['pointerup', 'pointercancel'].forEach(function (n) { store.addEventListener(n, lacher); });
    store.addEventListener('keydown', function (ev) {
      var pas = { ArrowDown: 8, ArrowUp: -8, PageDown: 50, PageUp: -50 }[ev.key];
      if (ev.key === 'Home') pas = -200; else if (ev.key === 'End') pas = 200;
      if (!pas) return;
      ev.preventDefault();
      aller(v + pas);
    });
    boutonsNiveau.forEach(function (b) {
      b.addEventListener('click', function () { aller(+b.getAttribute('data-niveau') * 100, true); });
    });
    /* la boutique, plus bas, ne fait plus remonter la page : le store ne suit son choix que s'il ne suit pas le défilement */
    window.__store = function (p) { if (!suit) poserStore(p); };
  } catch (e) {} })();

  /* Prismatik : « Ajouter à ma Signature » coche l'option dans la boutique (la Signature va avec) */
  try {
    var ajoutP = $('#prismaAjouter'), caseOpt = $('#optPrismatik');
    if (ajoutP && caseOpt) ajoutP.addEventListener('click', function () {
      if (!caseOpt.checked) { caseOpt.checked = true; caseOpt.dispatchEvent(new Event('change', { bubbles: true })); }
    });
  } catch (e) {}

  /* V5.16 : on glisse son logo dans le formulaire. Il est réduit (1 200 px max), gardé en PNG pour garder la transparence,
     puis envoyé avec la demande dans le champ « logo » que le workflow n8n sait déjà lire (photo sur Telegram). */
  try {
    var depot = $('#depot'), fichier = $('#logoFichier'), apercu = $('#depotApercu'), depotNom = $('#depotNom'), retirer = $('#depotRetirer'), depotAide = $('#depotAide');
    if (depot && fichier) {
      var aideDepart = depotAide ? depotAide.innerHTML : '';
      window.__logoDemo = '';
      var dire = function (html) { if (depotAide) depotAide.innerHTML = html; };
      var lire = function (f) {
        if (!f) return;
        if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) { dire('Ce fichier n’est pas une image. Choisissez votre logo en PNG (ou JPG).'); return; }
        if (f.size > 20000000) { dire('Ce fichier est trop lourd (plus de 20 Mo). Envoyez-le plutôt à <a href="mailto:contact@impact-nva.fr">contact@impact-nva.fr</a>.'); return; }
        var url = URL.createObjectURL(f), img = new Image();
        img.onload = function () {
          var w = img.naturalWidth || 800, hh = img.naturalHeight || 800, cote = 1200, data = '', transparent = false;
          do {
            var k = Math.min(1, cote / Math.max(w, hh)), c = d.createElement('canvas');
            c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(hh * k));
            var x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
            try { var px = x.getImageData(0, 0, c.width, c.height).data; for (var i = 3; i < px.length; i += 16) { if (px[i] < 250) { transparent = true; break; } } } catch (e) {}
            data = c.toDataURL('image/png'); cote = Math.round(cote * 0.75);
          } while (data.length > 2700000 && cote > 300);
          URL.revokeObjectURL(url);
          window.__logoDemo = data;
          apercu.src = data; depotNom.textContent = f.name; depot.classList.add('plein');
          dire(transparent
            ? '<strong>Parfait</strong>&nbsp;: votre logo est bien sur fond transparent.'
            : 'Votre logo a un fond (blanc ou en couleur). Si vous avez une version <strong>sur fond transparent</strong>, elle donnera un meilleur résultat. Sinon, on s’en occupe.');
        };
        img.onerror = function () { URL.revokeObjectURL(url); dire('Cette image n’a pas pu être lue. Essayez un fichier PNG.'); };
        img.src = url;
      };
      fichier.addEventListener('change', function () { lire(fichier.files && fichier.files[0]); });
      ['dragenter', 'dragover'].forEach(function (n) { depot.addEventListener(n, function (ev) { ev.preventDefault(); depot.classList.add('survol'); }); });
      ['dragleave', 'drop'].forEach(function (n) { depot.addEventListener(n, function () { depot.classList.remove('survol'); }); });
      depot.addEventListener('drop', function (ev) { ev.preventDefault(); lire(ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0]); });
      retirer.addEventListener('click', function () {
        window.__logoDemo = ''; fichier.value = ''; depot.classList.remove('plein'); apercu.removeAttribute('src'); depotNom.textContent = ''; dire(aideDepart);
      });
    }
  } catch (e) {}

  /* V5.10 : le bouton « haut de page » remonte en douceur, sans rejouer l'ouverture */
  try {
    var navHaut = $('#navHaut');
    if (navHaut) navHaut.addEventListener('click', function (ev) {
      ev.preventDefault();
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    });
  } catch (e) {}

  /* V5.7 : le logo-menu. De temps en temps, et au survol, le M éclate et devient N, V, A (comme Prismatik) */
  try {
    var sceau = $('#ouvrirMenu'), sommaire = $('#menu');
    if (sceau) {
      /* V5.8 : une révélation par la lumière ; le retour se fait en fondu (classe « retour ») */
      var ouvert = function () { return !!(sommaire && sommaire.open); };
      var garder = false, minuterieSceau = null, minuterieRetour = null;
      var revenir = function () {
        if (!sceau.classList.contains('nva')) return;
        sceau.classList.remove('nva'); sceau.classList.add('retour');
        clearTimeout(minuterieRetour);
        minuterieRetour = setTimeout(function () { sceau.classList.remove('retour'); }, 1050);
      };
      var transformer = function (duree) {
        if (!sceau.classList.contains('nva')) { sceau.classList.remove('retour'); clearTimeout(minuterieRetour); sceau.classList.add('nva'); }
        clearTimeout(minuterieSceau);
        if (duree) minuterieSceau = setTimeout(function () { if (!garder && !ouvert()) revenir(); }, duree);
      };
      sceau.addEventListener('mouseenter', function () { garder = true; transformer(0); });
      sceau.addEventListener('mouseleave', function () { garder = false; transformer(1200); });
      sceau.addEventListener('click', function () { transformer(0); });
      if (sommaire) sommaire.addEventListener('close', function () { transformer(1600); });
      if (anime) setInterval(function () {
        if (d.hidden || ouvert() || garder || racine.classList.contains('intro-en-cours')) return;
        transformer(2800);
      }, 9000);
    }
  } catch (e) {}


  /* Retour de Loïc (15/10) : la liste déroulante blanche du système est remplacée par 4 cartes au style du site.
     La liste cachée #offre garde la valeur envoyée (mêmes libellés qu'avant pour n8n et les remerciements) */
  try {
    var selOffre = $('#offre'), choixOffre = $$('input[name="offreChoix"]');
    if (selOffre && choixOffre.length) {
      /* Prismatik est une option de la Signature seulement : la case n'apparaît qu'avec la Signature (retour de Loïc, 15/10) */
      var boiteP = $('#boitePrismatik'), caseFormP = $('#casePrismatik');
      var suivreListe = function () {
        choixOffre.forEach(function (r) { r.checked = r.value === selOffre.value; r.parentNode.classList.toggle('choisi', r.checked); });
        var signature = /signature/i.test(selOffre.value);
        if (boiteP) boiteP.hidden = !signature;
        if (caseFormP && !signature) caseFormP.checked = false;
        nommerEnvoi();
      };
      /* le bouton d'envoi dit ce que le client demande vraiment (retour de Loïc : « Découvrir ma signature » avec la Prestige) */
      var boutonEnvoi = $('#envoyer'), caseDemo = $('#demo');
      var nommerEnvoi = function () {
        if (!boutonEnvoi || boutonEnvoi.disabled) return;
        var v = selOffre.value;
        boutonEnvoi.textContent = caseDemo && caseDemo.checked ? 'Recevoir ma démo offerte'
          : /essentiel/i.test(v) ? 'Demander mon Essentiel'
          : /prestige/i.test(v) ? 'Demander mon Prestige'
          : /signature/i.test(v) ? 'Demander ma Signature'
          : 'Envoyer ma demande';
      };
      if (caseDemo) caseDemo.addEventListener('change', nommerEnvoi);
      choixOffre.forEach(function (r) {
        r.addEventListener('change', function () { selOffre.value = r.value; suivreListe(); });
      });
      selOffre.addEventListener('change', suivreListe);
      suivreListe();
    }
  } catch (e) {}

  /* Avis clients (16/10) : la liste des avis publiés (validés par Loïc sur Telegram) et le formulaire « Laisser mon avis ».
     Le site ne montre que le prénom, l'entreprise, la note et le texte. */
  try {
    var AVIS_URL = 'https://n8n.srv1677224.hstgr.cloud/webhook/impact-nva-avis';
    var avisListe = $('#avisListe'), avisVide = $('#avisVide'), avisForm = $('#avisForm'), avisOuvrir = $('#avisOuvrir'), avisMerci = $('#avisMerci'), avisErreur = $('#avisErreur');
    var ETOILE = '<path d="M12 2.8l2.7 6.2 6.7.6-5.1 4.4 1.6 6.6L12 17.2l-5.9 3.4 1.6-6.6L2.6 9.6l6.7-.6z"/>';
    var echapper = function (s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    if (avisListe && AVIS_URL) {
      fetch(AVIS_URL + '-liste').then(function (r) { return r.json(); }).then(function (d) {
        var avis = (d && d.avis) || [];
        if (!avis.length) return;
        avisListe.innerHTML = avis.map(function (a) {
          var n = Math.max(1, Math.min(5, Math.round(Number(a.note) || 5))), etoiles = '';
          for (var k = 1; k <= 5; k++) etoiles += '<svg viewBox="0 0 24 24"' + (k > n ? ' class="vide"' : '') + '>' + ETOILE + '</svg>';
          return '<figure class="avis-carte"><p class="avis-etoiles" role="img" aria-label="' + n + ' sur 5">' + etoiles + '</p>'
            + '<blockquote>« ' + echapper(a.texte) + ' »</blockquote>'
            + '<figcaption><b>' + echapper(a.nom) + '</b>' + (a.entreprise ? ' · ' + echapper(a.entreprise) : '') + '</figcaption></figure>';
        }).join('');
        avisListe.hidden = false; if (avisVide) avisVide.hidden = true;
      }).catch(function () {});
    }
    if (avisForm && avisOuvrir) {
      var notes = $$('.avis-note-choix', avisForm);
      var allumer = function () {
        var v = 0; notes.forEach(function (l) { var i = l.querySelector('input'); if (i.checked) v = Number(i.value); });
        notes.forEach(function (l) { l.classList.toggle('allumee', Number(l.querySelector('input').value) <= v); });
      };
      notes.forEach(function (l) { l.querySelector('input').addEventListener('change', allumer); });
      allumer();
      var ouvrirAvis = function () { avisForm.hidden = false; avisOuvrir.setAttribute('aria-expanded', 'true'); avisOuvrir.parentNode.hidden = true; };
      avisOuvrir.addEventListener('click', function () { ouvrirAvis(); var c = $('#avisNom'); if (c) c.focus(); });
      /* le lien de l'e-mail « Laisser mon avis » ouvre le formulaire, déjà rempli avec le prénom et l'entreprise */
      var parametresAvis = new URLSearchParams(location.search);
      if (parametresAvis.has('avis')) {
        ouvrirAvis();
        if (parametresAvis.get('nom')) $('#avisNom').value = parametresAvis.get('nom');
        if (parametresAvis.get('entreprise')) $('#avisEntreprise').value = parametresAvis.get('entreprise');
        setTimeout(function () { var s = $('#avis'); if (s) s.scrollIntoView({ block: 'start' }); }, 400);
      }
      avisForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var nom = $('#avisNom').value.trim(), texte = $('#avisTexte').value.trim(), accord = $('#avisAccord').checked;
       var noteChoisie = 0; $$('input[name="avisNote"]', avisForm).forEach(function (i) { if (i.checked) noteChoisie = Number(i.value); });
        var souci = nom.length < 2 ? 'Indiquez votre prénom.' : !noteChoisie ? 'Choisissez une note en cliquant sur les étoiles.' : texte.length < 10 ? 'Écrivez quelques mots sur votre expérience.' : !accord ? 'Cochez la case pour accepter la publication de votre avis.' : '';
        avisErreur.hidden = !souci; avisErreur.textContent = souci;
        if (souci) return;
        var bouton = $('#avisEnvoyer'), libelle = bouton.textContent;
        bouton.disabled = true; bouton.textContent = 'Envoi en cours…';
        var donnees = { nom: nom, entreprise: $('#avisEntreprise').value.trim(), note: noteChoisie, texte: texte, accord: true, societe: $('#avisSociete').value, jeton: parametresAvis.get('jeton') || '' };
        (AVIS_URL ? fetch(AVIS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(donnees) }) : Promise.resolve({ ok: true }))
          .then(function (r) {
            if (!r.ok) throw new Error('http ' + r.status);
            avisForm.hidden = true;
            avisMerci.innerHTML = 'Merci ' + echapper(nom) + '&nbsp;! Votre avis apparaîtra ici dès que Loïc l’aura relu.';
            avisMerci.hidden = false; avisMerci.focus();
          })
          .catch(function () { avisErreur.hidden = false; avisErreur.innerHTML = 'L’envoi n’a pas abouti. Réessayez dans un instant, ou écrivez à <a href="mailto:contact@impact-nva.fr">contact@impact-nva.fr</a>.'; })
          .then(function () { bouton.disabled = false; bouton.textContent = libelle; });
      });
    }
  } catch (e) {}
  /* ------------------------------------------------------------
     8 bis. La boutique : on choisit sa formule, la fiche et le total suivent
     ------------------------------------------------------------ */
  try {
    var boutique = $('#boutique'), fiches = $$('.fiche', boutique), radios = $$('input[name=formule]', boutique);
    var opt = $('#optPrismatik'), optBoite = $('#optionBoite');
    var tNom = $('#ticketNom'), tPrix = $('#ticketPrix'), tOpt = $('#ticketOption'), tTotal = $('#ticketTotal');
    var tAction = $('#ticketAction'), tNote = $('#ticketNote'), film = $('#filmPrismatik');
    var tDirect = $('#ticketDirect');
    /* Sur telephone, la promesse de chaque offre s'affiche dans son propre encadre :
       on recopie la liste de la fiche (une seule source : la fiche) dans l'encadre de la formule. */
    fiches.forEach(function (f) {
      var r = radios.filter(function (x) { return x.value === f.getAttribute('data-fiche'); })[0];
      var liste = $('.coches', f);
      if (!r || !liste) return;
      var bloc = document.createElement('span');
      bloc.className = 'formule-promesse';
      bloc.appendChild(liste.cloneNode(true));
      var lien = $('.lien-fleche, .fiche-ici', f);
      if (lien) bloc.appendChild(lien.cloneNode(true));
      r.parentNode.appendChild(bloc);
    });
    /* Pose par majBoutique : recopie le choix dans le formulaire au moment du clic. */
    var majFormulaire = null;
    var LIBELLES = { essentiel: 'Essentiel — 390€', prestige: 'Prestige — 690€', signature: 'Signature — 1 290€' };
    var somme = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; };
    var affiche = 1290, compteur = 0;
    var compter = function (vers) {
      var depuis = affiche, t0 = null, moi = ++compteur;
      if (!anime || depuis === vers) { affiche = vers; tTotal.textContent = somme(vers); return; }
      var pas = function (t) {
        if (moi !== compteur) return;
        if (t0 === null) t0 = t;
        var x = borne((t - t0) / 650);
        affiche = depuis + (vers - depuis) * sortie(x);
        tTotal.textContent = somme(affiche);
        if (x < 1) requestAnimationFrame(pas); else affiche = vers;
      };
      requestAnimationFrame(pas);
    };
    var majBoutique = function (source) {
      var coche = radios.filter(function (r) { return r.checked; })[0] || radios[radios.length - 1];
      /* l'option Prismatik va avec la Signature */
      if (source === 'option' && opt.checked && coche.value !== 'signature') {
        coche = radios.filter(function (r) { return r.value === 'signature'; })[0]; coche.checked = true;
      }
      if (source === 'formule' && coche.value !== 'signature') opt.checked = false;
      var choix = coche.value, avec = opt.checked;
      var fiche = fiches.filter(function (f) { return f.getAttribute('data-fiche') === choix; })[0];
      var prix = +fiche.getAttribute('data-prix');

      fiches.forEach(function (f) {
        var etait = f.classList.contains('actif');
        if (etait && f !== fiche) { f.classList.add('sorti'); setTimeout(function () { f.classList.remove('sorti'); }, 750); }
        f.classList.toggle('actif', f === fiche);
        if (f === fiche) f.classList.remove('sorti');
      });
      radios.forEach(function (r) { r.parentNode.classList.toggle('choisi', r.checked); });
      optBoite.classList.toggle('choisi', avec);
      boutique.classList.toggle('avec-prismatik', avec);

      tNom.textContent = fiche.getAttribute('data-nom'); tPrix.textContent = somme(prix); tOpt.hidden = !avec;
      compter(prix + (avec ? 290 : 0));
      /* La démo passe devant le paiement : c'est la promesse de la page. */
      if (avec) {
        tAction.textContent = 'Recevoir ma démo Signature + Prismatik';
        tNote.textContent = 'Pour cette formule, on échange d’abord quelques minutes. Votre lien de paiement arrive une fois la démo validée.';
      } else {
        tAction.textContent = 'Recevoir ma démo ' + fiche.getAttribute('data-demo');
        tNote.textContent = 'La démo est offerte. Vous la voyez avant tout paiement.';
      }
      tAction.setAttribute('href', '#contact'); tAction.removeAttribute('target');
      /* Le paiement direct reste accessible — sauf avec l'option, dont le lien Stripe ne porte pas les 290 €. */
      if (tDirect) {
        tDirect.setAttribute('href', fiche.getAttribute('data-lien'));
        tDirect.textContent = 'Commander ' + fiche.getAttribute('data-article') + ' tout de suite';
        if (tDirect.parentNode) tDirect.parentNode.hidden = avec;
      }
      /* le formulaire de contact reprend le choix fait ici */
      majFormulaire = function () {
        var offreChamp = $('#offre'), caseP = $('#casePrismatik');
        if (offreChamp) { offreChamp.value = LIBELLES[choix]; offreChamp.dispatchEvent(new Event('change')); }
        if (caseP) caseP.checked = avec && choix === 'signature';
      };
      if (source) {
        if (window.__store) window.__store({ essentiel: 0, prestige: 100, signature: 200 }[choix]);
        majFormulaire();
      }
      if (film) {
        try { if (avec) { var r = film.play(); if (r && r.catch) r.catch(function () {}); } else film.pause(); } catch (e) {}
      }
    };
    radios.forEach(function (r) { r.addEventListener('change', function () { majBoutique('formule'); }); });
    opt.addEventListener('change', function () { majBoutique('option'); });
    /* Le visiteur peut n'avoir touche a rien : le formulaire doit quand meme recevoir le choix affiche. */
    tAction.addEventListener('click', function () { if (majFormulaire) majFormulaire(); });
    if (film) film.addEventListener('timeupdate', function () { if (film.currentTime > 0.05) film.parentNode.classList.add('joue'); });
    majBoutique(null);
  } catch (e) {}

  /* ------------------------------------------------------------
     9. Menu
     ------------------------------------------------------------ */
  try {
    var menu = $('#menu');
    var fermer = function () { if (menu.close) menu.close(); else menu.removeAttribute('open'); };
    $('#ouvrirMenu').addEventListener('click', function () { if (menu.showModal) menu.showModal(); else menu.setAttribute('open', ''); });
    $('#fermerMenu').addEventListener('click', fermer);
    $$('a', menu).forEach(function (a) { a.addEventListener('click', fermer); });
  } catch (e) {}

  /* ------------------------------------------------------------
     9 bis. Le formulaire guidé : trois courtes étapes au lieu d'une longue liste
     ------------------------------------------------------------ */
  var allerEtape = null;
  try {
    var formGuide = $('#formulaire'), etapes = $$('[data-etape]', formGuide), parcours = $$('#parcours li');
    var retour = $('#etapeRetour'), suite = $('#etapeSuite'), boutonEnvoi = $('#envoyer'), iEtape = 0;
    if (etapes.length > 1 && retour && suite) {
      formGuide.classList.add('par-etapes');
      allerEtape = function (i, focus) {
        iEtape = Math.max(0, Math.min(etapes.length - 1, i));
        etapes.forEach(function (e, n) { e.classList.toggle('actif', n === iEtape); });
        parcours.forEach(function (li, n) { li.classList.toggle('actif', n === iEtape); li.classList.toggle('fait', n < iEtape); });
        var fin = iEtape === etapes.length - 1;
        retour.hidden = iEtape === 0; suite.hidden = fin; boutonEnvoi.hidden = !fin;
        if (focus) {
          var premier = $('input:not([tabindex="-1"]),select,textarea', etapes[iEtape]);
          if (premier) { try { premier.focus({ preventScroll: true }); } catch (e) { premier.focus(); } }
        }
      };
      suite.addEventListener('click', function () { allerEtape(iEtape + 1, true); });
      retour.addEventListener('click', function () { allerEtape(iEtape - 1, true); });
      /* Entrée dans un champ d'une étape intermédiaire = « Continuer » */
      formGuide.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && ev.target.tagName === 'INPUT' && iEtape < etapes.length - 1) { ev.preventDefault(); allerEtape(iEtape + 1, true); }
      });
      allerEtape(0, false);
    }
  } catch (e) { allerEtape = null; try { $('#formulaire').classList.remove('par-etapes'); $('#envoyer').hidden = false; } catch (e2) {} }

  /* ------------------------------------------------------------
     10. Formulaire → même webhook n8n que impact-nva.fr
     ------------------------------------------------------------ */
  try {
    var WEBHOOK = 'https://n8n.srv1677224.hstgr.cloud/webhook/impact-nva-lead';
    var ORIGINE = 'site-impact-nva';
    var f = $('#formulaire'), merci = $('#merci'), echec = $('#echec'), bouton = $('#envoyer');
    /* 03/12/2026 : on garde le texte d origine de #echec, parce que la case
       anti-robot non cochee reutilise ce meme bloc pour parler au visiteur. */
    var echecTexte = echec ? echec.innerHTML : '';
    var champ = function (id) { return $('#' + id); };
    champ('entreprise').addEventListener('input', function () { this.setAttribute('data-touche', '1'); });

    var regles = {
      nom: function (v) { return v.trim().length > 1; },
      tel: function (v) { return v.replace(/\D/g, '').length >= 8; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }
    };
    var controler = function (id) {
      var el = champ(id), err = champ(id + 'Erreur'), bon = regles[id](el.value);
      el.setAttribute('aria-invalid', bon ? 'false' : 'true');
      if (bon) el.removeAttribute('aria-describedby'); else el.setAttribute('aria-describedby', id + 'Erreur');
      err.hidden = bon; return bon;
    };
    Object.keys(regles).forEach(function (id) {
      champ(id).addEventListener('blur', function () { if (this.value) controler(id); });
      champ(id).addEventListener('input', function () { if (this.getAttribute('aria-invalid') === 'true') controler(id); });
    });

    var afficherMerci = function (html) {
      merci.innerHTML = html; f.hidden = true; merci.hidden = false; merci.focus();
    };

    /* Le jeton anti-robot, au moment de l envoi et pas avant.
       Un jeton Turnstile ne vaut que 300 secondes. La case est dans le pied
       commun du formulaire : elle se resout des l etape 1. Quelqu un qui prend
       son temps sur les trois etapes arrive donc avec un jeton perime, et il
       etait classe robot. C est arrive a Loic le 11/11/2026 sur son propre
       formulaire : aucun accuse, juste une alerte Telegram.
       Ici : on lit le jeton ; s il est absent ou vide, on en redemande un et on
       attend au maximum six secondes. Passe ce delai on envoie SANS jeton, et
       c est n8n qui tranche. La page ne bloque jamais personne. */
    var lireJeton = function () {
      try {
        if (window.turnstile && typeof window.turnstile.getResponse === 'function') {
          var t = window.turnstile.getResponse('#verif');
          if (t) { return t; }
        }
      } catch (e) { /* widget absent, pas encore rendu, ou en erreur */ }
      var champCache = f.querySelector("[name=cf-turnstile-response]");
      return champCache ? champCache.value : '';
    };

    /* 03/12/2026 - la case anti-robot devient obligatoire QUAND ELLE EST LA.

       Avant : sans jeton on envoyait quand meme, n8n ecartait la demande, et
       le visiteur voyait tout de meme << Merci >>. Un client qui oubliait de
       cocher la case etait donc traite comme un robot sans jamais le savoir,
       et il attendait une demo qui ne venait pas.

       Depuis, deux situations bien distinctes :

       - La verification fonctionne mais n a pas abouti -> on BLOQUE l envoi
         et on le dit clairement. Soit elle est encore en cours (elle se
         valide seule en une a trois secondes pour un visiteur ordinaire),
         soit elle attend un clic du visiteur. Dans les deux cas il peut s en
         sortir : renvoyer suffit.

       - Le widget n a PAS pu s afficher du tout (bloqueur de publicite,
         antivirus, reseau d entreprise, panne chez Cloudflare) -> on envoie
         SANS jeton, exactement comme avant. n8n ecartera peut-etre la
         demande, mais Loic recevra l alerte Telegram avec le nom et le
         telephone, et pourra rappeler. Bloquer ici ferait perdre le prospect
         en silence, sans que personne ne l apprenne : c est pire que tout.

       Le deuxieme argument passe a la suite dit laquelle des deux. */
    var widgetAffiche = function () {
      try {
        /* Turnstile n a pas pu se charger : bloqueur, antivirus, reseau. */
        if (!window.turnstile || typeof window.turnstile.reset !== 'function') return false;
        /* Cloudflare a signale une panne par data-error-callback (domaine non
           autorise, service indisponible...). Mesure le 03/12/2026 : dans ce
           cas la boite #verif garde quand meme sa hauteur CSS, donc regarder
           sa taille ne prouve RIEN. Seul ce drapeau est fiable. */
        if (window.nvaVerifHS) return false;
        return !!document.querySelector('#verif');
      } catch (e) { return false; }
    };

    var jetonFrais = function (suite) {
      var rendu = false;
      var rendre = function (j, raison) { if (!rendu) { rendu = true; suite(j || '', raison); } };

      var dejaLa = lireJeton();
      if (dejaLa) { rendre(dejaLa, 'ok'); return; }

      /* Widget absent ou jamais rendu : on part sans jeton, comme avant. */
      if (!widgetAffiche()) { rendre('', 'indisponible'); return; }

      /* La case est bien la, et pourtant pas de jeton : soit il a expire
         (un jeton Turnstile ne vaut que 300 secondes), soit le visiteur ne l a
         jamais cochee. On relance la verification et on laisse six secondes. */
      try {
        window.turnstile.reset('#verif');
      } catch (e) { rendre('', 'indisponible'); return; }

      var debut = Date.now();
      var guet = setInterval(function () {
        var t = lireJeton();
        if (t) { clearInterval(guet); rendre(t, 'ok'); }
        else if (Date.now() - debut > 6000) {
          clearInterval(guet);
          /* Toujours rien au bout de six secondes : si la case est encore
             affichee, c est au visiteur de la cocher. Si elle a disparu
             entre-temps, on retombe dans le cas tolerant. */
          rendre('', widgetAffiche() ? 'a-cocher' : 'indisponible');
        }
      }, 250);
    };
    var propre = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

    /* ---------- Piege temporel ----------
       L'heure a laquelle le formulaire s'est affiche. Un robot remplit et
       envoie en moins d'une seconde ; un vrai visiteur met plusieurs secondes
       rien qu'a lire les libelles, et ici il doit en plus passer de l'etape 1
       a l'etape 2. En dessous du seuil on affiche le merci habituel et on
       n'envoie RIEN, exactement comme pour le champ piege : le robot ne sait
       pas qu'il a ete vu, donc il ne reessaie pas autrement. */
    var SEUIL_MS = 3000;
    var affiche = Date.now();

    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); echec.hidden = true; if (echec) echec.innerHTML = echecTexte;
      var bons = Object.keys(regles).map(controler);
      if (bons.indexOf(false) !== -1) { if (allerEtape) allerEtape(2, false); var premier = $('[aria-invalid=true]', f); if (premier) premier.focus(); return; }

      var prenom = propre((champ('nom').value || '').trim().replace(/\s+/g, ' '));
      /* Les deux pieges, traites exactement pareil : champ piege rempli, ou
         envoi plus rapide qu'un humain = robot. On affiche le merci habituel
         et on n'envoie rien, sans le prevenir. */
      if (champ('societe').value.trim() !== '' || (Date.now() - affiche) < SEUIL_MS) { afficherMerci('Merci ' + prenom + ' ! Votre demande est bien reçue.'); return; }

      var entreprise = champ('entreprise').value.trim(), message = champ('msg').value.trim();
      var avecPrismatik = !!(champ('casePrismatik') && champ('casePrismatik').checked);
      var data = {
        nom: champ('nom').value.trim(),
        tel: champ('tel').value.trim(),
        email: champ('email').value.trim(),
        metier: champ('activite').value.trim() || 'Non précisé',
        offre: champ('offre').value,
        msg: (entreprise ? 'Entreprise : ' + entreprise + '\n' : '') + (champ('demo') && champ('demo').checked ? 'Démo du futur site demandée\n' : '') + (champ('logoLien') && champ('logoLien').value.trim() ? 'Logo : ' + champ('logoLien').value.trim() + '\n' : '') + (avecPrismatik ? 'Option Prismatik demandée (+290 €)\n' : '') + message,
        origine: ORIGINE,
        logo: window.__logoDemo || '',
        demo: !!(champ('demo') && champ('demo').checked),
        entreprise: entreprise,
        /* Rempli juste avant l envoi par jetonFrais, jamais a l etape 1. */
        verif: '',
        /* Combien de temps le formulaire est reste ouvert, pour que n8n
           puisse recaler aussi les envois trop rapides qui ne passent pas
           par cette page. */
        delai_ms: Date.now() - affiche
      };
      var libelle = bouton.textContent;
      bouton.disabled = true; bouton.textContent = 'Envoi en cours…';
      jetonFrais(function (jeton, raison) {
      /* 03/12/2026 : la verification est en etat de marche mais n a pas
         abouti = on n envoie pas, et on le dit. Le visiteur reste sur son
         formulaire, tout est conserve.
         ATTENTION au vocabulaire : Turnstile est en mode Managed. Pour un
         visiteur juge non suspect il se valide TOUT SEUL, sans aucune case a
         cocher (constate par Loic le 03/12 sur son propre site). Le message
         ne doit donc pas promettre une case : il parle de la verification,
         qui tantot se coche seule, tantot demande un clic. */
      if (raison === 'a-cocher') {
        bouton.disabled = false; bouton.textContent = libelle;
        if (echec) {
          echec.innerHTML = 'La <b>v\u00e9rification anti-robot</b> juste au-dessus n\u2019est pas encore pass\u00e9e au vert. Patientez un instant qu\u2019elle se termine \u2014 ou cochez-la si elle vous le demande \u2014 puis renvoyez votre demande.';
          echec.hidden = false;
        }
        try {
          var boite = document.querySelector('#verif');
          if (boite && boite.scrollIntoView) boite.scrollIntoView({ block: 'center' });
        } catch (e) {}
        return;
      }
      data.verif = jeton;
      fetch(WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) {
          if (!r.ok) throw new Error('http ' + r.status);
          var messages = {
            'Essentiel — 390€': 'Merci ' + prenom + ' ! Vous avez choisi l’offre <b>Essentiel</b> (390 €). On vous recontacte sous 24h. Vous recevez aussi par email votre lien de paiement sécurisé.',
            'Prestige — 690€': 'Merci ' + prenom + ' ! Vous avez choisi l’offre <b>Prestige</b> (690 €). On vous recontacte sous 24h. Vous recevez aussi par email votre lien de paiement sécurisé.',
            'Signature — 1 290€': 'Merci ' + prenom + ' ! Vous avez choisi la <b>Signature</b> (1 290 €). On vous recontacte sous 24h pour construire votre site. Vous recevez aussi par email votre lien de paiement sécurisé.'
          };
          if (avecPrismatik && data.offre === 'Signature — 1 290€') messages[data.offre] = 'Merci ' + prenom + ' ! Vous avez choisi la <b>Signature</b> avec l’option <b>Prismatik</b> (1 580 €). On vous recontacte sous 24h pour construire votre site.';
          if (data.demo) { afficherMerci('Merci ' + prenom + ' ! Votre <b>démo offerte</b> est en préparation : elle vous arrive sous 24 h dès que nous avons vos éléments (logo, photos, informations). Vous voyez votre futur site avant tout paiement.'); return; }
          afficherMerci(messages[data.offre] || 'Merci ' + prenom + ' ! On regarde votre besoin et on vous conseille la bonne formule, Essentiel, Prestige ou Signature, sous 24h.');
        })
        .catch(function () { echec.hidden = false; })
        .then(function () { bouton.disabled = false; bouton.textContent = libelle; });
      });
    });
  } catch (e) {}

  if (anime) reveiller();
})();
