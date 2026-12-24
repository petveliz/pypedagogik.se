document.documentElement.classList.add('js');

// Menyn på mobil
const menyKnapp = document.querySelector('.meny-knapp');
const meny = document.getElementById('meny');
function visaMeny(oppen) {
  meny.classList.toggle('oppen', oppen);
  menyKnapp.setAttribute('aria-expanded', oppen);
}
menyKnapp.addEventListener('click', () => visaMeny(!meny.classList.contains('oppen')));
meny.addEventListener('click', () => visaMeny(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && meny.classList.contains('oppen')) {
    visaMeny(false);
    menyKnapp.focus();
  }
});

// Markera i menyn vilken del av sidan som syns
const lankar = new Map([...meny.querySelectorAll('a')].map((a) => [a.hash.slice(1), a]));
const spana = new IntersectionObserver((delar) => {
  for (const del of delar) {
    const lank = lankar.get(del.target.id);
    if (del.isIntersecting) lank.setAttribute('aria-current', 'true');
    else lank.removeAttribute('aria-current');
  }
}, { rootMargin: '-45% 0px -54% 0px' });
lankar.forEach((_, id) => spana.observe(document.getElementById(id)));

// Rutorna: stäng med krysset, Esc eller klick utanför
document.querySelectorAll('dialog').forEach((ruta) => {
  ruta.addEventListener('click', (e) => {
    if (e.target === ruta) {
      const r = ruta.getBoundingClientRect();
      const inne = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inne) ruta.close();
    } else if (e.target.closest('[data-stang]')) ruta.close();
  });
});
document.querySelectorAll('[data-dialog]').forEach((knapp) => {
  knapp.addEventListener('click', () => {
    const ruta = document.getElementById(knapp.dataset.dialog);
    ruta.showModal();
    ruta.scrollTop = 0;
  });
});

// Förstora bilder och bläddra inom samma grupp
const visare = document.getElementById('visare');
const storBild = visare.querySelector('img');
const bildText = visare.querySelector('figcaption');
let grupp = [];
let plats = 0;
function visa(n) {
  plats = (n + grupp.length) % grupp.length;
  const lank = grupp[plats];
  storBild.src = lank.href;
  storBild.alt = lank.querySelector('img').alt;
  bildText.textContent = lank.dataset.text;
}
document.querySelectorAll('.forstora').forEach((lank) => {
  lank.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    grupp = [...document.querySelectorAll(`.forstora[data-grupp="${lank.dataset.grupp}"]`)];
    visare.querySelector('.bladdra').hidden = grupp.length < 2;
    visa(grupp.indexOf(lank));
    visare.showModal();
  });
});
visare.addEventListener('click', (e) => {
  const steg = e.target.closest('[data-steg]');
  if (steg) visa(plats + Number(steg.dataset.steg));
});
visare.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') visa(plats + 1);
  if (e.key === 'ArrowLeft') visa(plats - 1);
});
