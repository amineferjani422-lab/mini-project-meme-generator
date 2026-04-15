
"use strict";

const state = {
  image: null,
  textColor: "#ffffff",
  gallery: [],
};

const fileInput     = document.getElementById("fileInput");
const uploadZone    = document.getElementById("uploadZone");
const fileName      = document.getElementById("fileName");
const canvas        = document.getElementById("memeCanvas");
const ctx           = canvas.getContext("2d");
const emptyState    = document.getElementById("emptyState");
const previewDims   = document.getElementById("previewDims");
const galleryGrid   = document.getElementById("galleryGrid");
const galleryEmpty  = document.getElementById("galleryEmpty");
const galleryBadge  = document.getElementById("galleryBadge");
const shareModal    = document.getElementById("shareModal");
const toast         = document.getElementById("toast");

const topTextInput  = document.getElementById("topText");
const bottomTextInput = document.getElementById("bottomText");
const fontSizeInput = document.getElementById("fontSize");
const fontSizeVal   = document.getElementById("fontSizeVal");
const outlineInput  = document.getElementById("outlineSize");
const outlineVal    = document.getElementById("outlineVal");
const posInput      = document.getElementById("posBottom");
const posVal        = document.getElementById("posVal");
const fontFamily    = document.getElementById("fontFamily");

document.addEventListener("DOMContentLoaded", () => {
  loadGalleryFromStorage();
  bindEvents();
});

function bindEvents() {

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      switchTab(tab, btn);
    });
  });

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) loadImageFile(file);
  });

  uploadZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadZone.classList.add("dragover");
  });

  uploadZone.addEventListener("dragleave", () => {
    uploadZone.classList.remove("dragover");
  });

  uploadZone.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadZone.classList.remove("dragover");
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) loadImageFile(file);
    else showToast("Format non supporté", "error");
  });

  topTextInput.addEventListener("input", render);
  bottomTextInput.addEventListener("input", render);

  fontSizeInput.addEventListener("input", () => {
    fontSizeVal.textContent = fontSizeInput.value + "px";
    render();
  });

  outlineInput.addEventListener("input", () => {
    outlineVal.textContent = outlineInput.value + "px";
    render();
  });

  posInput.addEventListener("input", () => {
    posVal.textContent = posInput.value + "%";
    render();
  });

  fontFamily.addEventListener("change", render);

  document.querySelectorAll(".swatch").forEach(swatch => {
    swatch.addEventListener("click", () => {
      document.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
      swatch.classList.add("active");
      state.textColor = swatch.dataset.color;
      render();
    });
  });

  document.getElementById("btnDownload").addEventListener("click", downloadMeme);
  document.getElementById("btnSave").addEventListener("click", saveMeme);
  document.getElementById("btnShare").addEventListener("click", openShare);
  document.getElementById("btnReset").addEventListener("click", resetEditor);

  document.getElementById("closeModal").addEventListener("click", closeShare);
  shareModal.addEventListener("click", (e) => {
    if (e.target === shareModal) closeShare();
  });

  document.getElementById("shareFb").addEventListener("click", () => {
    window.open("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(window.location.href));
    closeShare();
  });

  document.getElementById("shareTwitter").addEventListener("click", () => {
    window.open("https://twitter.com/intent/tweet?text=" + encodeURIComponent("Regardez ce mème 😂") + "&url=" + encodeURIComponent(window.location.href));
    closeShare();
  });

  document.getElementById("shareWa").addEventListener("click", () => {
    window.open("https://wa.me/?text=" + encodeURIComponent("Regardez ce mème 😂 " + window.location.href));
    closeShare();
  });

  document.getElementById("shareCopy").addEventListener("click", () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      showToast("Lien copié !", "success");
      closeShare();
    }).catch(() => {
      showToast("Erreur de copie", "error");
    });
  });
}

function switchTab(tab, clickedBtn) {
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
  clickedBtn.classList.add("active");
  document.getElementById("tab-" + tab).classList.add("active");
  if (tab === "gallery") renderGallery();
}

function loadImageFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      state.image = img;
      emptyState.style.display = "none";
      canvas.style.display = "block";
      fileName.textContent = file.name;
      render();
      showToast("Image chargée avec succès", "success");
    };
    img.onerror = () => showToast("Impossible de charger l'image", "error");
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function render() {
  if (!state.image) return;

  const wrap = document.querySelector(".canvas-wrap");
  const maxW = wrap.clientWidth - 32;
  const maxH = Math.min(window.innerHeight * 0.65, 700);
  const scaleW = maxW / state.image.width;
  const scaleH = maxH / state.image.height;
  const scale  = Math.min(1, Math.min(scaleW, scaleH));

  canvas.width  = Math.round(state.image.width  * scale);
  canvas.height = Math.round(state.image.height * scale);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(state.image, 0, 0, canvas.width, canvas.height);

  previewDims.textContent = state.image.width + " × " + state.image.height + " px";

  const fontSize    = parseInt(fontSizeInput.value) * scale;
  const outline     = parseInt(outlineInput.value) * scale;
  const topText     = topTextInput.value.toUpperCase();
  const bottomText  = bottomTextInput.value.toUpperCase();
  const posPercent  = parseInt(posInput.value) / 100;
  const font        = fontFamily.value;

  ctx.font      = `900 ${fontSize}px ${font}`;
  ctx.textAlign = "center";
  ctx.lineJoin  = "round";
  ctx.miterLimit = 2;

  function drawText(text, y) {
    if (!text.trim()) return;
    if (outline > 0) {
      ctx.strokeStyle = "rgba(0,0,0,0.9)";
      ctx.lineWidth   = outline * 2 + 1;
      ctx.strokeText(text, canvas.width / 2, y);
    }
    ctx.fillStyle = state.textColor;
    ctx.fillText(text, canvas.width / 2, y);
  }

  drawText(topText, fontSize * 1.05);
  drawText(bottomText, canvas.height * posPercent);
}

function downloadMeme() {
  if (!state.image) {
    showToast("Uploadez une image d'abord", "error");
    return;
  }

  const exportCanvas = document.createElement("canvas");
  const exportCtx    = exportCanvas.getContext("2d");
  exportCanvas.width  = state.image.width;
  exportCanvas.height = state.image.height;

  exportCtx.drawImage(state.image, 0, 0);

  const scale      = 1;
  const fontSize   = parseInt(fontSizeInput.value) * scale;
  const outline    = parseInt(outlineInput.value);
  const topText    = topTextInput.value.toUpperCase();
  const bottomText = bottomTextInput.value.toUpperCase();
  const posPercent = parseInt(posInput.value) / 100;
  const font       = fontFamily.value;

  exportCtx.font      = `900 ${fontSize}px ${font}`;
  exportCtx.textAlign = "center";
  exportCtx.lineJoin  = "round";
  exportCtx.miterLimit = 2;

  function drawExportText(text, y) {
    if (!text.trim()) return;
    if (outline > 0) {
      exportCtx.strokeStyle = "rgba(0,0,0,0.9)";
      exportCtx.lineWidth   = outline * 2 + 1;
      exportCtx.strokeText(text, exportCanvas.width / 2, y);
    }
    exportCtx.fillStyle = state.textColor;
    exportCtx.fillText(text, exportCanvas.width / 2, y);
  }

  drawExportText(topText, fontSize * 1.05);
  drawExportText(bottomText, exportCanvas.height * posPercent);

  const link = document.createElement("a");
  link.download = "meme-" + Date.now() + ".png";
  link.href = exportCanvas.toDataURL("image/png");
  link.click();
  showToast("Mème téléchargé !", "success");
}

