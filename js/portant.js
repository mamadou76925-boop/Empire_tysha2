/* ==========================================================
   portant.js — Le portant de la page d'accueil.
   Il n'affiche QUE les produits de la base (table « products »)
   de catégorie « Vêtements », visibles et en stock.
   Aucun produit ni image n'est écrit dans ce fichier.
   ========================================================== */
import { getProducts, chargerCatalogue } from "./catalogue.js";

export const CATEGORIE_PORTANT = "Vêtements";
const RAFRAICHIR_MS = 15000;

/** « vetements », « VÊTEMENTS » et « Vêtements » désignent la même catégorie. */
export const normaliser = (t) =>
  String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

const vetements = () => getProducts().filter(
  (p) => p.actif && p.stock > 0 && normaliser(p.categorie) === normaliser(CATEGORIE_PORTANT));

export const sectionPortant = () => `
  <section class="container portant" aria-labelledby="titrePortant">
    <div class="section-titre"><h2 id="titrePortant">Le portant</h2></div>
    <div class="portant-scene" id="portant"></div>
  </section>`;

export function initPortant({ esc, fcfa }) {
  const scene = document.getElementById("portant");
  if (!scene) return;
  let signature = null;
  let piste = null;

  /** Effet 3D : le vêtement du centre est de face, les autres se présentent de biais. */
  const orienter = () => {
    if (!piste) return;
    const milieu = piste.scrollLeft + piste.clientWidth / 2;
    for (const el of piste.children) {
      const ecart = (el.offsetLeft + el.offsetWidth / 2 - milieu) / el.offsetWidth;
      const e = Math.max(-1, Math.min(1, ecart));
      el.style.setProperty("--angle", `${-e * 52}deg`);
      el.style.setProperty("--echelle", 1 - Math.abs(e) * 0.12);
    }
  };

  const activerGlisser = () => {
    let depart = null, deplace = false;
    piste.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;   // au doigt : défilement natif
      depart = { x: e.clientX, gauche: piste.scrollLeft };
      deplace = false;
    });
    piste.addEventListener("pointermove", (e) => {
      if (!depart) return;
      const dx = e.clientX - depart.x;
      if (!deplace && Math.abs(dx) < 6) return;
      if (!deplace) { deplace = true; piste.setPointerCapture(e.pointerId); piste.classList.add("glisse"); }
      piste.scrollLeft = depart.gauche - dx;
    });
    const fin = () => { depart = null; piste.classList.remove("glisse"); };
    piste.addEventListener("pointerup", fin);
    piste.addEventListener("pointercancel", fin);
    piste.addEventListener("click", (e) => { if (deplace) { e.preventDefault(); deplace = false; } }, true);
    piste.addEventListener("dragstart", (e) => e.preventDefault());
    piste.addEventListener("scroll", () => requestAnimationFrame(orienter), { passive: true });
  };

  const dessiner = () => {
    const liste = vetements();
    const nouvelle = JSON.stringify(liste.map((p) => [p.id, p.nom, p.prix, p.image]));
    if (nouvelle === signature) return;          // rien n'a changé : on ne bouge pas le portant
    signature = nouvelle;
    const position = piste?.scrollLeft || 0;

    if (!liste.length) {
      piste = null;
      scene.innerHTML = `<div class="portant-barre"></div>
        <p class="portant-vide">Aucun vêtement disponible pour le moment</p>`;
      return;
    }
    scene.innerHTML = `<div class="portant-barre"></div>
      <ul class="portant-piste">${liste.map((p) => `
        <li class="portant-piece">
          <a href="#/produit/${p.id}">
            <span class="portant-cintre" aria-hidden="true"></span>
            <span class="portant-photo">${p.image
              ? `<img src="${esc(p.image)}" alt="${esc(p.nom)}" draggable="false">`
              : "<em>Photo à venir</em>"}</span>
            <span class="portant-nom">${esc(p.nom)}</span>
            <span class="portant-prix">${fcfa(p.prix)}</span>
          </a>
        </li>`).join("")}
      </ul>`;
    piste = scene.querySelector(".portant-piste");
    piste.querySelectorAll("img").forEach((img) => img.addEventListener("error", () => {
      img.replaceWith(Object.assign(document.createElement("em"), { textContent: "Photo indisponible" }));
    }));
    piste.scrollLeft = position;
    activerGlisser();
    orienter();
  };

  /** Relit la base pour répercuter les ajouts, modifications et suppressions. */
  const actualiser = async () => {
    if (!scene.isConnected) return arreter();
    if (document.hidden) return;
    try { await chargerCatalogue(); } catch (e) { return; }   // coupure : on garde l'affichage
    if (scene.isConnected) dessiner();
  };
  const minuteur = setInterval(actualiser, RAFRAICHIR_MS);
  document.addEventListener("visibilitychange", actualiser);
  function arreter() {
    clearInterval(minuteur);
    document.removeEventListener("visibilitychange", actualiser);
  }

  dessiner();
}
