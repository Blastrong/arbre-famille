(function () {
'use strict';
const C = window.COFFRE, enClair = !!window.ARBRE;
const garde = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* mémoire pleine ou bloquée */ } };
const lit = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const hexa = b => Array.prototype.map.call(new Uint8Array(b), x => ('0' + x.toString(16)).slice(-2)).join('');
const octets = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
const charge = (url, texte) => new Promise((oui, non) => {
  const x = new XMLHttpRequest(); x.open('GET', url); x.responseType = texte ? 'text' : 'arraybuffer'; x.timeout = 25000;
  x.onload = () => x.status === 200 ? oui(x.response) : non(new Error('absent ' + x.status));
  x.onerror = x.ontimeout = () => non(new Error('réseau')); x.send();
});

let cle = null;
const importe = brut => crypto.subtle.importKey('raw', brut, {name: 'AES-GCM'}, false, ['decrypt']).then(k => { cle = k; });
const simple = c => c.toLowerCase().replace(/[^a-z]/g, '');
function deLeCode(code) {
  const texte = new Uint8Array(simple(code).split('').map(x => x.charCodeAt(0)));
  return crypto.subtle.importKey('raw', texte, {name: 'PBKDF2'}, false, ['deriveBits'])
    .then(k => crypto.subtle.deriveBits({name: 'PBKDF2', salt: octets(C.sel), iterations: C.tours, hash: 'SHA-256'}, k, 256));
}
const dechiffre = b => crypto.subtle.decrypt({name: 'AES-GCM', iv: new Uint8Array(b, 0, 12)}, cle, new Uint8Array(b, 12));
const conserve = (url, corps) => {
  if (window.caches && navigator.serviceWorker && !navigator.serviceWorker.controller) caches.open('coffre').then(c => c.put(new URL(url, location.href).href, new Response(corps))).catch(() => { /* mémoire pleine */ });
  return corps;
};
const fichier = f => charge('coffre/' + f).then(b => conserve('coffre/' + f, b));
const enTexte = b => {
  if (window.TextDecoder) return new TextDecoder().decode(b);
  const o = new Uint8Array(b); let s = ''; for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode.apply(null, o.subarray(i, i + 8192));
  return decodeURIComponent(escape(s));
};
const donnees = v => fichier(v.f).then(dechiffre).then(b => JSON.parse(enTexte(b)));
const plusRecente = (a, b) => !a ? b : !b ? a : b.n > a.n ? b : a;
const versionConnue = () => charge('coffre/version.json', 1).then(t => conserve('coffre/version.json', t)).then(JSON.parse).catch(() => null)
  .then(v => { let g = null; try { g = JSON.parse(lit('version')); } catch (e) { /* rien */ } return plusRecente(v, g).f ? plusRecente(v, g) : v; });
let actuelle = null, appli = null;
const note = v => { appli = v.a || appli; return v; };   // v.a : dernière version de l'appli Android

const images = {};
const paquets = {}, ordre = [];
const paquet = n => {
  if (!paquets[n]) {
    paquets[n] = charge('paquets/' + n + '.json', 1).then(JSON.parse).catch(e => { delete paquets[n]; throw e; });
    ordre.push(n); if (ordre.length > 4) delete paquets[ordre.shift()];
  }
  return paquets[n];
};
const depuisPaquet = nom => images[nom] || (images[nom] = paquet(window.PAQUETS[nom]).then(p => {
  const s = atob(p[nom]), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
  return URL.createObjectURL(new Blob([o], {type: o[0] === 82 ? 'image/webp' : 'image/jpeg'}));
}).catch(e => { delete images[nom]; throw e; }));
window.COFFRE_OUVERT = {
  garde: garde, lit: lit, enClair: enClair,
  aBesoinDuCode: () => !enClair && !lit('cle'),
  ouvre(code) {
    if (enClair) return Promise.resolve(window.ARBRE);
    const pret = code ? deLeCode(code) : Promise.resolve(octets(lit('cle')));
    let brut;
    return pret.then(b => { brut = b; return importe(b); }).then(versionConnue)
      .then(v => charge('coffre/version.json', 1).then(JSON.parse).then(note).then(origine =>
        donnees(v).then(d => { actuelle = v; return d; }, e => { if (v.f === origine.f) throw e; return donnees(origine).then(d => { actuelle = origine; return d; }); })))
      .then(d => { if (code) { garde('cle', hexa(brut)); garde('code', simple(code)); } return d; });
  },
  nouveautes() {
    if (enClair) return Promise.resolve(null);
    return charge('coffre/version.json?' + Date.now(), 1).then(JSON.parse).then(note).then(v => {
      garde('verifie', String(Date.now()));
      if (!actuelle || v.n <= actuelle.n) return null;
      return donnees(v).then(d => { actuelle = v; garde('version', JSON.stringify(v)); return d; });
    }).catch(() => null);
  },
  appli: () => appli,
  telecharge: f => fichier(f).then(dechiffre),
  image(f) {
    if (enClair) return window.PAQUETS ? depuisPaquet(f.c) : Promise.resolve('medias/' + f.c);
    return images[f.x] || (images[f.x] = fichier(f.x).then(dechiffre).then(b => URL.createObjectURL(new Blob([b], {type: 'image/jpeg'}))).catch(e => { delete images[f.x]; throw e; }));
  },
  oublie(f) { const k = f.x || f.c; if (images[k]) { images[k].then(u => URL.revokeObjectURL(u), () => { /* rien */ }); delete images[k]; } }
};
})();
