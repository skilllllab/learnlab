// Due aiuti per chi è alle prime armi: testo più grande e lettura a voce.
(() => {
  const CHIAVE = 'learnlab.testoGrande';
  // Due copie della barra, mai sopra il contenuto: in cima alla pagina e nella finestra di benvenuto.
  const barre = ['.main-area', '#welcomeModal'].map(dove => {
    const barra = document.createElement('div');
    barra.className = 'facile-bar';
    const posto = document.querySelector(dove);
    if (dove === '.main-area') posto.insertBefore(barra, document.getElementById('pageContent'));
    else posto.prepend(barra);
    return barra;
  });
  const crea = (testo, fai) => barre.map(barra => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = testo;
    b.onclick = fai;
    barra.append(b);
    return b;
  });
  let grande = false;
  try { grande = localStorage.getItem(CHIAVE) === '1'; } catch { }
  const applica = () => { document.body.style.zoom = grande ? '1.2' : ''; lenti.forEach(b => { b.textContent = grande ? 'A− Testo normale' : 'A+ Testo grande'; }); };
  const lenti = crea('', () => { grande = !grande; try { localStorage.setItem(CHIAVE, grande ? '1' : '0'); } catch { } applica(); });
  if ('speechSynthesis' in window) crea('🔊 Leggi', () => {
    if (speechSynthesis.speaking) return Parla.zitta();
    const zona = document.querySelector('#welcomeModal:not([hidden]) .welcome-card') || document.querySelector('.page-wrap') || document.body;
    Parla.di(zona.innerText.replace(/\p{Extended_Pictographic}/gu, '').replace(/([^.!?:;,])\s*\n+/g, '$1. ').slice(0, 2500), { vel: .9 });
  });
  applica();
})();

/* Il tasto Indietro del telefono torna alla schermata prima invece di uscire. leggi() fotografa la schermata, rimetti(foto) la ridisegna; restituisce la funzione da chiamare prima di cambiare schermata. */
function tornaIndietro(leggi, rimetti) {
  const pila = [], base = (history.state && history.state.passo) || 0;
  addEventListener('popstate', e => { const n = ((e.state && e.state.passo) || 0) - base; if (n >= pila.length) return; const v = pila[Math.max(0, n)]; pila.length = Math.max(0, n); rimetti(v || null); });
  return () => { pila.push(leggi()); try { history.pushState({ passo: base + pila.length }, ''); } catch { pila.pop(); } };
}
(function () {
  const disegnaPagina = renderPage; let ora = null, torno = false;
  const segna = tornaIndietro(() => ora, v => { torno = true; [activePage, activeLesson] = v || ['dashboard', null]; renderPage(); torno = false; scrollTo(0, 0); });
  renderPage = function () { if (profile && ora && !torno && (ora[0] !== activePage || ora[1] !== activeLesson)) segna(); disegnaPagina.apply(this, arguments); if (profile) ora = [activePage, activeLesson]; };
})();
