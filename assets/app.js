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
    btnReset: $("btn-reset"),
    resultEmpty: $("result-empty"),
    result: $("result"),
    topType: $("top-type"),
    topName: $("top-name"),
    topConf: $("top-conf"),
    topDesc: $("top-desc"),
    lowConf: $("low-conf"),
    topk: $("topk"),
    timing: $("timing"),
    classList: $("class-list"),
  };

  let model = null;
  let labels = [];
  let pendingImage = null;
  let currentUrl = null;

  function setStatus(text, kind) {
    el.statusText.textContent = text;
    el.status.className = "status" + (kind ? " " + kind : "");
  }

  async function init() {
    try {
      labels = await fetch(LABELS_URL).then((r) => r.json());
      el.classList.innerHTML = labels
        .map((l) => `<li><strong>${l.name}</strong> <span class="muted">(${l.type})</span> — ${l.desc}</li>`)
        .join("");

      if (typeof tf === "undefined") throw new Error("TensorFlow.js gagal dimuat (cek koneksi internet).");
      await tf.ready();
      model = await tf.loadGraphModel(MODEL_URL, {
        onProgress: (p) => setStatus(`Memuat model… ${Math.round(p * 100)}%`),
      });

      // Warm-up agar prediksi pertama tidak lambat.
      tf.tidy(() => model.predict(tf.zeros([1, IMG_SIZE, IMG_SIZE, 3])));
      setStatus(`Model siap (backend: ${tf.getBackend()}).`, "ok");

      if (pendingImage) classify(pendingImage);
    } catch (err) {
      console.error(err);
      setStatus("Gagal memuat model: " + err.message, "err");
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
      el.resultEmpty.textContent = "Menunggu model selesai dimuat…";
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

  function pct(p) {
    return (p * 100).toFixed(1) + "%";
  }

  function render(ranked, ms) {
    const best = ranked[0];
    const info = labels[best.i] || { name: `Kelas ${best.i}`, type: "", desc: "" };

    el.topType.textContent = info.type;
    el.topName.textContent = info.name;
    el.topConf.textContent = pct(best.p);
    el.topDesc.textContent = info.desc;
    el.lowConf.hidden = best.p >= LOW_CONF;

    el.topk.innerHTML = ranked
      .slice(0, TOP_K)
      .map(({ p, i }) => {
        const name = labels[i] ? labels[i].name : `Kelas ${i}`;
        return `<li><span>${name}</span><span class="pct">${pct(p)}</span>
          <div class="bar"><span style="width:${(p * 100).toFixed(1)}%"></span></div></li>`;
      })
      .join("");

    el.timing.textContent = `Waktu inferensi: ${ms.toFixed(0)} ms`;
    el.resultEmpty.hidden = true;
    el.result.hidden = false;
  }

  function loadFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      alert("File harus berupa gambar.");
      return;
    }
    if (currentUrl) URL.revokeObjectURL(currentUrl);
    currentUrl = URL.createObjectURL(file);

    el.preview.onload = () => classify(el.preview);
    el.preview.onerror = () => alert("Gambar tidak dapat dibaca.");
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
    el.resultEmpty.textContent = "Belum ada gambar. Unggah gambar untuk melihat hasil.";
  }

  // --- Event ---
  el.fileInput.addEventListener("change", (e) => loadFile(e.target.files[0]));
  el.btnPick.addEventListener("click", () => el.fileInput.click());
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
