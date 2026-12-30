(function () {
'use strict';
const X = window.COFFRE_OUVERT, $ = i => document.getElementById(i), vue = $('vue');
let P, M, R, D, C, L, MAJ, profil = X.lit('profil'), oeil = null, cote = '';
const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';').replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/ au-des/g, ' au\u2011des');
const simple = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe');
const nb = (n, un, des) => n + ' ' + (n > 1 ? des : un);
const an = t => +(/\b(1[5-9]\d\d|20\d\d)\b/.exec(t || '') || [])[0] || 0;
const maj = t => t.charAt(0).toUpperCase() + t.slice(1);
const jour = t => { if (!t) return ''; const x = t.split(', '), d = x[0]; return (/^\d\d\//.test(d) ? 'le ' + d : /^vers/.test(d) ? d : 'en ' + d) + (x[1] ? ' à ' + x[1] : '').replace(/^ à Le /, ' au '); };
const parAge = (a, b) => (an(P[a].naissance) || 9999) - (an(P[b].naissance) || 9999);
const vu = () => oeil || profil;                       // la personne dont on prend le regard
const lien = i => L.lien(vu(), i);
const voiles = t => esc(t).replace(/\[\[(.+?)\|([^]+?)\]\]/g, '<button type="button" class="voile">Passage difficile : $1. <u>Toucher pour lire</u></button><span class="dessous" hidden>$2</span>');
let leves = {};   // passages que le lecteur a choisi de lire sur cette page
document.addEventListener('click', e => {
  let b = e.target; while (b && b.className !== 'voile') b = b.parentNode;
  if (b) { const s = b.nextSibling; leves[s.innerHTML] = 1; s.hidden = false; b.hidden = true; }
});
const fratrie = i => Object.keys(P).filter(k => k !== i && P[k].parents.some(q => P[i].parents.indexOf(q) >= 0)).sort(parAge);
const initiales = i => { const m = P[i].nom.replace(/[«»,]/g, '').split(/[ -]+/).filter(x => /^[A-ZÉÈ]/.test(x)); return m[0].charAt(0) + (m.length > 1 ? m[m.length - 1].charAt(0) : ''); };
const jeuneFille = i => P[i].ne ? '<em>' + esc(P[i].ne) + '</em>' : '';   // toujours visible sous le nom d'usage
const precision = i => { const p = P[i]; if (/ /.test(p.nom)) return ''; const q = p.parents.filter(x => / /.test(P[x].nom))[0], c = p.conjoints[0]; return q ? (p.sexe === 'F' ? 'fille ' : 'fils ') + L.de(P[q].nom) : c ? 'avec ' + P[c].nom : p.parents[0] ? (p.sexe === 'F' ? 'fille ' : 'fils ') + L.de(P[p.parents[0]].nom) : ''; };
const DESSINS = {
  coquelicot: '<path d="M32 34v26M32 52c-9 0-13-4-14-10 8 0 13 3 14 10z"/><g fill="#e4523f" stroke="none"><circle cx="23" cy="22" r="11"/><circle cx="41" cy="22" r="11"/><circle cx="32" cy="14" r="11"/><circle cx="32" cy="29" r="11"/></g><circle cx="32" cy="21" r="5" fill="#1b1013" stroke="none"/>',
  berceau: '<path d="M8 30h48c0 14-10 22-24 22S8 44 8 30zM8 30C8 16 18 8 30 8v22M14 58c10-5 26-5 36 0"/><circle cx="42" cy="22" r="6" fill="#f2b91d" stroke="none"/>',
  alliances: '<circle cx="23" cy="38" r="16"/><circle cx="42" cy="38" r="16" stroke="#f2b91d"/><path d="M32 14l-5-6h10z" fill="#f2b91d" stroke="none"/>',
  livret: '<path d="M12 6h40v52H12zM20 6v52M28 40h16M28 48h16"/><path d="M36 14l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#f2b91d" stroke="none"/>',
  bougie: '<path d="M32 4c7 8 8 12 8 15a8 8 0 0 1-16 0c0-3 1-7 8-15z" fill="#f2b91d" stroke="none"/><path d="M32 27v5M24 32h16v24H24zM14 58h36"/>',
  chemise: '<path d="M6 14h20l6 7h26v33H6z"/><path d="M14 33h36M14 43h24"/>',
  plume: '<path d="M55 7C34 9 19 24 16 45L9 57M16 45C36 45 50 32 55 7M24 33l13-1M31 23l13-1M8 59h26"/>',
  epi: '<path d="M32 60V14"/><g fill="#f2b91d" stroke="none"><ellipse cx="32" cy="10" rx="4" ry="8"/><ellipse cx="23" cy="21" rx="4" ry="8" transform="rotate(-28 23 21)"/><ellipse cx="41" cy="21" rx="4" ry="8" transform="rotate(28 41 21)"/><ellipse cx="23" cy="34" rx="4" ry="8" transform="rotate(-28 23 34)"/><ellipse cx="41" cy="34" rx="4" ry="8" transform="rotate(28 41 34)"/></g>',
  cadre: '<path d="M10 6h44v52H10z"/><path d="M17 13h30v38H17z"/><circle cx="32" cy="27" r="6"/><path d="M21 48c1-8 5-12 11-12s10 4 11 12"/>',
  cahier: '<path d="M14 6h36v52H14zM22 6v52"/><path d="M30 20h13M30 29h13M30 38h8"/><path d="M9 14h9M9 25h9M9 36h9M9 47h9" stroke="#f2b91d"/>',
  maison: '<path d="M8 30L32 9l24 21M14 26v30h36V26"/><path d="M27 56V40h10v16z" fill="#f2b91d" stroke="none"/>',
  livre: '<path d="M32 16C26 11 17 9 7 10v40c10-1 19 1 25 6 6-5 15-7 25-6V10c-10-1-19 1-25 6zM32 16v40M14 20c4 0 8 1 11 3M14 30c4 0 8 1 11 3M50 20c-4 0-8 1-11 3M50 30c-4 0-8 1-11 3"/>',
  medaille: '<path d="M22 4l10 22L42 4M22 4h20"/><circle cx="32" cy="42" r="16" fill="#f2b91d" stroke="none"/><path d="M32 33l3 6 6 1-5 4 1 7-5-3-5 3 1-7-5-4 6-1z" stroke="#5c1734" stroke-width="2"/>',
  papier: '<path d="M14 5h26l10 10v44H14zM40 5v10h10M22 26h20M22 35h20M22 44h13"/>',
  rameau: '<path d="M4 60C22 50 40 32 58 6"/><path d="M17 51c-1-9-5-13-12-15 0 9 4 14 12 15zM29 40c-2-10-6-14-13-17 0 10 4 16 13 17zM41 27c-2-9-5-13-12-16 0 9 4 14 12 16zM22 47c8 3 14 1 19-5-8-3-14-1-19 5zM34 35c8 3 14 1 19-5-8-3-14-1-19 5zM45 22c7 3 12 1 16-5-7-2-12 0-16 5z" fill="currentColor" stroke="none"/>'
};
const dessin = (n, c) => '<svg class="' + (c || 'dessin') + '" viewBox="0 0 64 64" aria-hidden="true">' + DESSINS[n] + '</svg>';
const photoDe = i => M.filter(m => m.portraitDe === i && m.pages.length)[0];
const teinte = i => i === vu() ? 'soi' : L.cote(vu(), i) || 'autre';
const medaillon = (i, classe, plus) => {
  const f = photoDe(i);
  return '<span class="med ' + (classe || '') + ' ' + teinte(i) + '"' + (plus || '') + '>' + (f ? image(f.pages[0][1], '') : '<span aria-hidden="true">' + esc(initiales(i)) + '</span>') + '</span>';
};
const sansPreuve = n => maj(n) + ', sans preuve absolue';
const doute = i => L.doute(vu(), i);
const marque = n => n ? '<span class="doute">' + sansPreuve(n) + '</span>' : '';
function carte(i, opt) {
  const o = opt || {}, p = P[i], dessous = o.texte || lien(i), vie = p.vie || '', d = doute(i);
  return '<a class="carte ' + teinte(i) + (d ? ' incertain' : '') + '" href="#' + (o.vers || 'a') + '-' + i + '">' + medaillon(i) + '<span class="dit"><b>' + esc(p.nom) + '</b>' + jeuneFille(i) + '<i>' + esc(dessous) + '</i>' + (vie ? '<small>' + esc(vie) + '</small>' : '') + marque(d) + '</span></a>';
}
const cartes = (l, o) => '<div class="cartes">' + l.map(i => carte(i, o)).join('') + '</div>';
const rang = i => L.rang(vu(), i);
const parRang = (a, b) => rang(a) - rang(b) || parAge(a, b);
const deMaFamille = i => rang(i) < 100;
let champs = {};
const cleBranches = () => 'branches:' + vu();
const choixBranches = () => { let c = null; try { c = JSON.parse(X.lit(cleBranches())); } catch (e) { /* rien */ } return {tout: !!(c && c.tout), plus: c && c.plus || [], moins: c && c.moins || []}; };
const branches = () => { const c = choixBranches(), cle = vu() + JSON.stringify(c); return champs[cle] || (champs[cle] = c.tout ? {vus: P, racines: L.branches(vu()).racines, fermees: []} : L.branches(vu(), c.plus, c.moins)); };
const visible = i => !!branches().vus[i];
const montrees = (l, i) => i && !visible(i) ? l : l.filter(visible);   // chez une personne d'une branche cachée, rien n'est retiré
const caches = () => Object.keys(P).length - Object.keys(branches().vus).length;
const nomBranche = b => b.nom ? 'Branche ' + b.nom : 'Famille ' + L.de(P[b.id].nom);
const ouvrir = i => '<button type="button" class="ouvrir" data-ouvre="' + i + '" aria-label="' + esc('Montrer la famille ' + L.de(P[i].nom)) + '">' + (L.naissance(i) ? 'Montrer la branche ' + esc(L.naissance(i)) : 'Montrer sa famille') + '</button>';
const parentsCaches = i => visible(i) && P[i].parents.some(q => P[q] && !visible(q));
const noteBranches = () => { const n = caches(), b = branches().racines.filter(x => x.ouverte && x.nom).map(x => x.nom).filter((x, k, l) => l.indexOf(x) === k); return n ? '<p class="note filtre">Branches ' + esc(b.join(', ')) + '. ' + nb(n, 'autre personne est cachée', 'autres personnes sont cachées') + '.</p><a class="bouton clair" href="#branches">Choisir les branches</a>' : ''; };
function changeBranches(c) { X.garde(cleBranches(), c.tout || c.plus.length || c.moins.length ? JSON.stringify(c) : null); }
function ouvreBranche(i, b) {
  const c = choixBranches(), k = c.moins.indexOf(i), g = b.closest ? b.closest('.gen') : null, q = b.closest ? b.closest('.case,.pied') : null, haut = q ? q.getBoundingClientRect().top : 0, n = g && +g.getAttribute('data-n'), y = window.pageYOffset;
  if (k >= 0) c.moins.splice(k, 1); else if (c.plus.indexOf(i) < 0) c.plus.push(i);
  changeBranches(c); if (foret) foret.monte(n, q, i);
  revient = true; pile[ici] = y; affiche();
  if (foret && g) { const s = vue.querySelector('[data-n="' + n + '"]'), z = s && (n ? s.querySelector('.case') : s); if (z) window.scrollTo(0, window.pageYOffset + z.getBoundingClientRect().top - haut); }
}
document.addEventListener('click', e => { let b = e.target; while (b && b.getAttribute && !b.getAttribute('data-ouvre')) b = b.parentNode; if (b && b.getAttribute) ouvreBranche(b.getAttribute('data-ouvre'), b); });
function mesBranches() {
  const c = choixBranches(), b = branches(), total = Object.keys(b.vus).length, depart = b.racines.filter(x => P[x.id].parents.length || x.nom), ajout = c.plus.filter(i => P[i]);
  const seche = x => x.ouverte && !c.tout && Object.keys(L.branches(vu(), c.plus, c.moins.concat(x.id)).vus).length === total;
  const rang2 = (x, oui, attribut) => '<li><span class="dit"><b>' + esc(nomBranche(x)) + '</b><small>' + esc((x.id === vu() ? '' : 'Par ' + P[x.id].nom + (P[x.id].ne ? ', ' + P[x.id].ne : '') + '. ') + lien(x.id)) + '</small></span>' + (attribut === 'data-depart' && seche(x) ? '<small class="seche">Toujours montrée</small>' : '<button type="button" class="petit" ' + attribut + '="' + x.id + '" aria-pressed="' + oui + '" aria-label="' + esc((oui ? 'Cacher : ' : 'Montrer : ') + nomBranche(x)) + '">' + (oui ? 'Cacher' : 'Montrer') + '</button>') + '</li>';
  vue.innerHTML = '<div class="page"><h1>Les branches montrées</h1><p>' + (c.tout ? 'Tout l\'arbre est montré : ' + Object.keys(P).length + ' personnes.' : nb(Object.keys(b.vus).length, 'personne montrée', 'personnes montrées') + ', ' + nb(caches(), 'cachée', 'cachées') + '. Rien n\'est effacé.') + '</p>'
    + '<div class="choix"><button type="button" data-tout="" aria-pressed="' + !c.tout + '">Mes branches</button><button type="button" data-tout="1" aria-pressed="' + c.tout + '">Tout l\'arbre</button></div>'
    + (c.tout ? '' : '<h2>Mes branches</h2><ul class="branches">' + depart.map(x => rang2(x, x.ouverte, 'data-depart')).join('') + ajout.map(i => rang2({id: i, nom: L.naissance(i)}, true, 'data-retire')).join('') + '</ul>'
      + (c.plus.length || c.moins.length ? '<button type="button" class="bouton clair" id="depart">Revenir au choix de départ</button>' : '')
      + (b.fermees.length ? '<h2>Les branches cachées</h2><ul class="branches">' + b.fermees.filter(x => c.moins.indexOf(x.id) < 0).map(x => rang2(x, false, 'data-ajoute')).join('') + '</ul>' : '')) + '</div>';
  const sur = (a, f) => Array.prototype.forEach.call(vue.querySelectorAll('[' + a + ']'), q => { q.onclick = () => { const y = window.pageYOffset, v = q.getAttribute(a); f(v); changeBranches(c); mesBranches(); window.scrollTo(0, y); const z = vue.querySelector('[data-depart="' + v + '"],[data-retire="' + v + '"],[data-ajoute="' + v + '"],[data-tout="' + v + '"]'); if (z) z.focus({preventScroll: true}); }; });
  const bascule = (l, v) => { const k = l.indexOf(v); if (k < 0) l.push(v); else l.splice(k, 1); };
  sur('data-tout', v => { c.tout = !!v; }); sur('data-depart', v => bascule(c.moins, v)); sur('data-retire', v => bascule(c.plus, v)); sur('data-ajoute', v => bascule(c.plus, v));
  if ($('depart')) $('depart').onclick = () => { X.garde(cleBranches(), null); mesBranches(); window.scrollTo(0, 0); };
}
const maFamille = () => oeil ? 'Dans la famille ' + esc(L.de(P[oeil].nom)) : 'Dans votre famille';
function couples(i) {
  const p = P[i], t = {}, f = p.sexe === 'F' ? 'e' : '';
  montrees(p.conjoints, i).forEach(c => {
    const u = (p.unions || {})[c], morts = p.statut === 'decede' && P[c].statut !== 'vivant';
    const titre = u === -1 ? 'Séparé' + f + ' de' : u >= 0 ? 'Marié' + f + ' avec' : morts ? 'Conjoint' + (P[c].sexe === 'F' ? 'e' : '') : 'En couple avec';
    (t[titre] = t[titre] || []).push(c);
  });
  return Object.keys(t).map(k => [k, t[k]]);
}
const maries = (a, b) => (P[a].unions || {})[b] >= 0;
const ETAGES = ['', 'Parents', 'Grands-parents'];
const grosTexte = () => +(X.lit('taille') || 100) > 110;
const enLignes = i => { const q = P[i], m = q.nom.replace(/,.*/, '').split(' '); return q.inconnu || m.length < 2 ? [m.join(' ')] : [m.slice(0, -1).join(' '), m[m.length - 1]]; };
const vieCourte = i => (P[i].vie || '').replace(/ – /, '-');
const plaque = (i, titre) => '<span class="plaque">' + (titre ? '<i>' + esc(titre) + '</i>' : '') + enLignes(i).map(x => '<b>' + esc(x) + '</b>').join('') + (P[i].ne ? '<small>' + esc(P[i].ne) + '</small>' : '') + (P[i].vie ? '<small>' + esc(vieCourte(i)) + '</small>' : '') + '</span>';
const ANNEAUX = '<svg class="anneaux" viewBox="0 0 26 18" aria-hidden="true"><circle cx="9" cy="9" r="6.5"/><circle cx="17" cy="9" r="6.5"/></svg>';
const LEGENDE = '<p class="legende"><svg viewBox="0 0 44 8" aria-hidden="true"><path d="M2 4h40"/></svg><span><b>Branche en pointillé :</b> parent probable, sans preuve absolue. La fiche dit pourquoi.</span></p>';
function pied(c, vers, socle) {
  const l = montrees(P[c].conjoints, c), q = l.length === 1 ? l[0] : null, d = q && (L.doute(c, q) || doute(q)), titre = q && couples(c)[0][0];
  return '<div class="socle' + (q ? ' duo' : '') + '"><div class="pers centre">' + medaillon(c, 't0', ' data-med="' + c + '"') + '<div class="plaque">' + socle + '</div></div>'
    + (q ? '<a class="pers moitie" href="#' + vers + '-' + q + '" aria-label="' + esc(titre + ' ' + P[q].nom + (P[q].ne ? ', ' + P[q].ne : '') + ', ' + lien(q) + (d ? '. ' + sansPreuve(d) : '')) + '">' + medaillon(q, 't1') + plaque(q, titre) + '</a>' + (maries(c, q) ? ANNEAUX : '') : '') + '</div>';
}
function ramure(c, hauteur, vers, socle) {
  const large = grosTexte();
  const parents = (i, bas) => {
    const l = montrees(P[i].parents, c), f = l.filter(q => P[q].sexe === 'F')[0], m = l.filter(q => q !== f)[0], b = l.filter(q => q !== m)[0], absent = t => P[i].statut === 'decede' ? {manque: t} : null;
    if (!l.length) return [null, null];
    if (m && b) return [m, b];
    if (bas && P[i].statut !== 'decede') return [m || b];
    return m ? [m, absent('Mère')] : [absent('Père'), b];
  };
  const etages = [[c]]; for (let k = 0; k < hauteur; k++) etages.push(etages[k].reduce((l, i) => l.concat(typeof i === 'string' ? parents(i, !k) : [null, null]), []));
  while (etages.length > 1 && !etages[etages.length - 1].some(x => typeof x === 'string')) etages.pop();
  const incertain = i => L.doute(c, i) || doute(i), haut = etages.length - 1;
  const rond = (i, t, e) => typeof i === 'string' ? medaillon(i, t + (incertain(i) ? ' incertain' : ''), ' data-med="' + i + '" data-de="' + e + '"' + (L.doute(c, i) ? ' data-doute="1"' : '')) : '<span class="med vide ' + t + '" data-de="' + e + '" data-vide="1"><span aria-hidden="true">?</span></span>';
  const suite = i => typeof i === 'string' && montrees(P[i].parents, c).length ? '<svg class="pousse" viewBox="0 0 24 16" aria-hidden="true"><path d="M12 16V7M12 9C11 3 7 1 2 1c0 6 4 9 10 8zM12 9c1-6 5-8 10-8 0 6-4 9-10 8z"/></svg>' : '';
  const dit = i => esc(P[i].nom + (P[i].ne ? ', ' + P[i].ne : '') + ', ' + lien(i) + (incertain(i) ? '. ' + sansPreuve(incertain(i)) : ''));
  const anneaux = (a, b) => typeof a === 'string' && typeof b === 'string' && maries(a, b) ? ANNEAUX : '';
  let h = '';
  for (let n = haut; n > 0; n--) {
    const l = etages[n], serre = n > 1 && large;
    let r = '';
    for (let k = 0; k < l.length; k += 2) {
      const a = l[k], b = l[k + 1], e = etages[n - 1][k / 2], sommet = n === haut;
      const seul = i => !i ? '<span class="pers rien"></span>' : typeof i !== 'string' ? '<span class="pers">' + rond(i, 't' + n, e) + '<span class="plaque vide">' + i.manque + ' à trouver</span></span>'
        : '<a class="pers" href="#' + vers + '-' + i + '" aria-label="' + dit(i) + '">' + (sommet ? suite(i) : '') + rond(i, 't' + n, e) + plaque(i) + (incertain(i) ? '<span class="doute court">' + maj(incertain(i)) + '</span>' : '') + '</a>';
      if (!a && !b) r += '<div class="couple rien"></div>';
      else if (!serre) r += '<div class="couple">' + seul(a) + (l.length > 1 ? seul(b) : '') + anneaux(a, b) + '</div>';
      else {
        const deux = [a, b].filter(i => typeof i === 'string'), d = deux.map(incertain).filter(Boolean)[0];
        const petit = i => { const m = enLignes(i); if (m[0].length > 11 && /^[^ «]+ [^ ]+$/.test(m[0]) && !P[i].inconnu) m[0] = m[0].split(' ')[0]; return '<span class="nom">' + m.map(x => '<b>' + esc(x) + '</b>').join('') + (/^née (?!.*inconnu)/.test(P[i].ne || '') ? '<small>' + esc(P[i].ne) + '</small>' : '') + '</span>'; };
        r += '<a class="couple serre" href="#' + vers + '-' + (deux[0] && e || deux[0]) + '" aria-label="' + esc('Parents ' + L.de(P[e].nom) + ' : ') + deux.map(dit).join(' ; ') + '">' + (sommet && deux.some(suite) ? suite(deux.filter(suite)[0]) : '')
          + '<span class="paire">' + rond(a || {}, 't' + n, e) + rond(b || {}, 't' + n, e) + '</span><span class="plaque">' + deux.map(petit).join('') + '</span>' + (d ? '<span class="doute court">' + maj(d) + '</span>' : '') + '</a>';
      }
    }
    const titre = n === 1 && l.length < 2 ? (P[l[0]].sexe === 'F' ? 'Mère' : 'Père') : ETAGES[n];
    h += (n === haut && haut > 1 && etages[1].length > 1 ? '<div class="cotes"><span class="pere">Côté père</span><span class="mere">Côté mère</span></div>' : '') + '<p class="etagere"><span>' + titre + '</span></p><div class="etage e' + n + '">' + r + '</div>';
  }
  const bas = pied(c, vers, socle);
  const incertains = etages.slice(1).some(l => l.some(i => typeof i === 'string' && incertain(i)));
  return (incertains ? LEGENDE : '')
    + '<div class="ramure h' + haut + '"><svg class="bois" aria-hidden="true"></svg>' + h + bas + '</div>';
}
const f1 = v => v.toFixed(1), coudes = (a, b) => { const h = a.y - b.y; return [a.x + (b.x - a.x) * .04, a.y - h * .55, b.x + (a.x - b.x) * .12, b.y + h * .42]; };
const courbe = (a, b) => 'M' + f1(a.x) + ' ' + f1(a.y) + 'C' + coudes(a, b).concat(b.x, b.y).map(f1).join(' ');
const feuille2 = (x, y, angle, g) => { const c = Math.cos(angle) * g, s = Math.sin(angle) * g, q = (u, v) => f1(x + u * c - v * s) + ' ' + f1(y + u * s + v * c); return 'M' + q(0, 0) + 'C' + q(5, -8) + ' ' + q(14, -8) + ' ' + q(20, 0) + ' ' + q(14, 7) + ' ' + q(5, 7) + ' ' + q(0, 0) + 'z'; };
function rameau(a, b, e0, e1, n) {   // de a, en bas, à b, en haut ; épaisseurs e0 et e1 ; n fait varier les feuilles
  const c = coudes(a, b), G = [], D2 = [], L2 = [], feuilles = ['', '', ''];
  const p = t => { const u = 1 - t, i = u * u * u, j = 3 * u * u * t, k = 3 * u * t * t, l = t * t * t; return {x: i * a.x + j * c[0] + k * c[2] + l * b.x, y: i * a.y + j * c[1] + k * c[3] + l * b.y}; };
  for (let k = 0; k <= 16; k++) {
    const t = k / 16, q = p(t), v = p(Math.min(1, t + .02)), w = p(Math.max(0, t - .02)), dx = v.x - w.x, dy = v.y - w.y, l = Math.sqrt(dx * dx + dy * dy) || 1, e = (e0 + (e1 - e0) * t) / 2;
    G.push(f1(q.x - dy / l * e) + ' ' + f1(q.y + dx / l * e)); D2.unshift(f1(q.x + dy / l * e) + ' ' + f1(q.y - dx / l * e)); L2.push(f1(q.x + dy / l * e * .45) + ' ' + f1(q.y - dx / l * e * .45));
    if (k === 4 || k === 7 || k === 10) { const cote2 = (n++ % 2) ? 1 : -1; feuilles[n % 3] += feuille2(q.x + cote2 * -dy / l * e * .6, q.y + cote2 * dx / l * e * .6, Math.atan2(dy, dx) + cote2 * .9, e1 > 4 ? 1.15 : .85); }
  }
  return {bois: 'M' + G.join('L') + 'L' + D2.join('L') + 'z', clair: 'M' + L2.join('L'), feuilles: feuilles};
}
const tronc = (x, y, b, T) => 'M' + f1(x - T) + ' ' + f1(y) + 'C' + [x - T, b - 60, x - T * 1.1, b - 22, x - T * 3.6, b].map(f1).join(' ') + 'Q' + [x - T, b - 8, x, b].map(f1).join(' ') + 'Q' + [x + T, b - 8, x + T * 3.6, b].map(f1).join(' ') + 'C' + [x + T * 1.1, b - 22, x + T, b - 60, x + T, y].map(f1).join(' ') + 'z';
function trace() {
  Array.prototype.forEach.call(vue.querySelectorAll('.ramure .plaque b,.ramure .plaque small,.ramure .duo h1'), b => {   // un nom long rétrécit un peu au lieu d'être coupé
    b.style.fontSize = ''; let t = parseFloat(getComputedStyle(b).fontSize), min = t * .6;
    while (b.scrollWidth > b.clientWidth + 1 && t > min) { t *= .95; b.style.fontSize = t.toFixed(1) + 'px'; }
  });
  Array.prototype.forEach.call(vue.querySelectorAll('.ramure'), z => {
    const s = z.querySelector('.bois'), o = z.getBoundingClientRect(), W = o.width, H = o.height;
    if (!W) return;
    const lieu = e => { const r = e.getBoundingClientRect(); return {x: r.left - o.left + r.width / 2, haut: r.top - o.top, bas: r.bottom - o.top, r: r.width / 2}; };
    const points = {}; Array.prototype.forEach.call(z.querySelectorAll('[data-med]'), e => { points[e.getAttribute('data-med')] = lieu(e); });
    let bois = '', clair = '', feuilles = '', n = 0;
    const base = points[z.querySelector('.centre [data-med]').getAttribute('data-med')], monte = Math.min(1.5, W / 380);
    bois += '<path d="' + tronc(base.x, base.bas - base.r, H - 4, 15 * monte) + '"/>';
    Array.prototype.forEach.call(z.querySelectorAll('[data-de]'), e => {
      const p = points[e.getAttribute('data-de')], q = lieu(e), vide = e.getAttribute('data-vide'); if (!p) return;
      const t = p === base ? [17, 9] : p.r > 32 ? [9, 5.5] : [6, 3.5], a = {x: p.x, y: p.haut + p.r * .5}, b = {x: q.x, y: q.bas - q.r * .5};
      if (vide || e.getAttribute('data-doute')) { bois += '<path class="' + (vide ? 'manque' : 'pointille') + '" d="' + courbe(a, b) + '"/>'; return; }
      const r = rameau(a, b, t[0] * monte, t[1] * monte, n); n += 3;
      bois += '<path d="' + r.bois + '"/>'; clair += '<path d="' + r.clair + '" stroke-width="' + f1(Math.max(1, t[1] * monte * .22)) + '"/>'; r.feuilles.forEach((d, k) => { feuilles += '<path class="f' + k + '" d="' + d + '"/>'; });
    });
    const c = /h[12]/.test(z.className) ? [[.13, .36, .2], [.3, .27, .22], [.5, .25, .2], [.7, .27, .22], [.87, .36, .2], [.1, .58, .17], [.9, .58, .17], [.3, .62, .24], [.7, .62, .24], [.5, .6, .26]].map(q => '<ellipse cx="' + f1(W * q[0]) + '" cy="' + f1(base.haut * q[1]) + '" rx="' + f1(W * q[2]) + '" ry="' + f1(base.haut * .24) + '"/>').join('') : '';
    s.setAttribute('viewBox', '0 0 ' + f1(W) + ' ' + f1(H));
    s.innerHTML = '<g class="cime">' + c + '</g><g class="ecorce">' + bois + '</g><g class="lumiere">' + clair + '</g><g class="feuilles">' + feuilles + '</g>';
  });
}
let retrace = 0; const bientot = force => { clearTimeout(retrace); retrace = setTimeout(() => { trace(); if (foret) foret.mesure(force === true); }, 80); };
window.addEventListener('resize', bientot);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => bientot(true));
const socle = (i, bouton) => '<h1>' + esc(P[i].nom) + '</h1>' + (P[i].ne ? '<em>' + esc(P[i].ne) + '</em>' : '') + '<p class="lien">' + esc(lien(i)) + '</p>' + (P[i].vie ? '<p>' + esc(P[i].vie) + '</p>' : '') + marque(doute(i)) + (bouton || '');
const combien = (l, un, une, des) => l.length > 1 ? 'Ses ' + l.length + ' ' + des : P[l[0]].sexe === 'F' ? 'Sa ' + une : 'Son ' + un;
function famille(i) {
  const p = P[i], f = montrees(fratrie(i), i), e = montrees(p.enfants, i).sort(parAge);
  vue.innerHTML = '<div class="page arbre">' + (visible(i) ? '' : '<p class="note">Une personne d\'une branche cachée.</p>') + (p.parents.length ? '' : '<p class="note">Ses parents ne sont pas encore dans l\'arbre.</p>') + (parentsCaches(i) ? '<p class="note">Ses parents sont dans une branche cachée.</p>' + ouvrir(i) : '') + ramure(i, 2, 'a', socle(i))
    + '<div class="deux"><a class="bouton" href="#p-' + i + '">Ouvrir ' + (i === profil ? 'ma' : 'sa') + ' fiche</a><a class="bouton clair" href="#v-' + i + '">Voir ' + (i === profil ? 'mon' : 'son') + ' arbre en grand</a></div>'
    + (montrees(p.conjoints, i).length > 1 ? couples(i).map(x => '<h2>' + x[0] + '</h2>' + cartes(x[1])).join('') : '')
    + (e.length ? '<h2>' + combien(e, 'fils', 'fille', 'enfants') + '</h2>' + cartes(e) : '')
    + (f.length ? '<h2>' + combien(f, 'frère', 'sœur', 'frères et sœurs') + '</h2>' + cartes(f) : '')
    + (i === vu() ? nouveaux() + aujourdhui() + inviteInstaller() : '') + '</div>';
  hydrate(); trace();
}
const memoireArbre = {};   // endroit quitté, pour le retrouver au retour d'une fiche
let foret = null;
const sansMouvement = () => X.lit('anime') === 'non' || !!window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;
function rangsDe(c) {
  const pire = (a, b) => a === 'probable' || !b ? a : b, rangs = [[{cle: '', gens: [c], doutes: [''], haut: [], bas: 0}]];
  for (let n = 0; n < 60 && rangs[n]; n++) {
    const l = [];
    rangs[n].forEach((x, k) => x.gens.forEach((i, s) => {
      const q = i ? montrees(P[i].parents.filter(y => P[y]), c) : [], f = q.filter(y => P[y].sexe === 'F')[0], m = q.filter(y => y !== f)[0], b = q.filter(y => y !== m)[0];
      x.haut[s] = q.length ? l.length : -1; if (!q.length) return;
      const seul = !(m && b) && P[i].statut !== 'decede', gens = seul ? [m || b] : [m || null, b || null];
      l.push({cle: x.cle + s, de: i, bas: k, cote: s, gens: gens, haut: [], doutes: gens.map(y => y ? pire(x.doutes[s], ((P[i].probables || {})[y] || {}).niveau || '') : '')});
    }));
    if (l.length) rangs.push(l);
  }
  for (let n = rangs.length; n--;) rangs[n].forEach(x => { x.prof = 1 + Math.max.apply(null, x.haut.map(h => h < 0 ? 0 : rangs[n + 1][h].prof)); });
  return rangs;
}
const epoque = l => { const b = l.reduce((t, x) => t.concat(x.gens), []).map(i => i ? P[i].naissance : ''), a = b.map(an).filter(Boolean).sort((x, y) => x - y), z = a[a.length - 1]; return !a.length ? '' : '<span>' + (a[0] === z ? (b.some(t => /vers/.test(t)) ? 'nés vers ' : 'nés en ') + z : 'nés de ' + a[0] + ' à ' + z) + '</span>'; };
function arbreDessine(c) {
  const p = P[c], rangs = rangsDe(c), N = rangs.length - 1, moi = c === profil, e = montrees(p.enfants, c).sort(parAge), petits = e.reduce((l, x) => l.concat(montrees(P[x].enfants, c).filter(q => l.indexOf(q) < 0).sort(parAge)), []);
  const compte = {}; rangs.forEach(l => l.forEach(x => x.gens.forEach(i => { if (i) compte[i] = (compte[i] || 0) + 1; })));
  const ouvert = i => i && visible(c) && parentsCaches(i);
  const personne = (x, s, bouts) => {
    const i = x.gens[s];
    if (!i) return '<span class="pers">' + (bouts ? '<span class="cap"></span>' : '') + '<span class="med vide t1"><span aria-hidden="true">?</span></span><span class="plaque vide">' + (s ? 'Mère' : 'Père') + ' à trouver</span></span>';
    const d = x.doutes[s] || doute(i), fin = !P[i].parents.length && P[i].statut === 'decede';
    return '<a class="pers" href="#p-' + i + '" tabindex="-1" aria-label="' + esc(P[i].nom + (P[i].ne ? ', ' + P[i].ne : '') + (P[i].vie ? ', ' + P[i].vie : '') + '. ' + lien(i) + (d ? '. ' + sansPreuve(d) : '') + (fin ? '. Parents à trouver' : ouvert(i) ? '. Branche cachée' : '')) + '">'
      + (bouts ? '<span class="cap">' + (fin ? '<span>Parents à trouver</span>' : '') + '</span>' : '') + medaillon(i, 't1' + (d ? ' incertain' : '')) + plaque(i) + marque(d) + (compte[i] > 1 ? '<small class="deja">Présent' + (P[i].sexe === 'F' ? 'e' : '') + ' aussi sur une autre branche</small>' : '') + '</a>';
  };
  const rangee = (n) => {
    const l = rangs[n], bouts = l.some(x => x.gens.some((i, s) => i && !P[i].parents.length && P[i].statut === 'decede')), seul = n === 1 && l[0].gens.length < 2, t = seul ? (P[l[0].gens[0]].sexe === 'F' ? 'Mère' : 'Père') : TITRES[n - 1] || 'Ancêtres', ans = epoque(l);
    const bouton = (s, m) => '<button type="button" class="pousser" data-pas="' + s + '" aria-label="Couple ' + m + ', génération ' + n + '"' + (l.length < 2 ? ' hidden' : '') + '>' + (s < 0 ? '‹' : '›') + '</button>';
    return '<section class="gen" data-n="' + n + '"><div class="tete">' + bouton(-1, 'précédent') + '<div class="repere"><h2>Génération ' + n + ' <span>sur ' + N + '</span></h2><p>' + t + (c === vu() ? '' : ' ' + esc(L.de(P[c].nom))) + (ans ? (n > 4 ? ' ' : ', ') + ans : '') + '</p><p class="ou"' + (n < 2 ? ' hidden' : '') + '></p></div>' + bouton(1, 'suivant') + '</div>'
      + '<div class="fil' + (bouts ? ' bouts' : '') + '" role="group" aria-label="Génération ' + n + ', ' + nb(l.length, 'couple', 'couples') + '"><span class="marge"></span>'
      + l.map((x, k) => '<div class="case" data-k="' + k + '"><div class="gens">' + x.gens.map((i, s) => personne(x, s, bouts)).join('') + (x.gens[0] && x.gens[1] && maries(x.gens[0], x.gens[1]) ? ANNEAUX : '') + '</div><p class="issue">Parents ' + esc(L.de(P[x.de].nom)) + '</p>' + x.gens.filter(ouvert).map(ouvrir).join('') + '</div>').join('') + '<span class="marge fin"></span></div></section>';
  };
  const lignees = []; (rangs[2] || []).forEach((x, j) => x.gens.forEach((i, s) => {
    if (!i) return; let n = 2, k = j, cote2 = s, q = i, h;
    while ((h = rangs[n][k].haut[cote2]) >= 0 && rangs[n + 1][h].gens[0] && P[rangs[n + 1][h].gens[0]].sexe !== 'F') { n++; k = h; cote2 = 0; q = rangs[n][k].gens[0]; }
    const nom = (/^née ([^ ]+)$/.exec(P[i].ne || '') || [])[1] || P[q].nom.split(' ').pop();
    if (n > 2 && !P[q].inconnu && !lignees.some(y => y.nom === nom)) lignees.push({nom: nom, n: n, k: k, an: an(P[q].vie)});
  }));
  const descend = (t, l, o) => l.length ? '<h2 class="rang">' + t + '</h2><div class="rangee">' + l.map(i => '<a class="pers" href="#v-' + i + '" aria-label="' + esc('Arbre ' + L.de(P[i].nom) + ', ' + lien(i)) + '">' + medaillon(i, 't2') + plaque(i) + (o ? '<small class="par">' + esc(o(i)) + '</small>' : '') + '</a>').join('') + '</div>' : '';
  const incertains = rangs.some(l => l.some(x => x.gens.some((i, s) => i && (x.doutes[s] || doute(i))))), revenir = grosTexte() || innerWidth < 600 ? (moi ? 'Moi' : esc(p.nom.split(' ')[0])) : 'Revenir à ' + (moi ? 'moi' : esc(p.nom));
  vue.innerHTML = '<div class="page arbre sansfin"><div class="foret">'
    + '<section class="gen pied" data-n="0">' + pied(c, 'p', socle(c, '<a class="petit" href="#p-' + c + '">Ouvrir ' + (moi ? 'ma' : 'sa') + ' fiche</a>')) + '</section>'
    + rangs.slice(1).map((l, k) => rangee(k + 1)).join('')
    + (N ? '<div class="sommet">' + dessin('rameau', 'rameau') + '<p><b>Les plus anciens retrouvés.</b><br>Au-dessus, leurs parents sont à trouver.</p></div>' : parentsCaches(c) ? '<p class="note">Ses parents sont dans une branche cachée.</p>' + ouvrir(c) : '<p class="note">Ses parents ne sont pas encore dans l\'arbre.</p>')
    + rangs.slice(1).map(() => '<svg class="bois" aria-hidden="true"><g class="ecorce"><path/><path class="pointille"/><path class="manque"/></g><g class="lumiere"><path stroke-width="1.6"/></g><g class="feuilles"><path class="f0"/><path class="f1"/><path class="f2"/></g></svg>').join('')
    + '<svg class="bois" aria-hidden="true"><g class="ecorce"><path/></g></svg></div><p class="lu" role="status"></p>'
    + (N > 2 ? '<p class="note">Vers le haut : remonter le temps. De gauche à droite : changer de branche.</p>' : '')
    + (lignees.length > 1 ? '<h2 class="rang">Suivre une lignée</h2><div class="choix lignees">' + lignees.map((x, k) => '<button type="button" data-lignee="' + k + '">' + esc(x.nom) + ' <small>' + (x.an ? 'jusqu\'à ' + x.an : x.n + ' générations') + '</small>' + '</button>').join('') + '</div>' : '')
    + (incertains ? LEGENDE : '')
    + (montrees(p.conjoints, c).length > 1 ? couples(c).map(x => descend(x[0], x[1])).join('') : '')
    + descend(e.length > 1 ? 'Enfants' : 'Enfant', e) + descend(petits.length > 1 ? 'Petits-enfants' : 'Petit-enfant', petits, i => 'par ' + P[P[i].parents.filter(q => e.indexOf(q) >= 0)[0]].nom.split(' ')[0])
    + '<div class="deux">' + (N > 2 ? '<button type="button" class="bouton clair" id="monter">Monter aux plus anciens</button>' : '') + '<a class="bouton clair" href="#branches">Choisir les branches</a><a class="bouton clair" href="#liste">Les ancêtres, en liste</a>' + (c === vu() ? '' : '<a class="bouton clair" href="#ancetres">Revenir à ' + (oeil ? 'l\'arbre ' + esc(L.de(P[vu()].nom)) : 'mon arbre') + '</a>') + '</div>'
    + '<button type="button" id="redescendre" aria-label="Revenir à ' + (moi ? 'moi' : esc(p.nom)) + '" hidden>' + revenir + ' <span aria-hidden="true">↓</span></button></div>';
  foret = pousseForet(c, rangs, lignees);
  hydrate();
}
function pousseForet(c, rangs, lignees) {
  const zone = vue.querySelector('.foret'), tous = (s, r) => Array.prototype.slice.call((r || zone).querySelectorAll(s)), N = rangs.length - 1, dernier = n => rangs[n].length - 1;
  const gens = tous('.gen'), fils = gens.map(g => g.querySelector('.fil')), bois = tous('.bois').map(s => ({s: s, t: tous('path', s)})), ici2 = gens.map(g => g.querySelector('.ou')), cases = fils.map(f => f ? tous('.case', f) : []), boutons = gens.map(g => tous('.pousser', g));
  const pos = rangs.map(() => 0), pose = pos.slice(), Y = []; let W = 0, w = 1, d = 0, axe = 0, xPied = 0, haut = 0, memo = {}, pref = {}, foyer = {n: 0, k: 0}, maitre = 0, doigt = false, anim = 0, repos = 0, image2 = 0, montre2 = rangs.map(() => '');
  const cibles = (n, k) => {
    const m = memo[n + '.' + k]; if (m) return m;
    const t = [], suivi = []; t[n] = k; suivi[n] = true;
    for (let j = n; j > 0; j--) { t[j - 1] = rangs[j][t[j]].bas; suivi[j - 1] = true; }
    for (let j = n; j < N; j++) {
      const x = rangs[j][t[j]], l = rangs[j + 1], q = x.haut[pref[x.cle]]; let u = q >= 0 ? q : -1;
      if (u < 0) x.haut.forEach(h => { if (h >= 0 && (u < 0 || l[h].prof > l[u].prof)) u = h; });
      suivi[j + 1] = suivi[j] && u >= 0;
      if (u < 0) l.forEach((y, h) => { const a = Math.abs(y.bas - t[j]), b = u < 0 ? 1e9 : Math.abs(l[u].bas - t[j]); if (a < b || a === b && y.prof > l[u].prof) u = h; });   // la branche s'arrête : on montre la plus proche
      t[j + 1] = u;
    }
    return (memo[n + '.' + k] = {t: t, suivi: suivi});
  };
  const retiens = (n, k) => { for (let j = n, q = k; j > 0; j--) { const x = rangs[j][q]; q = x.bas; pref[rangs[j - 1][q].cle] = x.cote; } memo = {}; foyer = {n: n, k: k}; };
  const dessine = tout => {
    const y0 = window.pageYOffset - haut - 150, y1 = y0 + window.innerHeight + 300;
    for (let n = 1; n <= N; n++) {
      if (!tout && (Y[n].bas > y1 || Y[n - 1].haut < y0)) continue;
      const o = Y[n].bas - Y[n].r, a = {y: Y[n - 1].haut + Y[n - 1].r * .5 - o}, b = {y: Y[n].bas - Y[n].r * .5 - o}, D2 = ['', '', '', '', '', '', ''];
      rangs[n].forEach((x, k) => {
        const e = k - pos[n], g = x.bas - pos[n - 1], X0 = axe + e * w, large = rangs[n - 1][x.bas].gens.length > 1 ? (x.cote ? d : -d) : 0;
        a.x = n === 1 ? xPied : axe + g * w + large;
        const force = Math.max(0, 1 - Math.abs(e)) * Math.max(0, 1 - Math.abs(g));
        x.gens.forEach((i, s) => {
          b.x = X0 + (x.gens.length > 1 ? (s ? d : -d) : 0);
          if (Math.max(a.x, b.x) < -30 || Math.min(a.x, b.x) > W + 30) return;
          if (!i || x.doutes[s]) { D2[i ? 1 : 2] += courbe(a, b); return; }
          const r = rameau(a, b, 6 + 6 * force, 3.5 + 3 * force, k + s); D2[0] += r.bois; D2[3] += r.clair; r.feuilles.forEach((v, q) => { D2[4 + q] += v; });
        });
      });
      bois[n - 1].t.forEach((q, k) => q.setAttribute('d', D2[k]));
    }
  };
  const dit = () => {   // le repère de chaque génération : où l'on est dans la rangée
    const t = cibles(foyer.n, foyer.k);
    for (let n = 1; n <= N; n++) {
      const k = Math.round(pos[n]), autre = !t.suivi[n] && !maitre, texte = !dernier(n) ? (autre ? 'Autre branche' : 'Un seul couple connu') : (autre ? 'Autre branche, ' : 'Couple ') + (k + 1) + ' sur ' + (dernier(n) + 1);
      if (montre2[n] === texte) continue; montre2[n] = texte; ici2[n].textContent = texte;
      boutons[n][0].setAttribute('aria-disabled', !k); boutons[n][1].setAttribute('aria-disabled', k === dernier(n));
    }
  };
  const applique = sauf => {
    for (let n = 1; n <= N; n++) { const x = pos[n] * w; if (n !== sauf && Math.abs(x - pose[n]) > .1) fils[n].scrollLeft = x; pose[n] = x; }
    if (!image2) image2 = requestAnimationFrame(() => { image2 = 0; dessine(); dit(); });
  };
  const arrive = () => {
    const t = cibles(foyer.n, foyer.k).t; maitre = 0;
    for (let n = 1; n <= N; n++) { pos[n] = t[n]; pose[n] = t[n] * w; if (Math.abs(fils[n].scrollLeft - pose[n]) > .5) fils[n].scrollLeft = pose[n]; cases[n].forEach((q, k) => tous('a,.ouvrir', q).forEach(a => { a.tabIndex = k === t[n] ? 0 : -1; })); }
    dessine(true); dit(); memoireArbre[c] = {n: foyer.n, cle: rangs[foyer.n][foyer.k].cle, pref: pref, href: (memoireArbre[c] || {}).href};
  };
  const annonce = t => { const z = vue.querySelector('.lu'); if (z) z.textContent = t; };
  const libre = n => fils.forEach((f, k) => { if (f) f.classList[k === n ? 'add' : 'remove']('libre'); });
  const arrete = () => { cancelAnimationFrame(anim); anim = 0; clearTimeout(repos); };
  const nomme = (n, k) => { const x = rangs[n][k]; annonce('Génération ' + n + ', couple ' + (k + 1) + ' sur ' + (dernier(n) + 1) + ', parents ' + L.de(P[x.de].nom) + ' : ' + x.gens.map(i => i ? P[i].nom : 'inconnu').join(' et ')); };
  const vers = (n, k, fin) => {
    arrete(); libre(0); maitre = 0; retiens(n, k);
    const t = cibles(n, k).t, de = pos.slice(), debut = Date.now(), loin = Math.max.apply(null, t.map((v, j) => Math.abs(v - de[j]))), duree = sansMouvement() ? 0 : Math.min(700, 300 + loin * 60);
    const pas = () => {
      const u = duree ? Math.min(1, (Date.now() - debut) / duree) : 1, v = 1 - Math.pow(1 - u, 3);
      for (let j = 1; j <= N; j++) pos[j] = de[j] + (t[j] - de[j]) * v;
      if (u < 1) { applique(); anim = requestAnimationFrame(pas); return; }
      anim = 0; arrive(); if (n) nomme(n, k); if (fin) fin();
    };
    pas();
  };
  const pose2 = () => {   // le doigt est levé et la rangée ne bouge plus
    if (doigt || foret !== moi) return; const n = maitre; if (!n) return;
    const k = Math.round(pos[n]); if (Math.abs(pos[n] - k) * w > 1.5) return vers(n, k);
    retiens(n, k); arrive(); nomme(n, k);
  };
  const attends = () => { clearTimeout(repos); repos = setTimeout(pose2, 140); };
  fils.forEach((f, n) => {
    if (!f) return;
    f.addEventListener('scroll', () => {
      const x = f.scrollLeft; if (maitre !== n && Math.abs(x - pose[n]) < 1.6) return;   // mouvement venu d'ici, pas du doigt
      if (anim) arrete(); maitre = n;
      const p = Math.max(0, Math.min(dernier(n), x / w)), k = Math.floor(p), A = cibles(n, k).t, B = cibles(n, Math.min(k + 1, dernier(n))).t;
      for (let j = 1; j <= N; j++) pos[j] = A[j] + (B[j] - A[j]) * (p - k);
      pos[n] = p; applique(n); attends();
    });
    f.addEventListener('touchstart', () => { doigt = true; if (anim) { arrete(); maitre = n; } libre(n); }, {passive: true});
    const leve = e => { doigt = e.touches.length > 0; if (maitre) attends(); };
    f.addEventListener('touchend', leve); f.addEventListener('touchcancel', leve);
  });
  const defile = y => { y = Math.max(0, y); if (!sansMouvement() && 'scrollBehavior' in document.documentElement.style) window.scrollTo({top: y, behavior: 'smooth'}); else window.scrollTo(0, y); };
  const cadre = () => ({haut: $('entete').offsetHeight, bas: window.innerHeight - (window.innerWidth < 1000 ? $('onglets').offsetHeight : 0)});
  const montreRang = n => { const r = gens[n].getBoundingClientRect(), v = cadre(); defile(window.pageYOffset + (n ? Math.min(r.top - v.haut, r.top + r.height / 2 - (v.haut + v.bas) / 2) : r.bottom - v.bas + 6)); };
  const pointe = (n, k, s) => { const l = n ? tous('a', cases[n][k]) : tous('a', gens[0]), a = l[Math.min(s, l.length - 1)] || l[0]; if (a) a.focus({preventScroll: true}); };
  const regarde = () => { const v = cadre(), y = (v.haut + v.bas) / 2; for (let n = N; n > 0; n--) if (gens[n].getBoundingClientRect().bottom > y) return n; return Math.min(1, N); };
  const glisse = (n, sens, s) => { const k = (foyer.n === n ? foyer.k : cibles(foyer.n, foyer.k).t[n]) + sens; if (k < 0 || k > dernier(n)) { annonce('Bout de la rangée.'); return; } vers(n, k, s === undefined ? null : () => pointe(n, k, s)); };
  const remonte = (e, f) => { while (e && e !== zone && e.nodeType === 1) { if (f(e)) return e; e = e.parentNode; } return null; };
  zone.addEventListener('click', e => {
    const b = remonte(e.target, x => x.hasAttribute('data-pas')), a = b ? null : remonte(e.target, x => x.tagName === 'A'), q = a && remonte(a, x => x.classList.contains('case')), g = remonte(e.target, x => x.classList.contains('gen')), n = g ? +g.getAttribute('data-n') : 0;
    if (b) return glisse(n, +b.getAttribute('data-pas'));
    if (q && e.detail) { const r = a.getBoundingClientRect(), o = zone.getBoundingClientRect(); if (r.left < o.left - 6 || r.right > o.right + 6) { e.preventDefault(); vers(n, +q.getAttribute('data-k')); return; } }
    if (a) (memoireArbre[c] = memoireArbre[c] || {}).href = [n, q ? +q.getAttribute('data-k') : 0, a.getAttribute('href')];
  });
  const touche = e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !N) return;
    const sens = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[e.key], actif = document.activeElement, dedans = zone.contains(actif); if (!sens || !dedans && actif !== document.body && actif !== vue) return;
    const g = dedans && remonte(actif, x => x.classList.contains('gen')), q = dedans && remonte(actif, x => x.classList.contains('case')), n = g ? +g.getAttribute('data-n') : regarde();
    if (sens[0]) { if (n) { e.preventDefault(); glisse(n, sens[0], q ? tous('a', q).indexOf(actif) : undefined); } return; }
    if (!q && !(g && !n && sens[1] > 0)) return;   // ailleurs, haut et bas font défiler la page comme d'habitude
    e.preventDefault();
    const k = q ? +q.getAttribute('data-k') : 0, x = rangs[n][k], s = q ? x.gens.map((i, j) => i ? j : -1).filter(j => j >= 0)[Math.max(0, tous('a', q).indexOf(actif))] : 0;
    if (sens[1] > 0) { const h = x.haut[s]; if (h < 0) return annonce(P[x.gens[s]].parents.length ? 'Branche cachée. Touche Tab pour la montrer.' : 'Parents ' + L.de(P[x.gens[s]].nom) + ' à trouver.'); vers(n + 1, h, () => pointe(n + 1, h, 0)); montreRang(n + 1); }
    else { const y = n > 1 && rangs[n - 1][x.bas], liens = y ? y.gens.map((i, j) => i ? j : -1).filter(j => j >= 0).indexOf(x.cote) : 0; if (y) vers(n - 1, x.bas, () => pointe(n - 1, x.bas, liens)); else pointe(0, 0, 0); montreRang(n - 1); }
  };
  let vue2 = null, hauteur = 0;
  const note = () => { if (zone.clientWidth !== W || window.innerHeight !== hauteur) return; const n = regarde(), r = gens[n].getBoundingClientRect(), v = cadre(); vue2 = n && {n: n, part: ((v.haut + v.bas) / 2 - r.top) / r.height}; };
  const retour = $('redescendre'), voitPied = () => { note(); const r = gens[0].getBoundingClientRect(); retour.hidden = !N || r.top < cadre().bas - 40; };
  retour.onclick = () => { arrete(); suitFil(); arrive(); montreRang(0); pointe(0, 0, 0); };
  if ($('monter')) $('monter').onclick = () => { defile(0); pointe(N, cibles(foyer.n, foyer.k).t[N], 0); };
  Array.prototype.forEach.call(vue.querySelectorAll('[data-lignee]'), b => { b.onclick = () => { const x = lignees[+b.getAttribute('data-lignee')]; vers(x.n, x.k); montreRang(1); }; });
  const mesure = force => {
    const l = zone.clientWidth; if (!l) return; if (!force && l === W) { hauteur = window.innerHeight; return; }
    const n = W && vue2 ? vue2.n : 0, part = n && vue2.part, v = cadre();
    arrete(); W = l; const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), pw = Math.floor(Math.min(9.2 * rem, (W - 16) / 2)); w = 2 * pw + 14;
    zone.style.setProperty('--pers', pw + 'px'); const marge = Math.max(0, (W - w) * (W > 800 ? .2 : .5)); axe = marge + w / 2;   // grand écran : la branche suivie un peu à gauche, les voisines à droite
    zone.style.setProperty('--marge', marge + 'px'); zone.style.setProperty('--reste', Math.max(0, W - w - marge) + 'px'); zone.style.setProperty('--decale', W - 2 * axe + 'px');
    montre2 = rangs.map(() => ''); ici2.forEach((q, k) => { if (!q) return; q.style.minHeight = ''; q.textContent = dernier(k) ? 'Autre branche, ' + (dernier(k) + 1) + ' sur ' + (dernier(k) + 1) : 'Un seul couple connu'; });
    ici2.map(q => q && q.offsetHeight).forEach((h, k) => { if (h) ici2[k].style.minHeight = h + 'px'; });
    const o = zone.getBoundingClientRect(); haut = o.top + window.pageYOffset; d = pw / 2;
    gens.forEach((g, k) => { const r = g.querySelector('.med').getBoundingClientRect(); Y[k] = {haut: r.top - o.top, bas: r.bottom - o.top, r: r.height / 2}; if (!k) xPied = r.left - o.left + r.width / 2; });
    for (let k = 1; k <= N; k++) { const y = Y[k].bas - Y[k].r, h = Y[k - 1].haut + Y[k - 1].r - y, s = bois[k - 1].s; s.style.top = y + 'px'; s.style.height = h + 'px'; s.setAttribute('viewBox', '0 0 ' + W + ' ' + h); }
    const s = bois[N], y = Y[0].bas - Y[0].r, h = o.height - y; s.s.style.top = y + 'px'; s.s.style.height = h + 'px'; s.s.setAttribute('viewBox', '0 0 ' + W + ' ' + h); s.t[0].setAttribute('d', tronc(xPied, 0, h - 4, 15 * Math.min(1.5, W / 380)));
    for (let k = 1; k <= N; k++) pose[k] = -9;
    arrive(); if (n && part >= 0 && gens[n]) { const r = gens[n].getBoundingClientRect(); window.scrollTo(0, window.pageYOffset + r.top + part * r.height - (v.haut + v.bas) / 2); }
    hauteur = window.innerHeight; voitPied();
  };
  const m = revient && memoireArbre[c], moi = {zone: zone, monte: (n, q, i) => { if (!n) return; const k = q ? +q.getAttribute('data-k') : 0, x = rangs[n][k]; retiens(n, k); memoireArbre[c] = {n: n, cle: x.cle, pref: pref}; pref[x.cle] = x.gens.indexOf(i); }, mesure: mesure, touche: touche, voitPied: voitPied, reprend: () => { const h = (memoireArbre[c] || {}).href; if (h && cases[h[0]] && (!h[0] || cases[h[0]][h[1]])) { const l = tous('a', h[0] ? cases[h[0]][h[1]] : gens[0]).filter(a => a.getAttribute('href') === h[2])[0]; if (l) l.focus({preventScroll: true}); } }};
  let fil = null;
  if (N) {
    const q = L.trajet(c, vu()), monte = q && /^U*D*$/.test(q.pas) ? q.ids.slice(1, q.pas.split('U').length) : [];
    for (let n = 1, k = 0, h; ; n++, k = h) {
      const x = rangs[n][k], v = x.gens.indexOf(monte[n - 1]), s = v >= 0 ? v : x.gens[0] && P[x.gens[0]].sexe !== 'F' ? 0 : x.gens.length - 1;
      h = x.haut[s]; if (!(h >= 0)) { fil = [n, k]; break; }
    }
  }
  const suitFil = () => { if (fil) { retiens(fil[0], fil[1]); foyer = {n: 0, k: 0}; } };
  suitFil();
  if (m && m.pref) { pref = m.pref; (rangs[m.n] || []).forEach((x, k) => { if (x.cle === m.cle) foyer = {n: m.n, k: k}; }); }
  mesure(true); return moi;
}
document.addEventListener('keydown', e => { if (foret && $('visionneuse').hidden) foret.touche(e); });
function avis() {
  const a = X.appli(), A = window.AppliAndroid, utile = !!(a && A && A.numero && A.numero() < a.n), z = $('avis');
  if (utile && z.hidden) z.innerHTML = '<p id="etatmaj" role="status"><b>Une nouvelle version est prête.</b> Vos notes restent.</p><button type="button" id="majappli">Installer la mise à jour</button>';
  z.hidden = !utile; place_();
}
function place_() { document.documentElement.style.setProperty('--haut', $('entete').offsetHeight + 'px'); $('onglets').style.top = window.innerWidth >= 1000 ? $('entete').offsetHeight + 'px' : ''; }
window.addEventListener('resize', place_);
function installeAppli() {
  const A = window.AppliAndroid, b = $('majappli'), dit = t => { if ($('etatmaj')) $('etatmaj').textContent = t; };
  if (!A.peutInstaller()) { dit('Sur l\'écran qui s\'ouvre, activer « Autoriser cette source ». Revenir ici, puis toucher encore le bouton.'); return A.autoriser(); }
  b.disabled = true; dit('Téléchargement…');
  window.MAJ_ECHEC = () => { if ($('majappli')) $('majappli').disabled = false; dit('La mise à jour n\'a pas pu se faire. Vérifier internet, puis réessayer.'); };
  X.telecharge(X.appli().f).then(brut => {
    const o = new Uint8Array(brut); let s = '';
    for (let i = 0; i < o.length; i += 8190) s += btoa(String.fromCharCode.apply(null, o.subarray(i, i + 8190)));
    dit('Si le téléphone le demande, toucher Installer ou Mettre à jour. L\'application se ferme un instant : la rouvrir avec son icône.');
    A.installer(s); setTimeout(() => { if ($('majappli')) $('majappli').disabled = false; }, 15000);
  }).catch(window.MAJ_ECHEC);
}
function aujourdhui() {
  const d = new Date(), deux = n => (n < 10 ? '0' : '') + n, siens = Object.keys(P).filter(i => deMaFamille(i) && visible(i)).sort(parRang);
  const ne = siens.filter(i => P[i].naissance && P[i].naissance.indexOf(deux(d.getDate()) + '/' + deux(d.getMonth() + 1) + '/') === 0).sort((a, b) => (P[a].statut === 'decede') - (P[b].statut === 'decede'))[0];
  const moments = ids => { const l = []; ids.filter(i => P[i].statut === 'decede').forEach(i => (P[i].marquants || []).forEach(x => { if (x.join().indexOf('[[') < 0) l.push([i, x]); })); return l; };   // jamais un passage difficile à l'accueil
  let l = moments(siens); if (!l.length) l = moments(Object.keys(branches().vus));
  if (!ne && !l.length) return '';
  const x = l[Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000) % l.length], i = ne || x[0], ans = d.getFullYear() - an(P[i].naissance);
  return '<section class="jour"><h2>À découvrir aujourd\'hui</h2><a href="#p-' + i + '">' + medaillon(i) + '<span class="dit">'
    + (ne && P[i].statut !== 'decede' ? '<strong>C\'est l\'anniversaire ' + esc(L.de(P[i].nom)) + ' : ' + nb(ans, 'an', 'ans') + '</strong><i>' + esc(lien(i)) + '</i>' : ne ? '<strong>Il y a ' + ans + ' ans naissait ' + esc(P[i].nom) + '</strong><i>' + esc(lien(i)) + '</i>'
      : '<strong>' + esc(x[1][1]) + '</strong><i>' + esc(P[i].nom) + ', ' + esc(L.min(lien(i))) + '</i><span>' + esc(x[1][2]) + '</span>') + '</span></a></section>';
}
function inedits() {
  let vus = null; try { vus = JSON.parse(X.lit('vus')); } catch (e) { /* rien */ }
  if (!vus) { X.garde('vus', JSON.stringify(Object.keys(P))); return []; }
  return Object.keys(P).filter(i => vus.indexOf(i) < 0 && visible(i)).sort(parRang);
}
function nouveaux() {
  const l = inedits(), miens = l.filter(deMaFamille), autres = l.length - miens.length;
  if (!l.length) return '';
  return '<section class="neuf"><h2>' + (miens.length ? nb(miens.length, 'nouvelle personne', 'nouvelles personnes') + ' ' + L.min(maFamille()) : nb(autres, 'nouvelle personne', 'nouvelles personnes') + ' dans les autres familles') + '</h2>' + cartes(miens.slice(0, 3))
    + (l.length > Math.min(3, miens.length) ? '<a class="bouton clair" href="#nouveautes">Voir les ' + l.length + ' nouvelles personnes</a>' : '') + '<button type="button" class="bouton clair" id="vuneuf">C\'est vu</button></section>';
}
function nouveautes() {
  const l = inedits(), a = l.filter(deMaFamille), b = l.filter(i => !deMaFamille(i));
  vue.innerHTML = '<div class="page"><h1>Les nouvelles personnes</h1>' + (l.length ? '' : '<p>Rien de nouveau depuis votre dernière visite.</p>') + (a.length ? '<h2>' + maFamille() + '</h2>' + cartes(a, {vers: 'p'}) : '') + (b.length ? '<h2>Dans les autres familles</h2>' + cartes(b, {vers: 'p'}) : '') + '</div>';
  hydrate();
}
function vieEnDates(i) {
  const p = P[i], ne = an(p.naissance), l = [], lieu = t => { const x = (t || '').split(', ')[1]; return x ? (' à ' + x).replace(' à Le ', ' au ') : ''; };
  const mets = (a, t, o) => { if (a) l.push([a, t, o]); };
  mets(ne, 'Naissance' + esc(lieu(p.naissance)) + (/vers/.test(p.naissance) ? ' (date approximative)' : ''), 0);
  p.enfants.forEach(e => { if (P[e].naissance) mets(an(P[e].naissance), 'Naissance ' + esc(L.de(P[e].nom)), 5); });
  p.conjoints.forEach(c => { if (P[c].deces && (!an(p.deces) || an(P[c].deces) <= an(p.deces))) mets(an(P[c].deces), 'Mort ' + esc(L.de(P[c].nom)), 6); });
  const noces = p.conjoints.map(c => (p.unions || {})[c]).filter(a => a > 0);
  p.conjoints.forEach(c => { const a = (p.unions || {})[c]; if (a > 0) mets(a, 'Mariage avec ' + esc(P[c].nom), 3); });
  M.forEach(m => { if (m.type === 'acte' && /^Mariage/.test(m.titre) && noces.indexOf(+m.date) < 0 && m.personnes.slice(0, 2).indexOf(i) >= 0) mets(+m.date, esc(m.titre), 3); });
  mets(an(p.deces), 'Mort' + esc(lieu(p.deces)), 9);
  l.sort((a, b) => a[0] - b[0] || a[2] - b[2]);
  const vers = /vers/.test(p.naissance) ? 'environ ' : '';
  const sans = p.enfants.filter(e => !P[e].naissance && !P[e].inconnu);
  const reste = sans.length ? '<li><b>?</b><span>Naissance ' + sans.map(e => esc(L.de(P[e].nom))).join(', ') + ' <small>(date à retrouver)</small></span></li>' : '';
  return l.length + (reste ? 1 : 0) < 2 ? '' : '<h2>Sa vie en dates</h2><ul class="dates">' + l.map(x => '<li><b>' + x[0] + '</b><span>' + x[1] + (ne && x[0] > ne && x[2] ? ' <small>à ' + vers + (x[0] - ne) + ' ans</small>' : '') + '</span></li>').join('') + reste + '</ul>';
}
const marquants = p => p.marquants ? '<h2>Moments marquants</h2><ul class="marquants">' + p.marquants.map(x => '<li>' + (/médaille|croix/i.test(x[0] + x[1]) ? dessin('medaille', 'medaille') : '') + '<b>' + esc(x[0]) + '</b><strong>' + esc(x[1]) + '</strong><span>' + voiles(x[2]) + '</span></li>').join('') + '</ul>' : '';
const paragraphes = t => t.split('\n\n').map(x => '<p>' + voiles(x) + '</p>').join('');
const datesDe = p => { const e = p.sexe === 'F' ? 'e' : ''; return maj([p.naissance && 'né' + e + ' ' + jour(p.naissance), p.deces && 'mort' + e + ' ' + jour(p.deces)].filter(Boolean).join(', ')); };
const sectionsDe = p => (p.fiche || []).map(s => s[2] ? '<details><summary>' + esc(s[0]) + '</summary>' + s[1] + '</details>' : '<h3>' + esc(s[0]) + '</h3>' + s[1]).join('');
const documentsDe = i => M.filter(m => m.personnes.indexOf(i) >= 0).sort((a, b) => (an(a.date) || 9999) - (an(b.date) || 9999));
const lexique = (m, b) => m.lexique ? '<' + b + '>Lexique des mots anciens</' + b + '><ul class="lexique">' + m.lexique.map(x => '<li><b>' + esc(x[0]) + '</b> : ' + esc(x[1]) + '</li>').join('') + '</ul>' : '';
function liensBas(l) {
  const vus = {}, u = l.filter(x => x[1] && !vus[x[1]] && (vus[x[1]] = 1));
  return u.length ? '<details class="liens"><summary>Liens vers internet (' + u.length + ')</summary><p>Pour vérifier les sources. Ces adresses s\'ouvrent hors de l\'application.</p><ul>' + u.map(x => '<li><a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a></li>').join('') + '</ul></details>' : '';
}
const liensDocs = l => l.filter(m => m.url).map(m => [m.titre + (m.source ? ' : ' + m.source : ''), m.url]);
function vues(m) {
  return m.pages.map((p, k) => {
    const f = p[0], bande = f.w && f.w > f.h * 1.6, nom = m.titre + (m.pages.length > 1 ? ', page ' + (k + 1) : '');
    return bande ? '<div class="bande" tabindex="0" role="group" aria-label="' + esc(nom) + ', image à faire glisser"><a href="#z-' + m.id + '">' + image(f, nom, Math.max(620, Math.min(1000, f.w))) + '</a></div><p class="glisse">Faire glisser l\'image pour lire la suite.</p>'
      : '<a class="vue" href="#z-' + m.id + '">' + image(f, nom) + '</a>';
  }).join('');
}
const planche = m => '<figure class="acte"><figcaption><b>' + esc(m.titre) + '</b><span>' + esc(m.note) + '</span></figcaption>' + (m.pages.length ? vues(m) : '<p class="texteseul">L\'image de ce document n\'est pas dans l\'application. Son texte est là.</p>')
  + '<div class="outils">' + (m.pages.length ? '<a class="petit" href="#z-' + m.id + '">Agrandir</a>' : '') + '<a class="petit" href="#m-' + m.id + '">' + (m.moderne ? 'Lire le texte' : 'Ouvrir la page') + '</a></div></figure>';
