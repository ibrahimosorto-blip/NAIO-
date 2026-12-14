const $ = (name) => document.querySelector(`[name="${name}"]`);
const statusEl = document.getElementById("status");
const saveMessage = document.getElementById("saveMessage");
const saveButton = document.getElementById("saveButton");
let currentContent = null;

function setStatus(message, state = "") {
  statusEl.textContent = message;
  statusEl.className = `status ${state}`;
}

function setFields(data) {
  $("heroEyebrow").value = data.hero?.eyebrow || "";
  $("heroTitle").value = data.hero?.title || "";
  $("heroDescription").value = data.hero?.description || "";
  $("aboutTitle").value = data.about?.title || "";
  $("aboutP1").value = data.about?.paragraphs?.[0] || "";
  $("aboutP2").value = data.about?.paragraphs?.[1] || "";
  $("aboutP3").value = data.about?.paragraphs?.[2] || "";
  $("owner1Name").value = data.owners?.[0]?.name || "";
  $("owner1Description").value = data.owners?.[0]?.description || "";
  $("owner2Name").value = data.owners?.[1]?.name || "";
  $("owner2Description").value = data.owners?.[1]?.description || "";
  $("whatsapp").value = data.contact?.whatsapp || "";
  $("instagram").value = data.contact?.instagram || "";
  $("facebook").value = data.contact?.facebook || "";

  const holder = document.getElementById("servicesEditor");
  holder.replaceChildren();
  (data.services || []).forEach((service, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = "service-row";
    const heading = document.createElement("strong");
    heading.textContent = `Servicio ${index + 1}`;
    const title = document.createElement("label");
    title.textContent = "Nombre del servicio";
    const titleInput = document.createElement("input");
    titleInput.dataset.serviceTitle = index;
    titleInput.maxLength = 100;
    titleInput.value = service.title || "";
    title.append(titleInput);
    const description = document.createElement("label");
    description.textContent = "Descripción";
    const descInput = document.createElement("textarea");
    descInput.dataset.serviceDescription = index;
    descInput.rows = 3;
    descInput.maxLength = 500;
    descInput.value = service.description || "";
    description.append(descInput);
    wrapper.append(heading, title, description);
    holder.append(wrapper);
  });
}

function readFields() {
  const data = structuredClone(currentContent);
  data.hero = { eyebrow: $("heroEyebrow").value.trim(), title: $("heroTitle").value.trim(), description: $("heroDescription").value.trim() };
  data.about = { eyebrow: data.about?.eyebrow || "02 / Nuestra identidad", title: $("aboutTitle").value.trim(), paragraphs: [$("aboutP1").value.trim(), $("aboutP2").value.trim(), $("aboutP3").value.trim()] };
  data.owners = [
    { name: $("owner1Name").value.trim(), description: $("owner1Description").value.trim() },
    { name: $("owner2Name").value.trim(), description: $("owner2Description").value.trim() }
  ];
  data.services = (data.services || []).map((service, index) => ({
    title: document.querySelector(`[data-service-title="${index}"]`).value.trim(),
    description: document.querySelector(`[data-service-description="${index}"]`).value.trim()
  }));
  data.contact = { whatsapp: $("whatsapp").value.replace(/\D/g, ""), instagram: $("instagram").value.trim(), facebook: $("facebook").value.trim() };
  return data;
}

async function loadContent() {
  setStatus("Cargando contenido…");
  try {
    const response = await fetch("/api/content", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "No se pudo cargar el contenido.");
    currentContent = data;
    setFields(data);
    setStatus("Conectado", "ok");
    saveMessage.textContent = "Contenido cargado. Puedes comenzar a editar.";
  } catch (error) {
    setStatus("Sin conexión", "error");
    saveMessage.textContent = error.message;
  }
}

document.getElementById("contentForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentContent) return;
  saveButton.disabled = true;
  saveButton.textContent = "Guardando…";
  saveMessage.textContent = "Enviando cambios a GitHub…";
  try {
    const updated = readFields();
    const response = await fetch("/api/content", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(updated)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "No se pudieron guardar los cambios.");
    currentContent = updated;
    setStatus("Guardado", "ok");
    saveMessage.textContent = result.message || "Cambios guardados correctamente.";
  } catch (error) {
    setStatus("Error al guardar", "error");
    saveMessage.textContent = error.message;
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = "Guardar cambios";
  }
});

document.getElementById("reload").addEventListener("click", loadContent);
loadContent();
