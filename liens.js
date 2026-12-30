(function (monde) {
'use strict';
monde.creerLiens = function (P) {
  const mot = (id, m, f, n) => P[id].sexe === 'F' ? f : P[id].sexe === 'M' ? m : n || m;
  const nom = id => P[id].nom;
  const min = t => t.charAt(0).toLowerCase() + t.slice(1);
  const maj = t => t.charAt(0).toUpperCase() + t.slice(1);
  const de = t => /^[aeiouyéèêâîôûh«]/i.test(t) ? 'd\'' + t : 'de ' + t;
  const fois = (t, n) => { let s = ''; for (let k = 0; k < n; k++) s += t; return s; };
  function ancetres(i) {
    const vus = {}; vus[i] = [i];
    for (const file = [i]; file.length;) {
      const x = file.shift();
      for (const q of P[x].parents) if (P[q] && !vus[q]) { vus[q] = vus[x].concat(q); file.push(q); }
    }
    return vus;
  }
  function sang(a, b) {
    const A = ancetres(a), B = ancetres(b); let mieux = null;
    for (const x of Object.keys(A)) if (B[x]) {
      const t = A[x].length + B[x].length;
      if (!mieux || t < mieux.t) mieux = {t: t, ids: A[x].concat(B[x].slice(0, -1).reverse()), pas: fois('U', A[x].length - 1) + fois('D', B[x].length - 1)};
    }
    return mieux;
  }
  function chemin(a, b) {
    const s = sang(a, b); if (s) return s;
    const vus = {}; vus[a] = {ids: [a], pas: ''};
    for (const file = [a]; file.length;) {
      const x = file.shift(), v = vus[x];
      if (x === b) return v;
      const pas = (l, c) => l.forEach(q => { if (P[q] && !vus[q]) { vus[q] = {ids: v.ids.concat(q), pas: v.pas + c}; file.push(q); } });
      pas(P[x].parents, 'U'); pas(P[x].enfants, 'D'); pas(P[x].conjoints, 'C');
    }
    return null;
  }

  function parSang(c) {
    const a = c.pas.split('U').length - 1, b = c.pas.length - a, ids = c.ids, z = ids[ids.length - 1];
    const cote = a > 1 ? mot(ids[1], ' paternel', ' maternel', '') : '', accord = cote && P[z].sexe === 'F' ? cote + 'le' : cote;
    if (!b) {
      if (a === 1) return mot(z, 'père', 'mère', 'parent');
      if (a < 5) return fois('arrière-', a - 2) + mot(z, 'grand-père', 'grand-mère', 'grand-parent') + accord;
      return mot(z, 'ancêtre direct', 'ancêtre directe') + ', ' + a + ' générations au-dessus';
    }
    if (!a) {
      if (b === 1) return mot(z, 'fils', 'fille', 'enfant');
      if (b < 5) return fois('arrière-', b - 2) + mot(z, 'petit-fils', 'petite-fille', 'petit-enfant');
      return mot(z, 'descendant direct', 'descendante directe') + ', ' + b + ' générations au-dessous';
    }
    if (a === 1 && b === 1) {
      const x = P[ids[0]].parents, y = P[z].parents, communs = x.filter(q => y.indexOf(q) >= 0);
      return mot(z, 'frère', 'sœur', 'frère ou sœur') + (!P[z].entier && !P[ids[0]].entier && x.length > 1 && y.length > 1 && communs.length < 2 ? mot(communs[0], ' (même père)', ' (même mère)', '') : '');
    }
    if (a === 1 && b < 5) return b === 2 ? mot(z, 'neveu', 'nièce') : fois('arrière-', b - 3) + mot(z, 'petit-neveu', 'petite-nièce');
    if (b === 1 && a < 5) return a === 2 ? mot(z, 'oncle', 'tante') + accord : fois('arrière-', a - 3) + mot(z, 'grand-oncle', 'grand-tante') + accord;
    if (b === 1) return mot(z, 'frère', 'sœur') + ' ' + de(nom(ids[a - 1])) + ' (ancêtre)';
    if (a === 2 && b === 2) return mot(z, 'cousin germain', 'cousine germaine');
    if (a === 3 && b === 3) return mot(z, 'cousin issu de germains', 'cousine issue de germains');
    if (a > 2 && b === 2) return mot(z, 'cousin germain', 'cousine germaine') + ' ' + de(nom(ids[a - 2])) + ' (' + parSang({ids: ids.slice(0, a - 1), pas: fois('U', a - 2)}) + ')';
    if (a === 2 && b < 6) return parSang({ids: ids.slice(4), pas: fois('D', b - 2)}) + ' ' + de(nom(ids[4])) + ' (' + mot(ids[4], 'cousin germain', 'cousine germaine') + ')';
    return mot(z, 'cousin éloigné', 'cousine éloignée');
  }

  function dire(c) {
    const p = c.pas, ids = c.ids, n = p.length, z = ids[n];
    if (/^U*D*$/.test(p)) return parSang(c);
    const connus = {
      C: ['conjoint', 'conjointe'], CU: ['beau-père', 'belle-mère'], UC: ['beau-père', 'belle-mère'], CD: ['beau-fils', 'belle-fille'],
      DC: ['gendre', 'belle-fille'], CUD: ['beau-frère', 'belle-sœur'], UDC: ['beau-frère', 'belle-sœur'], UUDC: ['oncle par alliance', 'tante par alliance'],
      UUUDC: ['grand-oncle par alliance', 'grand-tante par alliance'], CUDD: ['neveu par alliance', 'nièce par alliance'], UDDC: ['neveu par alliance', 'nièce par alliance']
    }[p];
    if (connus) return mot(z, connus[0], connus[1]);
    let k = n - 1;
    if (p[k] !== 'C') while (k > 0 && /^U*D*$/.test(p.slice(k - 1))) k--;
    const bout = {ids: ids.slice(k), pas: p.slice(k)}, avant = {ids: ids.slice(0, k + 1), pas: p.slice(0, k)};
    const lien = bout.pas === 'C' ? mot(z, 'conjoint', 'conjointe') : parSang(bout);
    const court = dire(avant);
    return lien + ' ' + de(nom(ids[k])) + (court.length < 28 ? ' (' + court + ')' : '');
  }

  const memoire = {}, trajets = {};
  const trajet = (a, b) => { const cle = a + '>' + b; return cle in trajets ? trajets[cle] : (trajets[cle] = chemin(a, b)); };
  function lien(a, b) {
    if (a === b) return 'Moi';
    const cle = a + '>' + b;
    if (!(cle in memoire)) { const c = trajet(a, b); memoire[cle] = c ? maj(dire(c)) : 'Lien exact à trouver'; }
    return memoire[cle];
  }
  function rang(a, b) {
    const c = trajet(a, b); if (!c) return 900;
    const p = c.pas, n = p.length;
    if (/^(U*|D*)$/.test(p)) return n;
    if (/^U+D+$/.test(p) || /^(U*D*)C$/.test(p) || /^C(U|D|UD)$/.test(p)) return n + .5;
    return 100 + n;
  }
  function doute(a, b) {
    const c = trajet(a, b); let pire = '';
    if (c) for (let k = 1; k < c.ids.length; k++) {
      const x = c.ids[k - 1], y = c.ids[k], f = c.pas[k - 1] === 'U' ? (P[x].probables || {})[y] : c.pas[k - 1] === 'D' ? (P[y].probables || {})[x] : null;
      if (f && pire !== 'probable') pire = f.niveau;
    }
    return pire;
  }
  const cote = (a, b) => { const c = trajet(a, b); return c && c.pas.charAt(0) === 'U' ? mot(c.ids[1], 'pere', 'mere', '') : ''; };
  function generations(i) {
    const vus = {}, l = []; let rang = [{id: i, cote: ''}];
    while (rang.length) {
      const haut = [];
      rang.forEach(r => P[r.id].parents.slice().sort((x, y) => (P[x].sexe === 'F') - (P[y].sexe === 'F')).forEach(q => {
        if (P[q] && !vus[q]) { vus[q] = 1; haut.push({id: q, enfant: r.id, cote: r.cote || (P[q].sexe === 'F' ? 'M' : 'P')}); }
      }));
      if (haut.length) l.push(haut);
      rang = haut;
    }
    return l;
  }
  const peres = i => P[i].parents.filter(q => P[q] && P[q].sexe !== 'F'), meres = i => P[i].parents.filter(q => P[q] && P[q].sexe === 'F');
  function naissance(i) {
    const ne = P[i].ne || '', m = /^née (?!.*inconnu)(.+)$/.exec(ne), n = (m ? m[1] : nom(i)).replace(/,.*| née? \d.*/, '').split(' ');
    return P[i].inconnu || /inconnu/.test(ne) || !m && n.length < 2 ? '' : n[n.length - 1];
  }
  function racines(u) {
    const l = peres(u).concat(meres(u)), c = P[u].conjoints.filter(q => P[q] && P[q].parents.length && P[q].enfants.some(e => P[u].enfants.indexOf(e) >= 0))[0];
    return l.concat(c ? peres(c).concat(meres(c)) : l.reduce((x, q) => x.concat(meres(q)), []));
  }
  function branches(u, plus, moins) {
    const vus = {}, socle = {}, r = racines(u), ferme = i => (moins || []).indexOf(i) >= 0;
    const pose = i => { vus[i] = 1; socle[i] = 1; };
    pose(u); P[u].parents.forEach(q => { if (P[q]) { pose(q); P[q].parents.forEach(g => { if (P[g]) pose(g); }); } });
    r.forEach(pose);
    const monte = i => { for (let x = i, n = 0; x && n < 60; n++) { pose(x); P[x].parents.forEach(q => { if (P[q]) pose(q); }); x = peres(x)[0]; } };
    r.filter(i => !ferme(i)).forEach(monte); (plus || []).forEach(i => { if (P[i]) monte(i); });
    const gardes = i => { const l = P[i].conjoints.filter(q => P[q]), sur = q => socle[q] || (P[i].unions || {})[q] >= 0; return l.length > 1 && l.some(sur) ? l.filter(sur) : l; };
    const file = Object.keys(socle);
    while (file.length) { const i = file.pop(); gardes(i).forEach(q => { vus[q] = 1; }); P[i].enfants.forEach(e => { if (P[e] && !vus[e]) { vus[e] = 1; file.push(e); } }); }
    const dessus = i => { const s = {}; for (const l = [i]; l.length;) P[l.pop()].parents.forEach(q => { if (P[q] && !s[q] && !vus[q]) { s[q] = 1; l.push(q); } }); return Object.keys(s).length; };
    const fermees = Object.keys(vus).filter(i => P[i].parents.some(q => P[q] && !vus[q])).map(i => ({id: i, nom: naissance(i), n: dessus(i)})).sort((x, y) => rang(u, x.id) - rang(u, y.id) || y.n - x.n);
    return {vus: vus, racines: r.map(i => ({id: i, nom: naissance(i), ouverte: !ferme(i)})), fermees: fermees};
  }
  return {branches: branches, naissance: naissance, lien: lien, trajet: trajet, rang: rang, doute: doute, cote: cote, generations: generations, de: de, min: min};
};
})(typeof window === 'undefined' ? globalThis : window);