function encadres(i) {
  const l = []; Object.keys(P[i].probables || {}).forEach(q => l.push([i, q])); P[i].enfants.forEach(e => { if ((P[e].probables || {})[i]) l.push([e, i]); });
  const boite = (n, corps) => '<section class="probable"><h2><span class="point" aria-hidden="true">?</span>' + sansPreuve(n) + '</h2>' + corps + '</section>';
  if (l.length) return l.map(x => {
    const f = P[x[0]].probables[x[1]], docs = f.documents.map(media).filter(Boolean), e = P[x[0]], q = P[x[1]];
    return boite(f.niveau, '<p><b>' + esc(q.nom) + '</b> est ' + (f.niveau === 'probable' ? 'probablement' : 'très probablement') + ' ' + (q.sexe === 'F' ? 'la mère ' : q.sexe === 'M' ? 'le père ' : 'un parent ') + esc(L.de(e.nom)) + ', mais aucun document retrouvé ne le prouve de façon certaine.</p>' + (f.pourquoi ? '<h3>Pourquoi on le pense</h3><p>' + voiles(f.pourquoi) + '</p>' : '') + (docs.length ? '<h3>' + (docs.length > 1 ? 'Les documents' : 'Le document') + '</h3>' + docs.map(planche).join('') : ''));
  }).join('');
  const n = doute(i); if (!n) return '';
  const c = L.trajet(vu(), i).ids; let k = 1; while (k < c.length && !((P[c[k - 1]].probables || {})[c[k]] || (P[c[k]].probables || {})[c[k - 1]])) k++;
  return boite(n, '<p>Le lien avec cette branche passe par un parent probable : ' + esc(P[c[k]].nom) + ', parent ' + esc(L.de(P[c[k - 1]].nom)) + '. Aucune preuve absolue n\'a été retrouvée.</p><a class="petit" href="#p-' + c[k - 1] + '">Voir pourquoi</a>');
}
function parente(i) {
  const c = i === vu() ? null : L.trajet(vu(), i); if (!c || c.ids.length < 3) return '';
  const moi = !oeil, haut = c.pas.split('U').length - 1, sang = /^U+D+$/.test(c.pas);
  const role = x => {
    if (x === vu()) return moi ? 'Vous' : 'Point de départ';
    const t = lien(x), g = /, (\d+) générations au-(dessus|dessous)/.exec(t);
    return g ? g[1] + ' générations au-' + g[2] + (moi ? ' de vous' : '') : moi ? 'Votre ' + L.min(t) : t;
  };
  const pas = (x, k) => '<li' + (k && L.doute(c.ids[k - 1], x) ? ' class="douteux"' : '') + '><a class="' + (x === i || x === vu() ? 'bout' : '') + '" href="#p-' + x + '">' + medaillon(x) + '<span class="dit"><i>' + esc(role(x)) + '</i><b>' + esc(P[x].nom) + '</b>' + (P[x].ne ? '<small>' + esc(P[x].ne) + '</small>' : '') + (P[x].vie ? '<small>' + esc(P[x].vie) + '</small>' : '') + '</span></a></li>';
  let h = '<h2>' + (moi ? 'Votre lien avec ' + esc(P[i].nom) : 'Le lien entre ' + esc(P[vu()].nom) + ' et ' + esc(P[i].nom)) + '</h2><p class="phrase"><b>' + esc(P[i].nom) + '</b> : ' + esc(L.min(lien(i))) + (moi ? '' : ' ' + esc(L.de(P[vu()].nom))) + '.</p>';
  if (sang) {   // frères, oncles, cousins : l'ancêtre commun en haut, une colonne pour chaque côté
    const a = c.ids.slice(0, haut).reverse(), b = c.ids.slice(haut + 1), s = c.ids[haut], g = P[a[0]].parents.filter(q => P[b[0]].parents.indexOf(q) >= 0).sort((x, y) => (P[x].sexe === 'F') - (P[y].sexe === 'F'));
    h += '<div class="communs"><p>' + (g.length > 1 ? 'Ancêtres communs' : 'Ancêtre commun') + '</p><ol class="chemin">' + (g.length ? g : [s]).map(x => pas(x)).join('') + '</ol></div><div class="fourche" aria-hidden="true"><span></span><span></span></div><div class="cotes2"><div><p>' + (moi ? 'De votre côté' : 'Côté ' + esc(P[vu()].nom.split(' ')[0])) + '</p><ol class="chemin">' + a.map(x => pas(x)).join('') + '</ol></div><div><p>Côté ' + esc(P[i].nom.split(/[ ,]/)[0]) + '</p><ol class="chemin">' + b.map(x => pas(x)).join('') + '</ol></div></div>';
  } else h += '<ol class="chemin file">' + c.ids.map(pas).join('') + '</ol>';
  return '<section class="parente">' + h + '</section>';
}
function fiche(i) {
  const p = P[i], docs = documentsDe(i).filter(m => m.portraitDe !== i), recits = Object.keys(R).filter(r => R[r].personnes.indexOf(i) >= 0), cahiers = C.filter(c => c.personnes.indexOf(i) >= 0);
  const dates = datesDe(p), sections = sectionsDe(p), n = docs.length > 7 ? 5 : docs.length, portrait = photoDe(i);
  vue.innerHTML = '<div class="page"><section class="entete ' + teinte(i) + '">' + dessin('rameau', 'rameau') + (portrait ? '<a href="#z-' + portrait.id + '" aria-label="Voir son portrait en grand">' + medaillon(i, 't0') + '</a>' : medaillon(i, 't0')) + '<h1>' + esc(p.nom) + '</h1>' + (p.ne ? '<p class="ne">' + esc(p.ne) + '</p>' : '') + '<p class="lien">' + esc(lien(i)) + '</p>' + (dates ? '<p>' + esc(dates) + '</p>' : '') + marque(doute(i))
    + '<div class="deux"><a class="bouton" href="#a-' + i + '">Voir sa famille</a><a class="bouton clair" href="#v-' + i + '">Voir son arbre dessiné</a></div></section>'
    + (visible(i) ? '' : '<p class="note">Cette personne est dans une branche cachée.</p>') + encadres(i)
    + (p.resume ? '<h2>Sa vie en bref</h2><p class="resume">' + voiles(p.resume) + '</p>' : '') + marquants(p)
    + (p.perso && profil === 'baptiste-bouton' && !oeil ? '<h2>Mon portrait personnel</h2><p>' + esc(p.perso) + '</p><p class="note">Visible dans mon profil seulement.</p>' : '')
    + '<button type="button" class="bouton clair" data-imprime="p-' + i + '">Imprimer ' + (i === profil ? 'ma' : 'sa') + ' fiche' + (docs.length ? ' et ses documents' : '') + '</button>'
    + (cahiers.length ? '<h2>' + (cahiers.length > 1 ? 'Les cahiers de son régiment' : 'Le cahier de son régiment') + '</h2>' + cahiers.map(entreeCahier).join('') : '')
    + (recits.length ? '<h2>' + (recits.length > 1 ? 'Récits à lire' : 'Un récit à lire') + '</h2>' + recits.map(r => feuillet('r-' + r)).join('') : '')
    + (docs.length ? '<h2>' + (docs.length > 1 ? 'Les ' + docs.length + ' documents où ' + (p.sexe === 'F' ? 'elle' : 'il') + ' paraît' : 'Le document où ' + (p.sexe === 'F' ? 'elle' : 'il') + ' paraît') + '</h2>' + docs.slice(0, n).map(planche).join('') + (docs.length > n ? '<div id="reste"><button type="button" class="bouton clair" id="plusdocs">Montrer les ' + (docs.length - n) + ' autres documents</button></div>' : '') : '')
    + vieEnDates(i) + parente(i)
    + (sections ? '<h2>Ce que l\'on sait</h2><div class="texte">' + sections + '</div>' : '')
    + '<h2>Mes notes</h2><label for="note">Écrites ici, elles restent sur ce téléphone. Personne d\'autre ne les voit.</label><textarea id="note" rows="4" placeholder="Écrire une note ici…"></textarea><p id="etat" role="status"></p>'
    + (i === vu() ? '' : '<button type="button" id="regard" class="bouton clair">Voir l\'arbre comme ' + esc(P[i].nom) + '</button>') + feuilleter('p-' + i)
    + liensBas((p.liens || []).concat(liensDocs(docs), cahiers.reduce((l, c) => l.concat(c.liens || []), []))) + '</div>';
  const cle = 'note:' + profil + ':' + i, z = $('note'); z.value = X.lit(cle) || ''; let t;
  z.oninput = () => { X.garde(cle, z.value.trim() ? z.value : null); clearTimeout(t); t = setTimeout(() => { if ($('etat')) $('etat').textContent = (X.lit(cle) || '') === (z.value.trim() ? z.value : '') ? 'Note gardée.' : 'La note n\'a pas pu être gardée.'; }, 500); };
  if ($('regard')) $('regard').onclick = () => { oeil = i === profil ? null : i; va('famille'); };
  if ($('plusdocs')) $('plusdocs').onclick = () => { $('reste').innerHTML = docs.slice(n).map(planche).join(''); hydrate(); };
  hydrate();
}
const TITRES = ['Parents', 'Grands-parents', 'Arrière-grands-parents', 'Arrière-arrière-grands-parents'];
function ancetres() {
  const g = L.generations(vu()).map(l => l.filter(a => visible(a.id))).filter(l => l.length), total = g.reduce((s, l) => s + l.length, 0);
  const bouton = (v, t) => '<button type="button" data-cote="' + v + '" aria-pressed="' + (cote === v) + '">' + t + '</button>';
  vue.innerHTML = '<div class="page"><h1>' + (total ? 'Les ancêtres ' + esc(L.de(P[vu()].nom)) : 'Aucun ancêtre connu') + '</h1>' + (total ? '<p>' + nb(total, 'ancêtre retrouvé', 'ancêtres retrouvés') + ', sur ' + nb(g.length, 'génération', 'générations') + '.</p>' : '') + noteBranches()
    + (g.length > 1 ? '<div class="choix">' + bouton('', 'Tous') + bouton('P', 'Côté père') + bouton('M', 'Côté mère') + '</div>' : '')
    + g.map((l, n) => {
      const x = l.filter(a => !cote || a.cote === cote);
      return x.length ? '<h2>' + (TITRES[n] || (n + 1) + ' générations au-dessus') + '</h2><div class="cartes">' + x.map(a => carte(a.id, {texte: maj(P[a.id].sexe === 'F' ? 'mère ' : P[a.id].sexe === 'M' ? 'père ' : 'parent ') + L.de(P[a.enfant].nom)})).join('') + '</div>' : '';
    }).join('') + '</div>';
  hydrate();
  Array.prototype.forEach.call(vue.querySelectorAll('[data-cote]'), b => { b.onclick = () => { cote = b.getAttribute('data-cote'); const y = window.pageYOffset; ancetres(); window.scrollTo(0, y); }; });
}
let cherche = '';
const index = i => simple([P[i].nom, P[i].ne, precision(i), P[i].naissance, P[i].deces].join(' '));
const tri = (a, b) => simple(P[a].nom) < simple(P[b].nom) ? -1 : 1;
const trouve = (t, ids) => { const m = simple(t).split(/\s+/).filter(Boolean); return ids.filter(i => { const x = index(i); return m.every(k => x.indexOf(k) >= 0); }).sort(tri); };
function chercher() {
  vue.innerHTML = '<div class="page"><h1>Chercher quelqu\'un</h1><label for="saisie">Un nom, un lieu ou une année</label><input id="saisie" type="search" placeholder="Écrire ici…" autocomplete="off"><p id="combien" role="status"></p><div id="resultats"></div></div>';
  const s = $('saisie'); s.value = cherche; let limite = 40;
  let partout = false;
  const montre = () => {
    cherche = s.value; const t = trouve(cherche, Object.keys(P)), l = partout ? t : t.filter(visible), autres = cherche.trim() ? t.length - l.length : 0, a = l.filter(deMaFamille).sort(cherche.trim() ? tri : parRang), b = l.filter(i => !deMaFamille(i)), reste = l.length - limite;
    $('combien').textContent = l.length ? nb(l.length, 'personne', 'personnes') : autres ? 'Personne dans les branches montrées.' : 'Personne ne correspond. Essayer un seul mot.';
    const x = a.slice(0, limite), y = b.slice(0, Math.max(0, limite - a.length));
    $('resultats').innerHTML = (x.length ? '<h2>' + maFamille() + '</h2>' + cartes(x, {vers: 'p'}) : '') + (y.length ? '<h2>Dans les autres familles</h2>' + cartes(y, {vers: 'p'}) : '') + (reste > 0 ? '<button type="button" class="bouton clair" id="tout">Montrer les ' + reste + ' autres personnes</button>' : '')
      + (autres ? '<button type="button" class="bouton clair" id="partout">Chercher aussi dans les branches cachées (' + autres + ')</button>' : cherche.trim() ? '' : noteBranches());
    if ($('partout')) $('partout').onclick = () => { partout = true; montre(); };
    if ($('tout')) $('tout').onclick = () => { limite = 9999; montre(); };
    hydrate();
  };
  s.oninput = () => { limite = 40; partout = false; montre(); }; montre();
}
const image = (f, alt, largeur) => '<img data-image="' + esc(JSON.stringify(f)) + '" alt="' + esc(alt || '') + '"' + (f.w ? ' width="' + f.w + '" height="' + f.h + '"' : '') + (largeur ? ' style="width:' + largeur + 'px"' : '') + '>';
const montreImage = e => {
  const f = JSON.parse(e.getAttribute('data-image')); e.removeAttribute('data-image');
  X.image(f).then(u => { e.src = u; }, () => { e.className = 'manquee'; e.alt = 'Image à charger : il faut internet.'; });
};
const guette = window.IntersectionObserver ? new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting && x.target.getAttribute('data-image')) { guette.unobserve(x.target); montreImage(x.target); } }), {rootMargin: '500px'}) : null;
function hydrate() { Array.prototype.forEach.call(document.querySelectorAll('[data-image]'), e => { if (guette) guette.observe(e); else montreImage(e); }); }
const media = i => M.filter(m => m.id === i)[0];
const cahierDe = i => C.filter(c => c.id === i)[0];
const piece = h => h.charAt(0) === 'r' ? R[h.slice(2)] : h.charAt(0) === 'c' ? cahierDe(h.slice(2)) : media(h.slice(2));   // un document non partagé manque dans la version de la famille
const nomDe = x => P[x[0]] ? P[x[0]].nom : x[0];
const patronyme = x => { const m = nomDe(x).replace(/,.*/, '').split(' '); return P[x[0]] ? m[m.length - 1] : (piece(x[1][0]) && P[piece(x[1][0]).personnes[0]] ? patronyme([piece(x[1][0]).personnes[0]]) : m[m.length - 1]); };
const rangPiece = x => x.personnes.reduce((r, q) => P[q] ? Math.min(r, rang(q)) : r, 900);
const montre3 = x => { const q = x.personnes.filter(i => P[i]); return !q.length || q.some(visible); };
function feuillesDe(d) {
  const l = []; d.parties.forEach(p => p[1].forEach(h => { const x = piece(h); if (x && montre3(x)) l.push({h: h, x: x, partie: p, rang: rangPiece(x), famille: patronyme(p)}); }));
  const pres = {}; l.forEach(f => { const c = (f.rang < 100) + f.famille; pres[c] = Math.min(c in pres ? pres[c] : 900, f.rang); });
  return l.sort((a, b) => (a.rang >= 100) - (b.rang >= 100) || pres[(a.rang < 100) + a.famille] - pres[(b.rang < 100) + b.famille] || (a.famille < b.famille ? -1 : a.famille > b.famille ? 1 : 0) || (an(b.x.date) - an(a.x.date)));
}
const dossierDe = h => D.filter(d => d.parties.some(p => p[1].indexOf(h) >= 0))[0];
const vies = () => Object.keys(P).filter(i => P[i].statut === 'decede' && P[i].resume && visible(i)).sort((a, b) => deMaFamille(b) - deMaFamille(a) || (deMaFamille(a) ? parRang(a, b) : (an(P[a].naissance) || an(P[a].deces) || 9999) - (an(P[b].naissance) || an(P[b].deces) || 9999)));
let serie = null;   // les vies que l'on feuillette, dans l'ordre
function feuillet(h, partie) {
  const x = piece(h), genre = h.charAt(0), m = genre === 'm', qui = partie ? partie : null;
  const sous = genre === 'r' ? 'Récit à lire' : genre === 'c' ? nb(x.pages.length, 'page', 'pages') : [x.date, x.type === 'militaire' ? 'fiche militaire' : ''].filter(Boolean).join(', ');
  return '<a class="feuillet" href="#' + h + '">' + (m && x.pages.length ? image(x.pages[0][1]) : genre === 'c' ? image(x.pages[0][0]) : '<span class="icone">' + dessin(genre === 'r' ? 'livre' : 'papier') + '</span>') + '<span class="dit"><b>' + esc(x.titre) + '</b>' + (sous ? '<small>' + esc(maj(sous)) + '</small>' : '') + (qui ? '<i>' + esc([P[qui[0]] ? qui[0] === vu() ? '' : lien(qui[0]) : '', qui[2]].filter(Boolean).join('. ')) + '</i>' : '') + '</span></a>';
}
function documents() {
  const tuile = (h, d, t, n) => '<a class="tuile" href="#' + h + '"><span class="couverture ' + (typeof d === 'string' ? 'nue' : '') + '">' + (typeof d === 'string' ? dessin(d) : image(d)) + '</span><b>' + esc(t) + '</b><small>' + n + '</small></a>';
  const total = D.reduce((s, d) => s + feuillesDe(d).length, 0);
  vue.innerHTML = '<div class="page"><h1>L\'album de famille</h1><p>' + nb(total, 'document rangé', 'documents rangés') + ' par type. Ceux de ' + (oeil ? 'la famille ' + esc(L.de(P[oeil].nom)) : 'votre famille') + ' viennent en premier.</p><div class="tuiles">'
    + D.map(d => { const l = feuillesDe(d); if (!l.length) return ''; const v = l.filter(f => f.h.charAt(0) === 'm' && f.x.pages.length)[0], c = l.filter(f => f.h.charAt(0) === 'c')[0]; return tuile('d-' + d.id, v ? v.x.pages[0][1] : c ? c.x.pages[0][0] : d.dessin, d.titre, nb(l.length, 'document', 'documents')); }).join('') + tuile('d-vies', 'livre', 'Vies en bref', vies().length + ' personnes') + '</div>' + noteBranches() + '</div>';
  hydrate();
}
function dossier(i) {
  const d = D.filter(x => x.id === i.split('.')[0])[0];
  if (!d) {
    serie = vies(); const a = serie.filter(deMaFamille), b = serie.filter(q => !deMaFamille(q));
    vue.innerHTML = '<div class="page"><h1>Vies en bref</h1>' + (a.length ? '<h2>' + maFamille() + '</h2>' + cartes(a, {vers: 'p'}) : '') + (b.length ? '<details class="groupe"' + (a.length ? '' : ' open') + '><summary>Dans les autres familles (' + b.length + ')</summary>' + cartes(b, {vers: 'p'}) + '</details>' : '') + '</div>';
    return hydrate();
  }
  const tout = feuillesDe(d);
  vue.innerHTML = '<div class="page"><h1>' + esc(d.titre) + '</h1><p>' + esc(d.note) + '</p>' + (tout.length > 12 ? '<label for="filtre">Chercher ici un nom, un lieu ou une année</label><input id="filtre" type="search" placeholder="Écrire ici…" autocomplete="off"><p id="combien" role="status"></p>' : '') + '<div id="pieces"></div></div>';
  const montre = () => {
    const m = $('filtre') ? simple($('filtre').value).split(/\s+/).filter(Boolean) : [], l = tout.filter(f => { const x = simple([f.x.titre, f.x.date, f.x.note, f.famille].concat(f.x.personnes.map(q => P[q] ? P[q].nom + ' ' + (P[q].ne || '') : '')).join(' ')); return m.every(k => x.indexOf(k) >= 0); });
    if ($('combien')) $('combien').textContent = l.length ? nb(l.length, 'document', 'documents') : 'Aucun document ne correspond.';
    const bloc = (mien, titre) => {
      const g = [], n = l.filter(f => f.rang < 100 === mien); n.forEach(f => { if (!g.length || g[g.length - 1][0] !== f.famille) g.push([f.famille, []]); g[g.length - 1][1].push(f); });
      if (!n.length) return '';
      const plie = n.length > 24 && !m.length, liste = x => '<div class="feuillets">' + x.map(f => feuillet(f.h, f.partie)).join('') + '</div>';
      return '<section>' + (l.length > n.length || mien ? '<h2>' + titre + '</h2>' : '') + (g.length < 2 ? liste(n) : g.map((x, k) => plie ? '<details class="groupe"' + (k ? '' : ' open') + '><summary>' + esc(x[0]) + ' (' + x[1].length + ')</summary>' + liste(x[1]) + '</details>' : '<h3>' + esc(x[0]) + '</h3>' + liste(x[1])).join('')) + '</section>';
    };
    $('pieces').innerHTML = bloc(true, maFamille()) + bloc(false, 'Dans les autres familles'); hydrate();
  };
  if ($('filtre')) $('filtre').oninput = montre; montre();
}
function feuilleter(h) {
  const qui = h.charAt(0) === 'p', d = qui ? null : dossierDe(h), l = qui ? (serie || []).map(i => 'p-' + i) : d ? feuillesDe(d).map(f => f.h) : [], n = l.indexOf(h);
  if (n < 0 || l.length < 2) return '';
  const nom = x => qui ? P[x.slice(2)].nom : piece(x).titre;
  const va = (x, t, c) => x ? '<a class="' + c + '" data-tourne="' + c + '" href="#' + x + '"><small>' + t + '</small><b>' + esc(nom(x)) + '</b></a>' : '';
  return '<nav class="feuilleter" aria-label="Feuilleter"><p>' + (n + 1) + ' sur ' + l.length + ', dossier <a href="#d-' + (qui ? 'vies' : d.id) + '">' + esc(qui ? 'Vies en bref' : d.titre) + '</a></p><div>' + va(l[n - 1], '‹ Précédent', 'avant') + va(l[n + 1], 'Suivant ›', 'apres') + '</div></nav>';
}
const prevenir = (a, t) => '<section class="neuf"><h2>Avant de lire</h2><p>' + esc(a) + '</p><button type="button" class="bouton" id="lire">' + t + '</button></section>';
function recit(k) {
  const x = R[k], corps = '<div class="texte recit">' + x.html + '</div><button type="button" class="bouton clair" data-imprime="r-' + k + '">Imprimer</button>', a = x.avertir;
  vue.innerHTML = '<div class="page"><h1>' + esc(x.titre) + '</h1>' + cartes(x.personnes, {vers: 'p'}) + '<div id="corps">' + (a ? prevenir(a, 'Lire le récit') : corps) + '</div>' + feuilleter('r-' + k) + liensBas(x.liens || []) + '</div>';
  if (a) $('lire').onclick = () => { $('corps').innerHTML = corps; };
  hydrate();
}
const MOIS = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ');
const enToutes = d => { const m = /^(\d{4})-(\d\d)(?:-(\d\d))?/.exec(d || ''); return m ? (m[3] ? (+m[3] === 1 ? '1er' : +m[3]) + ' ' : '') + MOIS[m[2] - 1] + ' ' + m[1] : ''; };
const cleCahier = c => 'cahier:' + profil + ':' + c.id;
const pageDe = c => Math.min(c.pages.length, Math.max(1, +X.lit(cleCahier(c)) || 1));
function entreeCahier(c) {
  const d = c.pages.filter(p => p[1]), n = pageDe(c), de = d.length ? enToutes(d[0][1]) : '', a = d.length ? enToutes(d[d.length - 1][1]) : '';
  return '<a class="entreecahier" href="#c-' + c.id + '"><span class="icone">' + dessin('cahier') + '</span><span class="dit"><b>' + esc(c.titre) + '</b><small>' + nb(c.pages.length, 'page', 'pages') + (de && a !== de ? ', du ' + de + ' au ' + a : de ? ', ' + de : '') + '</small><strong>' + (n > 1 ? 'Reprendre à la page ' + n : 'Ouvrir le cahier') + '</strong></span></a>';
}
let lecteur = null;   // {c, n, zoom} : le cahier ouvert
function cahier(id) {
  const c = cahierDe(id), lu = 'cahierlu:' + profil + ':' + id;
  if (c.avertir && !X.lit(lu)) {
    vue.innerHTML = '<div class="page"><h1>' + esc(c.titre) + '</h1>' + cartes(c.personnes.filter(q => P[q]), {vers: 'p'}) + (c.note ? '<p>' + esc(c.note) + '</p>' : '') + prevenir(c.avertir, 'Ouvrir le cahier') + '</div>';
    hydrate(); $('lire').onclick = () => { X.garde(lu, '1'); affiche(); if (!X.lit(lu)) ouvreCahier(c); }; return;
  }
  ouvreCahier(c);
}
function ouvreCahier(c) {
  const mois = [], dates = c.pages.map(p => p[1]).filter(Boolean);
  c.pages.forEach((p, k) => { const m = p[1].slice(0, 7); if (m && !mois.some(x => x[0] === m)) mois.push([m, k + 1]); });
  vue.innerHTML = '<div class="page lecteur"><div class="titrecahier"><h1>' + esc(c.titre) + '</h1><p id="ou" role="status"></p></div><div id="planchecahier" tabindex="0" role="group" aria-label="Page du cahier"></div>'
    + '<div class="tourne"><button type="button" id="cavant" aria-label="Page d\'avant">‹ <span>Avant</span></button><button type="button" id="cmoins" aria-label="Réduire">−</button><button type="button" id="cplus" aria-label="Agrandir">+</button><button type="button" id="capres" aria-label="Page d\'après"><span>Après</span> ›</button></div>'
    + '<section class="aller"><h2>Aller à une page</h2><form id="numero"><label for="nopage">Numéro de la page, de 1 à ' + c.pages.length + '</label><div class="ligne"><input id="nopage" type="number" placeholder="Numéro" inputmode="numeric" min="1" max="' + c.pages.length + '"><button class="bouton">Ouvrir</button></div></form>'
    + (mois.length > 1 ? '<label for="lemois">Un mois</label><select id="lemois">' + mois.map(m => '<option value="' + m[1] + '">' + maj(enToutes(m[0])) + ' (page ' + m[1] + ')</option>').join('') + '</select>' : '')
    + (dates.length > 1 ? '<label for="lejour">Un jour précis</label><input id="lejour" type="date" min="' + dates[0].slice(0, 10) + '" max="' + dates[dates.length - 1].slice(0, 10) + '">' : '') + '<button type="button" class="bouton clair" id="cdebut">Reprendre au début</button></section>'
    + '<h2>À propos de ce cahier</h2>' + (c.note ? '<p>' + esc(c.note) + '</p>' : '') + (c.source ? '<p><small>Source : ' + esc(c.source) + '.</small></p>' : '') + cartes(c.personnes.filter(q => P[q]), {vers: 'p'}) + liensBas(c.liens || []) + '</div>';
  lecteur = {c: c, n: 0, zoom: 1, mois: mois};
  const pl = $('planchecahier'), z = v => { lecteur.zoom = etire(pl, v); };
  $('cavant').onclick = () => feuille(lecteur.n - 1); $('capres').onclick = () => feuille(lecteur.n + 1); $('cdebut').onclick = () => { feuille(1); window.scrollTo(0, 0); };
  $('cplus').onclick = () => z(lecteur.zoom * 1.5); $('cmoins').onclick = () => z(lecteur.zoom / 1.5);
  $('numero').onsubmit = e => { e.preventDefault(); const n = Math.round(+$('nopage').value); if (n) { feuille(n); window.scrollTo(0, 0); } };
  if ($('lemois')) $('lemois').onchange = () => { feuille(+$('lemois').value); window.scrollTo(0, 0); };
  if ($('lejour')) $('lejour').onchange = () => { const j = $('lejour').value; if (!j) return; let n = 1; c.pages.forEach((p, k) => { if (p[1] && p[1] < j || p[1].slice(0, 10) === j && c.pages[n - 1][1].slice(0, 10) !== j) n = k + 1; }); feuille(n); window.scrollTo(0, 0); };
  gestes(pl, () => lecteur.zoom, z, s => feuille(lecteur.n + s));
  feuille(pageDe(c)); hydrate();
}
function feuille(n) {
  const l = lecteur, c = l.c, pl = $('planchecahier'); n = Math.min(c.pages.length, Math.max(1, n)); if (n === l.n && !l.rate) return; l.rate = false;
  if (l.n) X.oublie && X.oublie(c.pages[l.n - 1][0]);
  l.n = n; const p = c.pages[n - 1]; let avant = ''; for (let k = n - 1; k >= 0 && !avant; k--) avant = c.pages[k][1];
  X.garde(cleCahier(c), String(n));
  $('ou').innerHTML = '<b>Page ' + n + ' sur ' + c.pages.length + '</b>' + (p[1] ? ' <span>' + enToutes(p[1]) + '</span>' : avant ? ' <span>après le ' + enToutes(avant) + '</span>' : '') + (p[2] ? ' <span>' + esc(p[2]) + '</span>' : '');
  $('cavant').disabled = n === 1; $('capres').disabled = n === c.pages.length; $('nopage').value = n;
  if ($('lemois')) { const m = l.mois.filter(x => x[1] <= n).pop(); if (m) $('lemois').value = m[1]; }
  pl.innerHTML = '<p class="attente">Chargement de la page…</p>'; pl.scrollTop = pl.scrollLeft = 0;
  X.image(p[0]).then(u => { if (lecteur !== l || l.n !== n || !$('planchecahier')) return; pl.innerHTML = '<img alt="' + esc(c.titre + ', page ' + n) + '" src="' + u + '" width="' + p[0].w + '" height="' + p[0].h + '">'; etire(pl, l.zoom); pl.scrollTop = 0; },
    () => { if (l.n === n && $('planchecahier')) { pl.innerHTML = '<p class="attente">Cette page n\'est pas encore sur le téléphone. Il faut internet pour la charger.</p>'; l.rate = true; } });
}
function page(m) {
  const n = m.pages.length, titre = k => (m.moderne.length > 1 ? '<h3>Page ' + (k + 1) + '</h3>' : '');
  vue.innerHTML = '<div class="page large"><h1>' + esc(m.titre) + '</h1><p>' + esc(m.note) + '</p><div class="' + (m.moderne ? 'cote' : '') + '"><div class="acte">'
    + (n ? vues(m) + '<a class="bouton" href="#z-' + m.id + '">Agrandir</a>' : '<p class="texteseul">L\'image de ce document n\'est pas dans l\'application. Son texte est là.</p>') + '</div>'
    + (m.moderne ? '<div class="texte"><h2>En français d\'aujourd\'hui</h2>' + m.moderne.map((t, k) => titre(k) + paragraphes(t)).join('') + lexique(m, 'h2') + '<h2>Le texte exact</h2>' + m.original.map((t, k) => titre(k) + '<div class="ancien">' + paragraphes(t) + '</div>').join('') + (m.remarque ? '<p class="note2">À savoir : ' + voiles(m.remarque) + '</p>' : '') + '</div>' : '')
    + '</div><h2>Qui est concerné ?</h2>' + cartes(m.personnes.filter(q => P[q]), {vers: 'p'}) + '<p><small>Source : ' + esc(m.source) + '.</small></p><button type="button" class="bouton clair" data-imprime="m-' + m.id + '">Imprimer</button>' + feuilleter('m-' + m.id) + liensBas(liensDocs([m])) + '</div>';
  hydrate();
}
function feuilleDocument(m) {
  return '<section class="feuille"><h1>' + esc(m.titre) + '</h1><p>' + esc(m.note) + ' Source : ' + esc(m.source) + '.</p>' + m.pages.map((p, k) => image(p[2] || p[0], 'page ' + (k + 1))).join('') + '</section>'
    + (m.moderne ? '<section class="feuille"><h2>' + esc(m.titre) + ' : en français d\'aujourd\'hui</h2>' + m.moderne.map(paragraphes).join('') + lexique(m, 'h2') + '<h2>Le texte exact</h2>' + m.original.map(paragraphes).join('') + (m.remarque ? '<p><i>À savoir : ' + voiles(m.remarque) + '</i></p>' : '') + '</section>' : '');
}
function feuilles(h) {
  const t = h.charAt(0), i = h.slice(2);
  if (t === 'm') return feuilleDocument(M.filter(m => m.id === i)[0]);
  if (t === 'r') return '<section class="feuille"><h1>' + esc(R[i].titre) + '</h1>' + R[i].html + '</section>';
  const p = P[i], portrait = M.filter(m => m.portraitDe === i && m.pages.length)[0];
  return '<section class="feuille"><h1>' + esc(p.nom) + (p.ne ? ', ' + esc(p.ne) : '') + '</h1>' + (portrait ? '<div class="petite">' + image(portrait.pages[0][0], 'Portrait') + '</div>' : '') + '<p>' + esc(datesDe(p)) + '</p>' + (p.resume ? '<p>' + voiles(p.resume) + '</p>' : '')
    + marquants(p) + vieEnDates(i) + [['Parents', p.parents]].concat(couples(i), [['Enfants', p.enfants]]).map(x => x[1].length ? '<p><b>' + x[0] + ' :</b> ' + x[1].map(q => esc(P[q].nom + (P[q].ne ? ', ' + P[q].ne : '') + (P[q].vie ? ' (' + P[q].vie + ')' : ''))).join(', ') + '</p>' : '').join('')
    + '<h2>Ce que l\'on sait</h2>' + sectionsDe(p).replace(/<details>/g, '<div>').replace(/<\/details>/g, '</div>').replace(/summary>/g, 'h3>') + '</section>' + documentsDe(i).map(feuilleDocument).join('');
}
function imprime(h, bouton) {
  const texte = bouton.textContent; bouton.disabled = true; bouton.textContent = 'Préparation…';
  let f = $('papier'); if (!f) { f = document.createElement('div'); f.id = 'papier'; document.body.appendChild(f); }
  f.innerHTML = feuilles(h);
  Array.prototype.forEach.call(f.querySelectorAll('.dessous'), s => { const b = s.previousSibling; if (leves[s.innerHTML]) { s.hidden = false; b.hidden = true; } else { const n = document.createElement('i'); n.textContent = '[passage difficile, à lire dans l\'application]'; b.parentNode.replaceChild(n, b); } });
  const l = Array.prototype.map.call(f.querySelectorAll('[data-image]'), e => {
    const x = JSON.parse(e.getAttribute('data-image')); e.removeAttribute('data-image');
    return X.image(x).then(u => new Promise(oui => { e.onload = e.onerror = oui; e.src = u; }), () => { e.alt = 'Image absente : il faut internet.'; });
  });
  Promise.all(l).then(() => {
    bouton.disabled = false; bouton.textContent = texte;
    if (window.AppliAndroid) window.AppliAndroid.imprimer(h.slice(2)); else window.print();
  });
}
if (window.AppliAndroid) document.documentElement.classList.add('android');
else if (window !== window.top) document.documentElement.classList.add('sans-papier');
document.addEventListener('click', e => { const h = e.target.getAttribute && e.target.getAttribute('data-imprime'); if (h) imprime(h, e.target); });
function etire(pl, z) {
  const cx = (pl.scrollLeft + pl.clientWidth / 2) / pl.scrollWidth, cy = (pl.scrollTop + pl.clientHeight / 2) / pl.scrollHeight;
  z = Math.min(6, Math.max(1, z));
  Array.prototype.forEach.call(pl.querySelectorAll('img'), m => { m.style.width = Math.min(pl.clientWidth, 1100) * z + 'px'; });
  pl.scrollLeft = cx * pl.scrollWidth - pl.clientWidth / 2; pl.scrollTop = cy * pl.scrollHeight - pl.clientHeight / 2;
  return z;
}
function gestes(pl, lis, ecris, tourne2) {
  let d = 0, z = 1, x = 0, y = 0;
  const ecart = e => { const a = e.touches[0], b = e.touches[1]; return Math.sqrt(Math.pow(a.clientX - b.clientX, 2) + Math.pow(a.clientY - b.clientY, 2)); };
  pl.addEventListener('touchstart', e => { if (e.touches.length === 2) { d = ecart(e); z = lis(); } else { d = 0; x = e.touches[0].clientX; y = e.touches[0].clientY; } }, {passive: true});
  pl.addEventListener('touchmove', e => { if (d && e.touches.length === 2) { e.preventDefault(); ecris(z * ecart(e) / d); } }, {passive: false});
  pl.addEventListener('touchend', e => { if (d) { if (!e.touches.length) d = 0; x = 0; return; } const f = e.changedTouches[0], dx = f.clientX - x; if (tourne2 && x && lis() < 1.05 && Math.abs(dx) > 70 && Math.abs(f.clientY - y) < 50) tourne2(dx < 0 ? 1 : -1); });
}
let zoom = 1, rendre = null;
const agrandir = z => { zoom = etire($('planche'), z); };
function ouvre(m) {
  const pl = $('planche'), f = m.pages[0][0]; rendre = document.activeElement;
  $('vtitre').textContent = m.titre;
  pl.innerHTML = m.pages.map((p, n) => image(p[0], m.titre + ', page ' + (n + 1))).join('');
  $('visionneuse').hidden = false; hydrate(); zoom = 1;
  agrandir(f.w > f.h * 1.6 ? pl.clientHeight * .45 / (Math.min(pl.clientWidth, 1100) * f.h / f.w) : 1); pl.scrollTop = pl.scrollLeft = 0; $('fermer').focus();
}
gestes($('planche'), () => zoom, agrandir);
$('plus').onclick = () => agrandir(zoom * 1.5); $('moins').onclick = () => agrandir(zoom / 1.5); $('fermer').onclick = () => history.back();
document.addEventListener('keydown', e => {
  const v = !$('visionneuse').hidden, champ = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if (v && e.key === 'Escape') history.back();
  if (v && e.key === 'Tab') { const l = [$('moins'), $('plus'), $('fermer'), $('planche')], k = l.indexOf(document.activeElement); e.preventDefault(); l[(k + (e.shiftKey ? 3 : 1)) % 4].focus(); }
  if (lecteur && !champ && lecteur.zoom < 1.05 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) feuille(lecteur.n + (e.key === 'ArrowRight' ? 1 : -1));
});
function choisir() {
  const ids = Object.keys(P).filter(i => P[i].statut !== 'decede' && !P[i].inconnu);
  vue.innerHTML = '<div class="page"><h1>Qui êtes-vous ?</h1><p>L\'arbre montrera votre lien avec chaque personne. Ce choix peut être changé.</p><label for="saisie">Votre prénom</label><input id="saisie" type="search" placeholder="Écrire votre prénom…" autocomplete="off"><div id="liste"></div></div>';
  const montre = () => {
    const l = trouve($('saisie').value, ids);
    $('liste').innerHTML = l.length ? '<div class="cartes">' + l.map(i => '<button type="button" class="carte autre" data-moi="' + i + '"><span class="med autre"><span aria-hidden="true">' + esc(initiales(i)) + '</span></span><span class="dit"><b>' + esc(P[i].nom) + '</b>' + jeuneFille(i) + '<i>' + esc(maj(precision(i))) + '</i></span></button>').join('') + '</div>' : '<p>Aucun prénom ne correspond.</p>';
  };
  $('saisie').oninput = montre; montre();
  $('liste').onclick = e => { let b = e.target; while (b && b.getAttribute && !b.getAttribute('data-moi')) b = b.parentNode; if (b && b.getAttribute) { profil = b.getAttribute('data-moi'); oeil = null; X.garde('profil', profil); va('famille'); } };
}
const TAILLES = [['100', 'Normal'], ['118', 'Grand'], ['138', 'Très grand']];
const taille = () => { document.documentElement.style.fontSize = (X.lit('taille') || '100') + '%'; };
function reglages() {
  const v = +X.lit('verifie');
  vue.innerHTML = '<div class="page"><h1>Réglages</h1><h2>Mon profil</h2>' + cartes([profil], {texte: 'Profil de ce téléphone'}) + '<a class="bouton clair" href="#choisir">Ce n\'est pas moi, changer</a>'
    + '<h2>Les branches montrées</h2><p>' + (choixBranches().tout ? 'Tout l\'arbre.' : esc(branches().racines.filter(x => x.ouverte && x.nom).map(x => x.nom).join(', ')) + '.') + '</p><a class="bouton clair" href="#branches">Choisir les branches</a>'
    + '<h2>Taille du texte</h2><div class="choix">' + TAILLES.map(t => '<button type="button" data-taille="' + t[0] + '" aria-pressed="' + ((X.lit('taille') || '100') === t[0]) + '">' + t[1] + '</button>').join('') + '</div>'
    + '<h2>Animations</h2><div class="choix">' + [['', 'Oui'], ['non', 'Non']].map(t => '<button type="button" data-anime="' + t[0] + '" aria-pressed="' + ((X.lit('anime') || '') === t[0]) + '">' + t[1] + '</button>').join('') + '</div>'
    + '<h2>Mises à jour</h2><p>Les nouveautés arrivent toutes seules à l\'ouverture, avec internet.<br>Arbre du ' + esc(MAJ) + ', ' + Object.keys(P).length + ' personnes.' + (window.AppliAndroid && window.AppliAndroid.numero ? '<br>Application n° ' + window.AppliAndroid.numero() + '.' : '') + (v ? '<br>Dernière vérification : ' + esc(new Date(v).toLocaleDateString('fr-FR')) + '.' : '') + '</p></div>';
  Array.prototype.forEach.call(vue.querySelectorAll('[data-taille]'), b => { b.onclick = () => { X.garde('taille', b.getAttribute('data-taille')); taille(); reglages(); }; });
  Array.prototype.forEach.call(vue.querySelectorAll('[data-anime]'), b => { b.onclick = () => { X.garde('anime', b.getAttribute('data-anime') || null); reglages(); }; });
}
let invite = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; });
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const installee = () => X.enClair || /ArbreAppli/.test(navigator.userAgent) || navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
const inviteInstaller = () => installee() ? '' : '<section class="neuf"><h2>Garder l\'arbre sur ce téléphone</h2><p>Avec sa propre icône, comme les autres applications.</p><a class="bouton" href="#installer">Mettre l\'icône</a></section>';
function installer() {
  const e = iphone ? ['Ouvrir cette page dans <b>Safari</b>.', 'Toucher <b>Partager</b> : le carré avec une flèche vers le haut. Il est parfois caché sous les trois points <b>…</b>', 'Descendre et toucher <b>Sur l\'écran d\'accueil</b>.', 'Toucher <b>Ajouter</b>, puis ouvrir la nouvelle icône.']
    : ['Toucher les <b>trois points</b> en haut à droite du navigateur.', 'Toucher <b>Ajouter à l\'écran d\'accueil</b> ou <b>Installer l\'application</b>.', 'Toucher <b>Installer</b>, puis ouvrir la nouvelle icône.'];
  vue.innerHTML = '<div class="page"><h1>Mettre l\'icône sur le téléphone</h1>' + (invite ? '<button type="button" class="bouton" id="direct">Installer maintenant</button>' : '<ol class="pas">' + e.map(x => '<li>' + x + '</li>').join('') + '</ol>') + '</div>';
  if (invite) $('direct').onclick = () => { invite.prompt(); invite = null; };
  if (iphone && X.lit('code')) history.replaceState(null, '', '#code=' + X.lit('code'));
}
function demanderCode(message) {
  $('entete').hidden = $('onglets').hidden = true;
  vue.innerHTML = '<div class="page"><h1>Arbre de famille</h1><p>Le code de famille est demandé une seule fois.</p><form id="porte"><label for="code">Code de famille</label><input id="code" type="text" placeholder="Écrire le code ici…" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"><button class="bouton" id="entrer">Entrer</button><p id="etat" role="alert">' + esc(message) + '</p></form></div>';
  $('porte').onsubmit = e => {
    e.preventDefault(); $('entrer').disabled = true; $('etat').textContent = 'Ouverture…';
    X.ouvre($('code').value).then(demarre, () => { $('entrer').disabled = false; $('etat').textContent = 'Ce code n\'ouvre pas l\'arbre. Vérifier chaque lettre.'; });
  };
}
const va = h => { if (location.hash === '#' + h) affiche(); else location.hash = h; };
const pile = {}; let ici = '', enAttente = null, avantDoc = null;
function affiche() {
  if (!history.state) history.replaceState({vu: 1}, '');
  const h = location.hash.slice(1) || 'famille', m = /^(p|a|m|r|z|d|v|c)-(.+)$/.exec(h), i = m && m[2];
  if (enAttente && !(m && m[1] === 'z')) { installe(enAttente); enAttente = null; }
  const doc = m && (m[1] === 'z' || m[1] === 'm') && M.filter(x => x.id === i)[0];
  if (doc && m[1] === 'z' && ici && ici !== 'z-' + i && ici !== 'choisir') { avantDoc = ici; return ouvre(doc); }
  if (!$('visionneuse').hidden) { $('visionneuse').hidden = true; $('planche').innerHTML = ''; if (h === avantDoc) { if (rendre && rendre.focus) rendre.focus(); return; } }
  if (ici) pile[ici] = place;
  if (!profil || !P[profil]) { $('entete').hidden = $('onglets').hidden = true; ici = 'choisir'; return choisir(); }
  if (oeil && !P[oeil]) oeil = null;
  $('entete').hidden = $('onglets').hidden = false;
  let v = m ? m[1] : h;
  if (v !== 'p') serie = null;
  lecteur = null;
  leves = {}; foret = null;
  if (v === 'p' && P[i]) fiche(i); else if (v === 'a' && P[i]) famille(i); else if (v === 'c' && cahierDe(i)) cahier(i); else if (v === 'nouveautes') nouveautes(); else if (v === 'v' && P[i]) arbreDessine(i); else if (v === 'r' && R[i]) recit(i); else if (doc) page(doc); else if (v === 'd') dossier(i);
  else if (v === 'ancetres') arbreDessine(vu()); else if (v === 'liste') ancetres(); else if (v === 'chercher') chercher(); else if (v === 'documents') documents(); else if (v === 'reglages') reglages(); else if (v === 'branches') mesBranches(); else if (v === 'choisir') choisir(); else if (v === 'installer') installer();
  else { v = 'famille'; famille(vu()); }
  $('retour').hidden = v === 'famille' || history.length < 2; $('marque').hidden = !$('retour').hidden;
  $('regarde').hidden = !oeil; $('regarde').innerHTML = oeil ? '<span>Arbre vu par <b>' + esc(P[oeil].nom) + '</b></span><button type="button" id="revenir">Revenir à moi</button>' : '';
  avis();
  const actif = {a: 'famille', v: 'ancetres', liste: 'ancetres', p: 'famille', r: 'documents', m: 'documents', z: 'documents', d: 'documents', c: 'documents', nouveautes: 'famille', branches: 'reglages'}[v] || v;
  Array.prototype.forEach.call($('onglets').querySelectorAll('a'), a => { if (a.getAttribute('data-vue') === actif) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const recule = revient; revient = false; ici = h;
  if (h !== premiere) { premiere = null; try { vue.focus({preventScroll: true}); } catch (e) { /* vieux téléphone */ } }   // le lecteur d'écran et le clavier repartent du haut de la page
  const c = /^(a|famille|v|ancetres)$/.test(v) && vue.querySelector('.socle'), bas = window.innerHeight - (window.innerWidth < 1000 ? $('onglets').offsetHeight : 0);
  window.scrollTo(0, recule && h in pile ? pile[h] : (c ? Math.max(0, c.getBoundingClientRect().bottom + window.pageYOffset - bas + 6) : 0));
  if (foret) { foret.voitPied(); if (recule) foret.reprend(); }
  vue.className = ''; if (!recule && X.lit('anime') !== 'non') { void vue.offsetWidth; vue.className = tourne || 'entre'; } tourne = '';
}
let premiere = location.hash.slice(1) || 'famille', revient = false, place = 0, tourne = '';
document.addEventListener('click', e => { let b = e.target; while (b && b.getAttribute && !b.getAttribute('data-tourne')) b = b.parentNode; if (b && b.getAttribute) tourne = b.getAttribute('data-tourne'); });
window.addEventListener('scroll', () => { const y = window.pageYOffset, h = location.hash.slice(1) || 'famille'; if (h === ici) place = y; if (foret) foret.voitPied(); });
window.addEventListener('popstate', e => { revient = !!e.state; });
window.addEventListener('hashchange', affiche);
$('retour').onclick = () => history.back();
document.addEventListener('click', e => { if (e.target.id === 'majappli') installeAppli(); if (e.target.id === 'revenir') { oeil = null; va('famille'); } if (e.target.id === 'vuneuf') { X.garde('vus', JSON.stringify(Object.keys(P))); affiche(); } });

function installe(d) { champs = {}; P = d.personnes; M = d.medias; R = d.recits; D = d.dossiers; C = d.cahiers || []; MAJ = d.maj; L = window.creerLiens(P); }
function actualise() { X.nouveautes().then(d => { avis(); if (!d) return; if (ici === 'famille' && window.pageYOffset < 50) { installe(d); affiche(); } else enAttente = d; }); }
function demarre(d) {
  installe(d); window.PRET = true; affiche(); actualise();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) actualise(); });
}
taille();
if (!X.enClair && navigator.serviceWorker) {
  const avant = navigator.serviceWorker.controller, debut = Date.now();
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (avant && (document.hidden || Date.now() - debut < 10000)) location.reload(); });
  navigator.serviceWorker.register('garde.js').catch(() => { /* marche aussi sans, avec internet */ });
}
const donne = /^#code=([a-z-]+)$/i.exec(location.hash);
if (donne) history.replaceState(null, '', '#famille');
if (X.aBesoinDuCode() && donne) X.ouvre(donne[1]).then(demarre, () => { window.PRET = true; demanderCode(navigator.onLine ? 'Ce lien n\'ouvre pas l\'arbre. Entrer le code à la main.' : 'Il faut internet pour la première ouverture.'); });
else if (X.aBesoinDuCode()) { window.PRET = true; demanderCode(''); }
else X.ouvre().then(demarre, () => { window.PRET = true; demanderCode('L\'arbre ne s\'ouvre pas. Vérifier internet et relancer, ou entrer le code de nouveau.'); });
})();
