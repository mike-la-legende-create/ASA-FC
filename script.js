import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// =========================================================================
// CONFIGURATION SUPABASE (Remplacez par vos identifiants de projet Supabase)
// =========================================================================
const SUPABASE_URL = "https://fatcxanydjqffmpvcvnl.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZhdGN4YW55ZGpxZmZtcHZjdm5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5NzU0NDMsImV4cCI6MjExMjU1MTQ0M30.TIKk3GyVM2q7qkUEau7kmJ6OUnLWtw2jOuiREZw4Pt4";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// =========================================================================
// ÉTAT GLOBAL & NAVIGATION
// =========================================================================
let currentAdmin = JSON.parse(sessionStorage.getItem("asa_admin_session") || "null");

const homeButtons = document.querySelectorAll(".accueil");
const historiquesBtn = document.getElementById("historiques");
const historiquesFoot = document.getElementById("historiques-foot");
const resultatsBtn = document.getElementById("resultats");
const resultatsFoot = document.getElementById("resultats-foot");
const photosBtn = document.getElementById("photos");
const photosFoot = document.getElementById("photos-foot");
const audiosBtn = document.getElementById("audios");
const audiosFoot = document.getElementById("audios-foot");
const videosBtn = document.getElementById("videos");
const videosFoot = document.getElementById("videos-foot");
const matchsBtn = document.getElementById("matchs");
const matchsFoot = document.getElementById("matchs-foot");
const devenirMembreBtn = document.getElementById("membres");

const historique = document.getElementById("historique");
const propos = document.getElementById("propos");
const imagesASA = document.getElementById("imagesASA");
const resultat = document.getElementById("resultat");
const photo = document.getElementById("photo");
const audio = document.getElementById("audio");
const video = document.getElementById("video");
const match = document.getElementById("match");
const membre = document.getElementById("membre");
const adminDashboard = document.getElementById("admin-dashboard");

function masquerTout() {
  [historique, resultat, photo, audio, video, match, membre, propos, imagesASA, adminDashboard].forEach(
    (el) => {
      if (el) el.style.display = "none";
    }
  );
}