function saveMeme() {
  if (!state.image) {
    showToast("Uploadez une image d'abord", "error");
    return;
  }

  const exportCanvas = document.createElement("canvas");
  const exportCtx    = exportCanvas.getContext("2d");
  exportCanvas.width  = state.image.width;
  exportCanvas.height = state.image.height;
  exportCtx.drawImage(state.image, 0, 0);

  const fontSize   = parseInt(fontSizeInput.value);
  const outline    = parseInt(outlineInput.value);
  const topText    = topTextInput.value.toUpperCase();
  const bottomText = bottomTextInput.value.toUpperCase();
  const posPercent = parseInt(posInput.value) / 100;
  const font       = fontFamily.value;

  exportCtx.font      = `900 ${fontSize}px ${font}`;
  exportCtx.textAlign = "center";
  exportCtx.lineJoin  = "round";

  function drawT(text, y) {
    if (!text.trim()) return;
    if (outline > 0) {
      exportCtx.strokeStyle = "rgba(0,0,0,0.9)";
      exportCtx.lineWidth   = outline * 2 + 1;
      exportCtx.strokeText(text, exportCanvas.width / 2, y);
    }
    exportCtx.fillStyle = state.textColor;
    exportCtx.fillText(text, exportCanvas.width / 2, y);
  }

  drawT(topText, fontSize * 1.05);
  drawT(bottomText, exportCanvas.height * posPercent);

  const dataUrl = exportCanvas.toDataURL("image/png");
  state.gallery.unshift({ id: Date.now(), src: dataUrl });
  saveGalleryToStorage();
  updateBadge();
  showToast("Sauvegardé dans la galerie !", "success");
}

function renderGallery() {
  galleryGrid.innerHTML = "";

  if (state.gallery.length === 0) {
    galleryGrid.appendChild(galleryEmpty);
    return;
  }

  state.gallery.forEach((item) => {
    const div = document.createElement("div");
    div.className = "gallery-item";

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = "Mème";
    img.loading = "lazy";

    const overlay = document.createElement("div");
    overlay.className = "gallery-overlay";

    const dlBtn = document.createElement("button");
    dlBtn.textContent = "Télécharger";
    dlBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const link = document.createElement("a");
      link.download = "meme-" + item.id + ".png";
      link.href = item.src;
      link.click();
    });

    const delBtn = document.createElement("button");
    delBtn.textContent = "Supprimer";
    delBtn.className = "del-btn";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.gallery = state.gallery.filter(g => g.id !== item.id);
      saveGalleryToStorage();
      updateBadge();
      renderGallery();
      showToast("Mème supprimé", "");
    });

    overlay.appendChild(dlBtn);
    overlay.appendChild(delBtn);
    div.appendChild(img);
    div.appendChild(overlay);
    galleryGrid.appendChild(div);
  });
}

function updateBadge() {
  galleryBadge.textContent = state.gallery.length;
}

function saveGalleryToStorage() {
  try {
    localStorage.setItem("memeforge_gallery", JSON.stringify(state.gallery));
  } catch (e) {
    console.warn("LocalStorage quota exceeded — gallery not saved.");
  }
}

function loadGalleryFromStorage() {
  try {
    const raw = localStorage.getItem("memeforge_gallery");
    if (raw) {
      state.gallery = JSON.parse(raw);
      updateBadge();
    }
  } catch (e) {
    state.gallery = [];
  }
}

function resetEditor() {
  state.image = null;
  canvas.style.display = "none";
  emptyState.style.display = "flex";
  fileInput.value = "";
  fileName.textContent = "Aucun fichier sélectionné";
  topTextInput.value    = "";
  bottomTextInput.value = "";
  fontSizeInput.value   = 40;
  fontSizeVal.textContent = "40px";
  outlineInput.value    = 3;
  outlineVal.textContent = "3px";
  posInput.value        = 90;
  posVal.textContent    = "90%";
  state.textColor       = "#ffffff";
  fontFamily.value      = "Impact";
  document.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
  document.querySelector(".swatch[data-color='#ffffff']").classList.add("active");
  previewDims.textContent = "—";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  showToast("Éditeur réinitialisé", "");
}

function openShare() {
  if (!state.image) {
    showToast("Uploadez une image d'abord", "error");
    return;
  }
  shareModal.classList.add("open");
}

function closeShare() {
  shareModal.classList.remove("open");
}

let toastTimer = null;

function showToast(message, type = "") {
  toast.textContent = message;
  toast.className   = "toast show " + type;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}
