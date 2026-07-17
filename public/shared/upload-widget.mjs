// Widget de upload/preview compartilhado entre todas as páginas de
// imagem/PDF (issues #4 e #5) — DOM wiring, sem lógica de negócio.
// Contrato de DOM: a página precisa ter #dropZone (com .drop-main dentro),
// #dropHint, #fileInput, #submitBtn, #result, #resultInner e #preview.
export function createUploadWidget({
  endpoint,
  fileField,
  accept,
  multiple = false,
  max = 1,
  fields = [],
  pdfOutput = false,
  renderJson,
}) {
  const dropZone = document.getElementById("dropZone");
  const dropMain = dropZone.querySelector(".drop-main");
  const fileInput = document.getElementById("fileInput");
  const submitBtn = document.getElementById("submitBtn");
  const result = document.getElementById("result");
  const resultInner = document.getElementById("resultInner");
  const preview = document.getElementById("preview");

  const DROP_PLACEHOLDER = dropMain.innerHTML;
  const IDLE_BTN_HTML = submitBtn.innerHTML;
  const SPINNER_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="animation:spin 0.8s linear infinite"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`;

  let files = [];

  fileInput.accept = accept;
  fileInput.multiple = multiple;
  dropZone.classList.toggle("pdf", accept === "application/pdf");
  submitBtn.classList.toggle("pdf-btn", pdfOutput);

  function setFiles(list) {
    if (!list.length) return;
    if (list.length > max) {
      alert(`Maximum ${max} file${max > 1 ? "s" : ""} allowed.`);
      return;
    }
    files = list;
    dropMain.innerHTML = list.length === 1
      ? `<strong>${list[0].name}</strong>`
      : `<strong>${list.length} files selected</strong>`;
    dropZone.classList.add("has-file");
    submitBtn.disabled = false;
  }

  function resetFiles() {
    files = [];
    fileInput.value = "";
    dropMain.innerHTML = DROP_PLACEHOLDER;
    dropZone.classList.remove("has-file");
    submitBtn.disabled = true;
  }

  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") fileInput.click(); });
  dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("over"); });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("over"));
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("over");
    setFiles([...e.dataTransfer.files]);
  });
  fileInput.addEventListener("change", () => setFiles([...fileInput.files]));

  submitBtn.addEventListener("click", async () => {
    if (!files.length) return;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `${SPINNER_ICON} Processing…`;
    result.style.display = "none";
    preview.style.display = "none";

    const fd = new FormData();
    if (multiple) files.forEach((f) => fd.append(fileField, f));
    else fd.append(fileField, files[0]);
    fields.forEach(({ id, name }) => fd.append(name, document.getElementById(id).value));

    try {
      const res = await fetch(endpoint, { method: "POST", body: fd });
      const ct = res.headers.get("Content-Type") ?? "";
      if (!res.ok) {
        const j = await res.json().catch(() => ({ error: "Server error" }));
        throw new Error(j.error);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      if (ct.startsWith("image/")) {
        const ext = ct.split("/")[1];
        const name = files[0].name.replace(/\.[^.]+$/, `.${ext}`);
        resultInner.className = "result-inner success";
        resultInner.innerHTML = `✓ Done — <a href="${url}" download="${name}">Download ${name}</a>`;
        preview.src = url;
        preview.style.display = "block";
      } else if (ct === "application/pdf") {
        resultInner.className = "result-inner success" + (pdfOutput ? " pdf" : "");
        resultInner.innerHTML = `✓ Done — <a href="${url}" download="result.pdf">Download PDF</a>`;
      } else if (ct === "application/zip") {
        resultInner.className = "result-inner success" + (pdfOutput ? " pdf" : "");
        resultInner.innerHTML = `✓ Done — <a href="${url}" download="result.zip">Download ZIP</a>`;
      } else {
        const json = JSON.parse(await blob.text());
        resultInner.className = "result-inner success";
        resultInner.innerHTML = renderJson ? renderJson(json) : JSON.stringify(json);
      }
    } catch (e) {
      resultInner.className = "result-inner error";
      resultInner.textContent = `Error: ${e.message}`;
    }

    result.style.display = "block";
    submitBtn.disabled = false;
    submitBtn.innerHTML = IDLE_BTN_HTML;
  });

  return { resetFiles };
}