function afficherAccueil(e) {
  if (e) e.preventDefault();
  masquerTout();
  if (imagesASA) imagesASA.style.display = "block";
  if (propos) propos.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

homeButtons.forEach((btn) => btn.addEventListener("click", afficherAccueil));

function afficherHistorique(e) {
  e.preventDefault();
  masquerTout();
  if (historique) historique.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}
if (historiquesBtn) historiquesBtn.addEventListener("click", afficherHistorique);
if (historiquesFoot) historiquesFoot.addEventListener("click", afficherHistorique);

function afficherResultats(e) {
  e.preventDefault();
  masquerTout();
  if (resultat) resultat.style.display = "block";
  chargerResultats();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
if (resultatsBtn) resultatsBtn.addEventListener("click", afficherResultats);
if (resultatsFoot) resultatsFoot.addEventListener("click", afficherResultats);

function afficherPhotos(e) {
  e.preventDefault();
  masquerTout();
  if (photo) photo.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}
if (photosBtn) photosBtn.addEventListener("click", afficherPhotos);
if (photosFoot) photosFoot.addEventListener("click", afficherPhotos);

function afficherAudios(e) {
  e.preventDefault();
  masquerTout();
  if (audio) audio.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}
if (audiosBtn) audiosBtn.addEventListener("click", afficherAudios);
if (audiosFoot) audiosFoot.addEventListener("click", afficherAudios);

function afficherVideos(e) {
  e.preventDefault();
  masquerTout();
  if (video) video.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}
if (videosBtn) videosBtn.addEventListener("click", afficherVideos);
if (videosFoot) videosFoot.addEventListener("click", afficherVideos);

function afficherMatchs(e) {
  e.preventDefault();
  masquerTout();
  if (match) match.style.display = "block";
  chargerProchainsMatchs();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
if (matchsBtn) matchsBtn.addEventListener("click", afficherMatchs);
if (matchsFoot) matchsFoot.addEventListener("click", afficherMatchs);

if (devenirMembreBtn) {
  devenirMembreBtn.addEventListener("click", (e) => {
    e.preventDefault();
    masquerTout();
    if (membre) membre.style.display = "block";
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// =========================================================================
// 1. PERSISTANCE DES LIKES, DISLIKES ET COMMENTAIRES (SUPABASE + LOCALSTORAGE)
// =========================================================================
function getUserVotes() {
  return JSON.parse(localStorage.getItem("asa_user_votes") || "{}");
}

function saveUserVotes(votes) {
  localStorage.setItem("asa_user_votes", JSON.stringify(votes));
}

async function chargerResultats() {
  const container = document.getElementById("resultats-list");
  if (!container) return;

  const { data: resultatsData, error } = await supabase
    .from("resultats_matchs")
    .select("*, commentaires_matchs(*)")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erreur chargement résultats :", error);
    return;
  }

  const userVotes = getUserVotes();
  container.innerHTML = "";

  if (!resultatsData || resultatsData.length === 0) {
    container.innerHTML = "<p>Aucun résultat publié pour le moment.</p>";
    return;
  }

  resultatsData.forEach((item) => {
    const monVote = userVotes[item.id] || null; // 'like', 'dislike' ou null
    const commentaires = (item.commentaires_matchs || []).sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );

    const commentsHtml =
      commentaires.length === 0
        ? "Aucun commentaire pour le moment."
        : commentaires
            .map(
              (c) => `
              <div class="comment-row">
                <span>💬 <em>${escapeHtml(c.texte)}</em></span>
                ${
                  currentAdmin
                    ? `<button type="button" class="btn-delete-small" onclick="supprimerCommentaire('${c.id}')">Supprimer</button>`
                    : ""
                }
              </div>`
            )
            .join("");

    const div = document.createElement("div");
    div.className = "result-item";
    div.innerHTML = `
      <div class="result-header">
        <p style="margin:0;"><strong>${escapeHtml(item.titre)}</strong></p>
      </div>
      <div class="result-actions">
        <button type="button" class="btn-like ${monVote === "like" ? "active-vote" : ""}" onclick="gererVote('${item.id}', 'like')">
          👍 J'aime (<span class="like-count">${item.likes || 0}</span>)
        </button>
        <button type="button" class="btn-dislike ${monVote === "dislike" ? "active-vote" : ""}" onclick="gererVote('${item.id}', 'dislike')">
          👎 Je n'aime pas (<span class="dislike-count">${item.dislikes || 0}</span>)
        </button>
      </div>
      <div class="comments-section">
        <div class="comments-list">${commentsHtml}</div>
        <div class="comment-input-group">
          <input type="text" placeholder="Ajouter un commentaire..." />
          <button type="button" onclick="ajouterCommentaire(this, '${item.id}')">Envoyer</button>
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}

window.gererVote = async function (resultatId, typeVote) {
  const userVotes = getUserVotes();
  const ancienVote = userVotes[resultatId] || null;

  // Récupérer les compteurs actuels depuis Supabase
  const { data: currentRow, error: fetchError } = await supabase
    .from("resultats_matchs")
    .select("likes, dislikes")
    .eq("id", resultatId)
    .single();

  if (fetchError || !currentRow) return;

  let likes = currentRow.likes || 0;
  let dislikes = currentRow.dislikes || 0;

  if (ancienVote === typeVote) {
    // Annuler le vote existant si on reclique sur le même bouton
    if (typeVote === "like") likes = Math.max(0, likes - 1);
    if (typeVote === "dislike") dislikes = Math.max(0, dislikes - 1);
    delete userVotes[resultatId];
  } else {
    // Retirer l'ancien vote opposé s'il existait
    if (ancienVote === "like") likes = Math.max(0, likes - 1);
    if (ancienVote === "dislike") dislikes = Math.max(0, dislikes - 1);

    // Ajouter le nouveau vote
    if (typeVote === "like") likes += 1;
    if (typeVote === "dislike") dislikes += 1;
    userVotes[resultatId] = typeVote;
  }

  saveUserVotes(userVotes);

  // Sauvegarder dans Supabase pour persister après actualisation
  await supabase
    .from("resultats_matchs")
    .update({ likes, dislikes })
    .eq("id", resultatId);

  await chargerResultats();
};

window.ajouterCommentaire = async function (button, resultatId) {
  const input = button.previousElementSibling;
  const texteCommentaire = input.value.trim();
  if (!texteCommentaire) return;

  button.disabled = true;
  const { error } = await supabase
    .from("commentaires_matchs")
    .insert([{ resultat_id: resultatId, texte: texteCommentaire }]);

  button.disabled = false;
  if (!error) {
    input.value = "";
    await chargerResultats();
  }
};

// =========================================================================
// 2. FORMULAIRE DE DEMANDE D'ADHÉSION -> ENVOI VERS SUPABASE
// =========================================================================
const formAdhesion = document.getElementById("form-adhesion-membre");
if (formAdhesion) {
  formAdhesion.addEventListener("submit", async (e) => {
    e.preventDefault();
    const feedback = document.getElementById("adhesion-feedback");
    const submitBtn = document.getElementById("btn-submit-adhesion");

    const nom = document.getElementById("nom").value.trim();
    const prenom = document.getElementById("prenom").value.trim();
    const profession = document.getElementById("profession").value.trim();
    const adresse = document.getElementById("adresse").value.trim();
    const contact = document.getElementById("contact").value.trim();
    const apport = document.getElementById("apport").value.trim();
    const luTextes = formAdhesion.querySelector('input[name="lu_textes"]:checked')?.value || "non";
    const cvFile = document.getElementById("cv").files[0];

    if (cvFile && cvFile.size > 5 * 1024 * 1024) {
      afficherMessage(feedback, "Le fichier joint dépasse la limite de 5 Mo.", "error");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Envoi en cours...";

    try {
      let cvUrl = "";
      if (cvFile) {
        const fileName = `cv_${Date.now()}_${cvFile.name.replace(/\s+/g, "_")}`;
        const { error: uploadError } = await supabase.storage
          .from("asa-fichiers")
          .upload(fileName, cvFile);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("asa-fichiers")
          .getPublicUrl(fileName);
        cvUrl = publicUrlData.publicUrl;
      }

      const { error: insertError } = await supabase.from("adhesions").insert([
        {
          nom,
          prenom,
          profession,
          cv_url: cvUrl,
          adresse,
          contact,
          apport,
          lu_textes: luTextes,
          statut: "en_attente",
        },
      ]);

      if (insertError) throw insertError;

      formAdhesion.reset();
      afficherMessage(
        feedback,
        "Votre demande d'adhésion a bien été transmise à l'administrateur de l'ASA FC.",
        "success"
      );
    } catch (err) {
      console.error(err);
      afficherMessage(
        feedback,
        "Erreur lors de l'envoi : vérifiez votre connexion ou la configuration Supabase.",
        "error"
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Envoyer";
    }
  });
}

// =========================================================================
// 3. SYSTÈME COMPTE ADMINISTRATEUR (MODALE, INSCRIPTION, VALIDATION SUPABASE)
// =========================================================================
const btnAdminOpen = document.getElementById("btn-admin-open");
const adminModal = document.getElementById("admin-modal");
const adminModalClose = document.getElementById("admin-modal-close");
const adminLoginView = document.getElementById("admin-login-view");
const adminRegisterView = document.getElementById("admin-register-view");
const btnShowRegister = document.getElementById("btn-show-register");
const btnShowLogin = document.getElementById("btn-show-login");
const adminModalMsg = document.getElementById("admin-modal-msg");

function majInterfaceAdmin() {
  const label = document.getElementById("admin-nav-label");
  if (currentAdmin && currentAdmin.is_validated) {
    btnAdminOpen.classList.add("admin-connected");
    if (label) label.textContent = `ADMIN (${currentAdmin.prenom})`;
  } else {
    btnAdminOpen.classList.remove("admin-connected");
    if (label) label.textContent = "COMPTE ADMINISTRATEUR";
  }
}

if (btnAdminOpen) {
  btnAdminOpen.addEventListener("click", async (e) => {
    e.preventDefault();
    if (currentAdmin && currentAdmin.is_validated) {
      // Vérifier en temps réel dans Supabase que l'admin est toujours validé
      const { data } = await supabase
        .from("admins")
        .select("*")
        .eq("id", currentAdmin.id)
        .eq("is_validated", true)
        .single();

      if (data) {
        currentAdmin = data;
        sessionStorage.setItem("asa_admin_session", JSON.stringify(data));
        ouvrirTableauDeBordAdmin();
        return;
      } else {
        currentAdmin = null;
        sessionStorage.removeItem("asa_admin_session");
        majInterfaceAdmin();
      }
    }

    adminModalMsg.style.display = "none";
    adminLoginView.style.display = "block";
    adminRegisterView.style.display = "none";
    adminModal.classList.add("is-open");
  });
}

if (adminModalClose) {
  adminModalClose.addEventListener("click", () => adminModal.classList.remove("is-open"));
}

if (btnShowRegister) {
  btnShowRegister.addEventListener("click", () => {
    adminModalMsg.style.display = "none";
    adminLoginView.style.display = "none";
    adminRegisterView.style.display = "block";
  });
}

if (btnShowLogin) {
  btnShowLogin.addEventListener("click", () => {
    adminModalMsg.style.display = "none";
    adminRegisterView.style.display = "none";
    adminLoginView.style.display = "block";
  });
}

// Inscription d'un administrateur (enregistré avec is_validated = false)
const formAdminRegister = document.getElementById("form-admin-register");
if (formAdminRegister) {
  formAdminRegister.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nom = document.getElementById("reg-admin-nom").value.trim();
    const prenom = document.getElementById("reg-admin-prenom").value.trim();
    const contact = document.getElementById("reg-admin-contact").value.trim();
    const fonction = document.getElementById("reg-admin-fonction").value.trim();
    const identifiant = document.getElementById("reg-admin-id").value.trim();
    const motDePasse = document.getElementById("reg-admin-pwd").value;
    const signatureFile = document.getElementById("reg-admin-signature").files[0];

    try {
      let signatureUrl = "";
      if (signatureFile) {
        const sigName = `signature_${Date.now()}_${signatureFile.name.replace(/\s+/g, "_")}`;
        const { error: upErr } = await supabase.storage
          .from("asa-fichiers")
          .upload(sigName, signatureFile);
        if (upErr) throw upErr;

        const { data: pubData } = supabase.storage
          .from("asa-fichiers")
          .getPublicUrl(sigName);
        signatureUrl = pubData.publicUrl;
      }

      const { error } = await supabase.from("admins").insert([
        {
          nom,
          prenom,
          contact,
          fonction,
          identifiant,
          mot_de_passe: motDePasse,
          signature_url: signatureUrl,
          is_validated: false, // Seul Supabase pourra passer ce champ à true
        },
      ]);

      if (error) {
        if (error.code === "23505") {
          afficherMessage(adminModalMsg, "Cet identifiant est déjà utilisé.", "error");
        } else {
          throw error;
        }
        return;
      }

      formAdminRegister.reset();
      adminRegisterView.style.display = "none";
      adminLoginView.style.display = "block";
      afficherMessage(
        adminModalMsg,
        "Demande d'inscription enregistrée ! Seul l'administrateur de la base Supabase peut désormais valider votre compte avant que vous puissiez vous connecter.",
        "warning"
      );
    } catch (err) {
      console.error(err);
      afficherMessage(adminModalMsg, "Erreur lors de l'inscription administrateur.", "error");
    }
  });
}

// Connexion de l'administrateur (bloquée tant que is_validated !== true dans Supabase)
const formAdminLogin = document.getElementById("form-admin-login");
if (formAdminLogin) {
  formAdminLogin.addEventListener("submit", async (e) => {
    e.preventDefault();
    const identifiant = document.getElementById("admin-login-id").value.trim();
    const motDePasse = document.getElementById("admin-login-pwd").value;

    const { data: adminUser, error } = await supabase
      .from("admins")
      .select("*")
      .eq("identifiant", identifiant)
      .eq("mot_de_passe", motDePasse)
      .single();

    if (error || !adminUser) {
      afficherMessage(adminModalMsg, "Identifiant ou mot de passe incorrect.", "error");
      return;
    }

    if (!adminUser.is_validated) {
      afficherMessage(
        adminModalMsg,
        "Accès refusé : votre compte administrateur n'a pas encore été validé dans Supabase.",
        "warning"
      );
      return;
    }

    // Connexion réussie et validée par Supabase
    currentAdmin = adminUser;
    sessionStorage.setItem("asa_admin_session", JSON.stringify(adminUser));
    adminModal.classList.remove("is-open");
    majInterfaceAdmin();
    ouvrirTableauDeBordAdmin();
  });
}

// Déconnexion administrateur
const btnAdminLogout = document.getElementById("btn-admin-logout");
if (btnAdminLogout) {
  btnAdminLogout.addEventListener("click", () => {
    currentAdmin = null;
    sessionStorage.removeItem("asa_admin_session");
    majInterfaceAdmin();
    afficherAccueil();
  });
}

// =========================================================================
// 4. PRIVILÈGES DU TABLEAU DE BORD ADMINISTRATEUR
// =========================================================================
async function ouvrirTableauDeBordAdmin() {
  if (!currentAdmin || !currentAdmin.is_validated) return;
  masquerTout();
  adminDashboard.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });

  const infoEl = document.getElementById("admin-welcome-info");
  if (infoEl) {
    infoEl.textContent = `Connecté en tant que : ${currentAdmin.prenom} ${currentAdmin.nom} (${currentAdmin.fonction})`;
  }

  await chargerDemandesAdhesionAdmin();
  await chargerMatchsAdmin();
  await chargerModerationResultatsAdmin();
  chargerEditeursContenusAdmin();
}

// Gestion des onglets du tableau de bord
document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".admin-tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".admin-tab-pane").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    const targetPane = document.getElementById(btn.dataset.tab);
    if (targetPane) targetPane.classList.add("active");
  });
});

// A. Accepter ou Rejeter les demandes d'adhésion
async function chargerDemandesAdhesionAdmin() {
  const listEl = document.getElementById("admin-adhesions-list");
  if (!listEl) return;

  const { data, error } = await supabase
    .from("adhesions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    listEl.innerHTML = "<p>Impossible de charger les demandes.</p>";
    return;
  }

  if (data.length === 0) {
    listEl.innerHTML = "<p>Aucune demande d'adhésion pour le moment.</p>";
    return;
  }

  listEl.innerHTML = data
    .map(
      (d) => `
      <div class="adhesion-card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong>${escapeHtml(d.nom)} ${escapeHtml(d.prenom)}</strong>
          <span class="badge-statut badge-${d.statut}">${d.statut.toUpperCase()}</span>
        </div>
        <p style="margin:6px 0; font-size:14px;">
          <strong>Profession :</strong> ${escapeHtml(d.profession)} |
          <strong>Contact :</strong> ${escapeHtml(d.contact)} |
          <strong>Textes lus :</strong> ${escapeHtml(d.lu_textes)}
        </p>
        <p style="margin:6px 0; font-size:14px;"><strong>Adresse :</strong> ${escapeHtml(d.adresse)}</p>
        <p style="margin:6px 0; font-size:14px;"><strong>Apport au club :</strong> ${escapeHtml(d.apport)}</p>
        ${
          d.cv_url
            ? `<p style="margin:6px 0;"><a href="${d.cv_url}" target="_blank" style="color:var(--benin-green); font-weight:600;"><i class="fas fa-file-alt"></i> Voir le CV / Fichier joint</a></p>`
            : ""
        }
        <div class="adhesion-actions">
          <button type="button" class="btn-accept" onclick="traiterAdhesion('${d.id}', 'acceptee')">
            <i class="fas fa-check"></i> Accepter
          </button>
          <button type="button" class="btn-reject" onclick="traiterAdhesion('${d.id}', 'rejetee')">
            <i class="fas fa-times"></i> Rejeter
          </button>
        </div>
      </div>`
    )
    .join("");
}

window.traiterAdhesion = async function (id, nouveauStatut) {
  if (!currentAdmin || !currentAdmin.is_validated) return;
  await supabase.from("adhesions").update({ statut: nouveauStatut }).eq("id", id);
  await chargerDemandesAdhesionAdmin();
};

// B. Planifier les matchs à venir
const formAddMatch = document.getElementById("form-admin-add-match");
if (formAddMatch) {
  formAddMatch.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentAdmin || !currentAdmin.is_validated) return;

    const adversaire = document.getElementById("match-adversaire").value.trim();
    const date_match = document.getElementById("match-date").value;
    const heure_match = document.getElementById("match-heure").value;
    const lieu = document.getElementById("match-lieu").value.trim();

    await supabase
      .from("prochains_matchs")
      .insert([{ adversaire, date_match, heure_match, lieu }]);

    formAddMatch.reset();
    await chargerMatchsAdmin();
    await chargerProchainsMatchs();
  });
}

async function chargerProchainsMatchs() {
  const listEl = document.getElementById("prochains-matchs-list");
  if (!listEl) return;

  const { data } = await supabase
    .from("prochains_matchs")
    .select("*")
    .order("date_match", { ascending: true });

  if (!data || data.length === 0) {
    listEl.innerHTML = "<p>Aucun match pour le moment.</p>";
    return;
  }

  listEl.innerHTML = data
    .map(
      (m) => `
      <div class="match-card">
        <div>
          <strong style="color:var(--benin-green); font-size:17px;">ASA FC vs ${escapeHtml(m.adversaire)}</strong>
          <p style="margin:5px 0 0 0; font-size:14px;">
            📅 ${escapeHtml(m.date_match)} à ⏰ ${escapeHtml(m.heure_match)} — 📍 ${escapeHtml(m.lieu)}
          </p>
        </div>
      </div>`
    )
    .join("");
}

async function chargerMatchsAdmin() {
  const adminList = document.getElementById("admin-matchs-list");
  if (!adminList) return;

  const { data } = await supabase
    .from("prochains_matchs")
    .select("*")
    .order("date_match", { ascending: true });

  if (!data || data.length === 0) {
    adminList.innerHTML = "<p>Aucun match planifié.</p>";
    return;
  }

  adminList.innerHTML = data
    .map(
      (m) => `
      <div class="comment-row">
        <span><strong>ASA FC vs ${escapeHtml(m.adversaire)}</strong> (${escapeHtml(m.date_match)} - ${escapeHtml(m.heure_match)})</span>
        <button type="button" class="btn-delete-small" onclick="supprimerMatch('${m.id}')">Supprimer</button>
      </div>`
    )
    .join("");
}

window.supprimerMatch = async function (id) {
  if (!currentAdmin || !currentAdmin.is_validated) return;
  await supabase.from("prochains_matchs").delete().eq("id", id);
  await chargerMatchsAdmin();
  await chargerProchainsMatchs();
};

// C. Publier un résultat & supprimer des commentaires de match
const formAddResultat = document.getElementById("form-admin-add-resultat");
if (formAddResultat) {
  formAddResultat.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentAdmin || !currentAdmin.is_validated) return;
    const titre = document.getElementById("resultat-titre").value.trim();
    if (!titre) return;

    await supabase.from("resultats_matchs").insert([{ titre, likes: 0, dislikes: 0 }]);
    formAddResultat.reset();
    await chargerModerationResultatsAdmin();
    await chargerResultats();
  });
}

async function chargerModerationResultatsAdmin() {
  const modContainer = document.getElementById("admin-resultats-moderation");
  if (!modContainer) return;

  const { data } = await supabase
    .from("resultats_matchs")
    .select("*, commentaires_matchs(*)")
    .order("created_at", { ascending: false });

  if (!data || data.length === 0) {
    modContainer.innerHTML = "<p>Aucun résultat enregistré.</p>";
    return;
  }

  modContainer.innerHTML = data
    .map(
      (r) => `
      <div class="adhesion-card">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong>${escapeHtml(r.titre)}</strong>
          <button type="button" class="btn-delete-small" onclick="supprimerResultat('${r.id}')">Supprimer le match</button>
        </div>
        <p style="font-size:13px; color:#555;">👍 ${r.likes} | 👎 ${r.dislikes}</p>
        <div>
          ${
            (r.commentaires_matchs || []).length === 0
              ? "<em style='font-size:13px;'>Aucun commentaire.</em>"
              : r.commentaires_matchs
                  .map(
                    (c) => `
                    <div class="comment-row">
                      <span>💬 ${escapeHtml(c.texte)}</span>
                      <button type="button" class="btn-delete-small" onclick="supprimerCommentaire('${c.id}')">Supprimer</button>
                    </div>`
                  )
                  .join("")
          }
        </div>
      </div>`
    )
    .join("");
}

window.supprimerCommentaire = async function (commentId) {
  if (!currentAdmin || !currentAdmin.is_validated) return;
  await supabase.from("commentaires_matchs").delete().eq("id", commentId);
  await chargerModerationResultatsAdmin();
  await chargerResultats();
};

window.supprimerResultat = async function (resultatId) {
  if (!currentAdmin || !currentAdmin.is_validated) return;
  await supabase.from("resultats_matchs").delete().eq("id", resultatId);
  await chargerModerationResultatsAdmin();
  await chargerResultats();
};

// D. Modifier le contenu du site à volonté (Accueil & Historique)
function chargerEditeursContenusAdmin() {
  const proposEl = document.getElementById("propos-dynamic-content");
  const histEl = document.getElementById("historique-dynamic-content");
  const editPropos = document.getElementById("edit-propos-html");
  const editHist = document.getElementById("edit-historique-html");

  if (proposEl && editPropos) editPropos.value = proposEl.innerHTML.trim();
  if (histEl && editHist) editHist.value = histEl.innerHTML.trim();
}

const btnSavePropos = document.getElementById("btn-save-propos");
if (btnSavePropos) {
  btnSavePropos.addEventListener("click", async () => {
    if (!currentAdmin || !currentAdmin.is_validated) return;
    const html = document.getElementById("edit-propos-html").value;
    await supabase.from("contenus_site").upsert({ cle: "propos", contenu: html });
    document.getElementById("propos-dynamic-content").innerHTML = html;
    alert("Contenu de l'accueil mis à jour !");
  });
}

const btnSaveHistorique = document.getElementById("btn-save-historique");
if (btnSaveHistorique) {
  btnSaveHistorique.addEventListener("click", async () => {
    if (!currentAdmin || !currentAdmin.is_validated) return;
    const html = document.getElementById("edit-historique-html").value;
    await supabase.from("contenus_site").upsert({ cle: "historique", contenu: html });
    document.getElementById("historique-dynamic-content").innerHTML = html;
    alert("Contenu de l'historique mis à jour !");
  });
}

async function chargerContenusPersonnalises() {
  const { data } = await supabase.from("contenus_site").select("*");
  if (!data) return;
  data.forEach((row) => {
    if (row.cle === "propos" && document.getElementById("propos-dynamic-content")) {
      document.getElementById("propos-dynamic-content").innerHTML = row.contenu;
    }
    if (row.cle === "historique" && document.getElementById("historique-dynamic-content")) {
      document.getElementById("historique-dynamic-content").innerHTML = row.contenu;
    }
  });
}

// =========================================================================
// UTILITAIRES & MENU RESPONSIVE MOBILE
// =========================================================================
function afficherMessage(element, texte, type) {
  if (!element) return;
  element.textContent = texte;
  element.className = `admin-status-msg ${type}`;
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
const mainNavigation = document.getElementById("main-navigation");

if (mobileMenuToggle && mainNavigation) {
  const menuIcon = mobileMenuToggle.querySelector("i");

  function fermerMenuMobile() {
    mainNavigation.classList.remove("is-open");
    mobileMenuToggle.setAttribute("aria-expanded", "false");
    mobileMenuToggle.setAttribute("aria-label", "Ouvrir le menu");
    if (menuIcon) {
      menuIcon.classList.remove("fa-times");
      menuIcon.classList.add("fa-bars");
    }
    mainNavigation.querySelectorAll(".nav-item-dropdown.is-open").forEach((item) => {
      item.classList.remove("is-open");
      const trigger = item.querySelector(":scope > span");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    });
  }

  mobileMenuToggle.addEventListener("click", () => {
    const menuOuvert = mainNavigation.classList.toggle("is-open");
    mobileMenuToggle.setAttribute("aria-expanded", String(menuOuvert));
    if (menuIcon) {
      menuIcon.classList.toggle("fa-bars", !menuOuvert);
      menuIcon.classList.toggle("fa-times", menuOuvert);
    }
  });

  mainNavigation.querySelectorAll(".nav-item-dropdown > span").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const parent = trigger.parentElement;
      const ouvert = parent.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", String(ouvert));
    });
  });

  mainNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", fermerMenuMobile);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      fermerMenuMobile();
      if (adminModal) adminModal.classList.remove("is-open");
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) fermerMenuMobile();
  });
}

// Initialisation au chargement de la page
majInterfaceAdmin();
chargerContenusPersonnalises();
chargerResultats();
chargerProchainsMatchs();
