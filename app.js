// =========================================
//  GESTION DE STOCK - GABON
//  Auteur : Ismaël
//  Fichier : app.js - VERSION FINALE
// =========================================

const DUREE_ESSAI_JOURS = 14;
const CODES_VALIDES = ["GABON-2026", "ACHAT-GABON"];

// ---------- 1. ESSAI 14 JOURS ----------
function gererEssai() {
  let debut = localStorage.getItem("debutGabon");
  if (!debut) {
    debut = new Date().toISOString();
    localStorage.setItem("debutGabon", debut);
  }
  const joursPasses = Math.floor((new Date() - new Date(debut)) / (1000 * 60 * 60 * 24));
  let joursRestants = DUREE_ESSAI_JOURS - joursPasses;
  if (joursRestants < 0) joursRestants = 0;

  const el = document.getElementById("joursRestants");
  if (el) el.innerText = joursRestants;

  const estActif = localStorage.getItem("activeGabon") === "oui";
  if (joursPasses >= DUREE_ESSAI_JOURS && !estActif) {
    document.getElementById("site").classList.add("hidden");
    document.getElementById("bloque").classList.remove("hidden");
  }
}

function activerAvecCode() {
  const code = document.getElementById("code").value.trim();
  if (CODES_VALIDES.includes(code)) {
    localStorage.setItem("activeGabon", "oui");
    alert("Merci ! Votre site est activé.");
    location.reload();
  } else {
    alert("Code incorrect. Contactez Ismaël sur WhatsApp.");
  }
}

// ---------- 2. LISTE DES PRODUITS ----------
// C'est ça qui manquait ! Sans ça, ta fonction ne sait pas quoi afficher
let produits = [];
try {
  produits = JSON.parse(localStorage.getItem("produitsGabon") || "[]");
} catch (e) {
  produits = [];
}

// ---------- 3. TA FONCTION - AFFICHER LES PRODUITS ----------
// Je l'ai gardée exactement comme tu l'as écrite
function afficherProduits() {
  const liste = document.getElementById("liste");
  if (!liste) return;
  liste.innerHTML = "";

  produits.forEach((p, index) => {
    let etat = "";
    if (p.qte <= 0) {
      etat = '<span class="alerte">❌ Rupture - Va acheter !</span>';
    } else if (p.qte <= 5) {
      etat = '<span class="alerte">⚠️ Stock Bas - Il reste ' + p.qte + '</span>';
    } else {
      etat = '✅ En stock (' + p.qte + ')';
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.nom}</td>
      <td>${p.prix} FCFA</td>
      <td><b>${p.qte}</b></td>
      <td>${etat}</td>
      <td>
        <button type="button" class="btn-vendre" data-index="${index}">- Vendre 1</button>
        <button type="button" class="btn-ajout" data-index="${index}">+ Ajouter 1</button>
      </td>
      <td><button type="button" class="btn-delete" data-index="${index}">Supprimer</button></td>
    `;
    liste.appendChild(tr);
  });

  // BOUTON VENDRE - C'est lui qui enlève 1
  document.querySelectorAll(".btn-vendre").forEach(btn => {
    btn.addEventListener("click", () => {
      const i = parseInt(btn.getAttribute("data-index"));
      if (produits[i].qte > 0) {
        produits[i].qte = produits[i].qte - 1; // On enlève 1
        localStorage.setItem("produitsGabon", JSON.stringify(produits));
        afficherProduits();
        if (produits[i].qte === 5) {
          alert("⚠️ Attention ! Il ne reste que 5 " + produits[i].nom + ". Va acheter du stock !");
        }
        if (produits[i].qte === 0) {
          alert("❌ Rupture ! Il ne reste plus de " + produits[i].nom);
        }
      } else {
        alert("Il n'y en a plus !");
      }
    });
  });

  // BOUTON + AJOUTER 1 - Quand tu reçois du nouveau stock
  document.querySelectorAll(".btn-ajout").forEach(btn => {
    btn.addEventListener("click", () => {
      const i = parseInt(btn.getAttribute("data-index"));
      produits[i].qte = produits[i].qte + 1; // On ajoute 1
      localStorage.setItem("produitsGabon", JSON.stringify(produits));
      afficherProduits();
    });
  });

  // BOUTON SUPPRIMER
  document.querySelectorAll(".btn-delete").forEach(btn => {
    btn.addEventListener("click", () => {
      const i = parseInt(btn.getAttribute("data-index"));
      if (confirm("Tu veux vraiment supprimer " + produits[i].nom + " ?")) {
        produits.splice(i, 1);
        localStorage.setItem("produitsGabon", JSON.stringify(produits));
        afficherProduits();
      }
    });
  });
}

// ---------- 4. FONCTION AJOUTER ----------
function ajouterProduit() {
  const nom = document.getElementById("nom").value.trim();
  const prix = document.getElementById("prix").value;
  const qte = parseInt(document.getElementById("qte").value);

  if (!nom || !prix || isNaN(qte)) {
    alert("Remplis les 3 cases : Nom, Prix, Quantité");
    return;
  }

  produits.push({ nom: nom, prix: prix, qte: qte });
  localStorage.setItem("produitsGabon", JSON.stringify(produits));
  afficherProduits();

  document.getElementById("nom").value = "";
  document.getElementById("prix").value = "";
  document.getElementById("qte").value = "";
}

// ---------- 5. LANCEMENT - LA CLÉ DE LA VOITURE ----------
// Sans ça, rien ne se lance !
document.addEventListener("DOMContentLoaded", () => {
  gererEssai();
  afficherProduits();

  const btnAjouter = document.getElementById("btnAjouter");
  if (btnAjouter) btnAjouter.addEventListener("click", ajouterProduit);

  const btnActiver = document.getElementById("btnActiver");
  if (btnActiver) btnActiver.addEventListener("click", activerAvecCode);
});