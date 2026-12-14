// NAIO Photography Studio — JavaScript
// WhatsApp oficial de NAIO. Formato internacional, solo números.
let WHATSAPP_NUMBER = "50493674601";

document.addEventListener("DOMContentLoaded", () => {
  // Menú móvil
  const menuButton = document.getElementById("menuButton");
  const navLinks = document.getElementById("navLinks");

  menuButton?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.textContent = isOpen ? "×" : "☰";
    menuButton.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
  });

  navLinks?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("active");
      menuButton?.setAttribute("aria-expanded", "false");
      if (menuButton) {
        menuButton.textContent = "☰";
        menuButton.setAttribute("aria-label", "Abrir menú");
      }
    });
  });

  // Año automático
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Animaciones al entrar en pantalla
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealElements.forEach(element => observer.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add("visible"));
  }

  // Galería ampliable
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const closeButton = document.getElementById("closeLightbox");

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
  }

  document.querySelectorAll(".gallery-item").forEach(item => {
    item.addEventListener("click", () => {
      const image = item.querySelector("img");
      lightboxImage.src = item.dataset.full || image.src;
      lightboxImage.alt = image.alt;
      lightbox.hidden = false;
      closeButton?.focus();
    });
  });

  closeButton?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", event => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeLightbox();
  });

  // Enlaces de WhatsApp: el número se configura una sola vez arriba.
  document.querySelectorAll("[data-whatsapp]").forEach(link => {
    link.href = `https://wa.me/${WHATSAPP_NUMBER}`;
  });

  // Formulario: prepara mensaje y lo abre en WhatsApp.
  const bookingForm = document.getElementById("bookingForm");
  bookingForm?.addEventListener("submit", event => {
    event.preventDefault();

    const form = new FormData(bookingForm);
    const details = [
      "Hola NAIO Photography Studio. Quiero solicitar una reservación.",
      "",
      `Nombre: ${form.get("name")}`,
      `Teléfono: ${form.get("phone")}`,
      `Servicio: ${form.get("service")}`,
      `Fecha preferida: ${form.get("date") || "Por definir"}`,
      `Detalles: ${form.get("message") || "Sin comentarios"}`
    ].join("\n");

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(details)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });

  // Contenido editable: se publica desde content/site.json.
  fetch("/content/site.json", { cache: "no-store" })
    .then(response => response.ok ? response.json() : Promise.reject(new Error("No se pudo cargar el contenido")))
    .then(data => {
      const heroTitle = document.getElementById("editableHeroTitle");
      if (heroTitle && data.hero?.title) heroTitle.textContent = data.hero.title;
      const heroDescription = document.getElementById("editableHeroDescription");
      if (heroDescription && data.hero?.description) heroDescription.textContent = data.hero.description;

      const aboutTitle = document.getElementById("editableAboutTitle");
      if (aboutTitle && data.about?.title) aboutTitle.textContent = data.about.title;
      (data.about?.paragraphs || []).forEach((paragraph, index) => {
        const element = document.querySelector(`[data-about-paragraph="${index}"]`);
        if (element) element.textContent = paragraph;
      });

      (data.owners || []).forEach((owner, index) => {
        const name = document.querySelector(`[data-owner-name="${index}"]`);
        const description = document.querySelector(`[data-owner-description="${index}"]`);
        if (name) name.textContent = owner.name || "";
        if (description) description.textContent = owner.description || "";
      });

      const servicesGrid = document.getElementById("editableServices");
      if (servicesGrid && Array.isArray(data.services)) {
        servicesGrid.replaceChildren();
        data.services.forEach((service, index) => {
          const card = document.createElement("article");
          card.className = "service-card reveal";
          const number = document.createElement("span");
          number.className = "service-number";
          number.textContent = String(index + 1).padStart(2, "0");
          const title = document.createElement("h3");
          title.textContent = service.title || "";
          const description = document.createElement("p");
          description.textContent = service.description || "";
          card.append(number, title, description);
          servicesGrid.append(card);
          if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(entries => {
              entries.forEach(entry => {
                if (entry.isIntersecting) {
                  entry.target.classList.add("visible");
                  observer.unobserve(entry.target);
                }
              });
            }, { threshold: 0.12 });
            observer.observe(card);
          } else {
            card.classList.add("visible");
          }
        });
      }

      if (data.contact?.whatsapp) WHATSAPP_NUMBER = data.contact.whatsapp;
      document.querySelectorAll("[data-whatsapp]").forEach(link => {
        link.href = `https://wa.me/${WHATSAPP_NUMBER}`;
      });
      const instagram = document.querySelector('.social-links a[href*="instagram.com"]');
      const facebook = document.querySelector('.social-links a[href*="facebook.com"]');
      if (instagram && data.contact?.instagram) instagram.href = data.contact.instagram;
      if (facebook && data.contact?.facebook) facebook.href = data.contact.facebook;
    })
    .catch(error => console.warn("NAIO content:", error.message));

});
