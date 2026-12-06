(() => {
  "use strict";

  const MODEL_URL = "tfjs_model/model.json";
  const LABELS_URL = "assets/labels.json";
  const IMG_SIZE = 224;
  const TOP_K = 5;
  const LOW_CONF = 0.5;

  const $ = (id) => document.getElementById(id);
  const el = {
    status: $("model-status"),
    statusText: $("model-status-text"),
    dropzone: $("dropzone"),
    fileInput: $("file-input"),
    preview: $("preview"),
    hint: $("dropzone-hint"),
    btnPick: $("btn-pick"),
    btnHero: $("btn-hero"),
    btnReset: $("btn-reset"),
    resultEmpty: $("result-empty"),
    result: $("result"),
    specNo: $("spec-no"),
    specDate: $("spec-date"),
    topType: $("top-type"),
    topName: $("top-name"),
    topAgent: $("top-agent"),
    topConf: $("top-conf"),
    topDesc: $("top-desc"),
    lowConf: $("low-conf"),
    topk: $("topk"),
    timing: $("timing"),
    classList: $("class-list"),
    tool: $("alat"),
  };

  const pctFmt = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  let model = null;
  let labels = [];
  let pendingImage = null;
  let currentUrl = null;
  let specimenCount = 0;

  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pct = (p) => pctFmt.format(p * 100) + "%";

  function setStatus(text, kind) {
    el.statusText.textContent = text;
    el.status.className = "status" + (kind ? " " + kind : "");
  }

  function renderClassList() {
    el.classList.innerHTML = labels
      .map(
        (l) => `<li>
          <span class="c-name">${escapeHtml(l.name)}</span>
          <span class="c-agent">${escapeHtml(l.agent || l.desc)}</span>
          <span class="c-type">${escapeHtml(l.type)}</span>
        </li>`
      )
      .join("");
  }

  async function init() {
    try {
      labels = await fetch(LABELS_URL).then((r) => r.json());
      renderClassList();

      if (typeof tf === "undefined") throw new Error("TensorFlow.js tidak termuat, periksa koneksi internet");
      await tf.ready();
      model = await tf.loadGraphModel(MODEL_URL, {
        onProgress: (p) => setStatus(`Memuat model ${Math.round(p * 100)}%`),
      });

      // Warm-up agar prediksi pertama tidak lambat.
      tf.tidy(() => model.predict(tf.zeros([1, IMG_SIZE, IMG_SIZE, 3])));
      setStatus(`Model siap · ${tf.getBackend().toUpperCase()}`, "ok");

      if (pendingImage) classify(pendingImage);
    } catch (err) {
      console.error(err);
      setStatus("Model gagal dimuat. " + err.message, "err");
    }
  }

  // Sama dengan preprocessing saat training:
  // resize ke 224x224 (tanpa crop) lalu mobilenet_v2.preprocess_input -> x / 127.5 - 1.
  function preprocess(img) {
    return tf.tidy(() =>
      tf.browser
        .fromPixels(img)
        .resizeBilinear([IMG_SIZE, IMG_SIZE])
        .toFloat()
        .div(127.5)
        .sub(1)
        .expandDims(0)
    );
  }

  async function classify(img) {
    if (!model) {
      pendingImage = img;
      return;
    }
    pendingImage = null;

    const t0 = performance.now();
    const input = preprocess(img);
    const output = model.predict(input);
    const probs = await output.data();
    input.dispose();
    output.dispose();
    const ms = performance.now() - t0;

    const ranked = Array.from(probs)
      .map((p, i) => ({ p, i }))
      .sort((a, b) => b.p - a.p);
    render(ranked, ms);
  }

  function render(ranked, ms) {
    const best = ranked[0];
    const info = labels[best.i] || { name: `Kelas ${best.i}`, agent: "", type: "", desc: "" };

    specimenCount += 1;
    el.specNo.textContent = "No. " + String(specimenCount).padStart(4, "0");
    el.specDate.textContent = dateFmt.format(new Date());
    el.timing.textContent = `${Math.round(ms)} ms di perangkat`;

    el.topType.textContent = info.type;
    el.topType.dataset.type = info.type;
    el.topName.textContent = info.name;
    el.topAgent.textContent = info.agent;
    el.topAgent.hidden = !info.agent;
    el.topConf.textContent = pct(best.p);
    el.topDesc.textContent = info.desc;
    el.lowConf.hidden = best.p >= LOW_CONF;

    el.topk.innerHTML = ranked
      .slice(0, TOP_K)
      .map(({ p, i }) => {
        const name = labels[i] ? labels[i].name : `Kelas ${i}`;
        return `<li><span>${escapeHtml(name)}</span><span class="pct">${pct(p)}</span>
          <span class="bar"><span style="transform:scaleX(0)" data-v="${p}"></span></span></li>`;
      })
      .join("");
    requestAnimationFrame(() =>
      el.topk.querySelectorAll("[data-v]").forEach((b) => (b.style.transform = `scaleX(${b.dataset.v})`))
    );

    el.resultEmpty.hidden = true;
    el.result.hidden = false;
  }

  function loadFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      alert("File harus berupa gambar (JPG, PNG, atau WebP)");
      return;
    }
    if (currentUrl) URL.revokeObjectURL(currentUrl);
    currentUrl = URL.createObjectURL(file);

    el.preview.onload = () => classify(el.preview);
    el.preview.onerror = () => alert("Gambar tidak dapat dibaca");
    el.preview.src = currentUrl;
    el.preview.hidden = false;
    el.hint.hidden = true;
    el.btnReset.hidden = false;
  }

  function reset() {
    if (currentUrl) URL.revokeObjectURL(currentUrl);
    currentUrl = null;
    pendingImage = null;
    el.preview.removeAttribute("src");
    el.preview.hidden = true;
    el.hint.hidden = false;
    el.btnReset.hidden = true;
    el.fileInput.value = "";
    el.result.hidden = true;
    el.resultEmpty.hidden = false;
    el.specNo.textContent = "No. ----";
  }

  // --- Event ---
  el.fileInput.addEventListener("change", (e) => loadFile(e.target.files[0]));
  el.btnPick.addEventListener("click", () => el.fileInput.click());
  el.btnHero.addEventListener("click", () => {
    el.tool.scrollIntoView({ behavior: "smooth", block: "start" });
    el.fileInput.click();
  });
  el.btnReset.addEventListener("click", reset);
  el.dropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      el.fileInput.click();
    }
  });

  ["dragenter", "dragover"].forEach((ev) =>
    el.dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      el.dropzone.classList.add("drag");
    })
  );
  ["dragleave", "drop"].forEach((ev) =>
    el.dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      el.dropzone.classList.remove("drag");
    })
  );
  el.dropzone.addEventListener("drop", (e) => loadFile(e.dataTransfer.files[0]));

  window.addEventListener("paste", (e) => {
    const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith("image/"));
    if (item) loadFile(item.getAsFile());
  });

  init();
})();
