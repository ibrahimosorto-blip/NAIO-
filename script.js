// NAIO Photography Studio — JavaScript
// WhatsApp oficial de NAIO. Formato internacional, solo números.
const WHATSAPP_NUMBER = "50493674601";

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
});
