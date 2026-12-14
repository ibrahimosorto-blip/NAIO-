// NAIO Photography Studio — JavaScript
let WHATSAPP_NUMBER="50493674601";
document.addEventListener("DOMContentLoaded",()=>{
 const menuButton=document.getElementById("menuButton"),navLinks=document.getElementById("navLinks");
 menuButton?.addEventListener("click",()=>{const open=navLinks.classList.toggle("active");menuButton.setAttribute("aria-expanded",String(open));menuButton.textContent=open?"×":"☰";});
 navLinks?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{navLinks.classList.remove("active");menuButton?.setAttribute("aria-expanded","false");if(menuButton)menuButton.textContent="☰";}));
 const year=document.getElementById("year");if(year)year.textContent=new Date().getFullYear();
 const observer="IntersectionObserver"in window?new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target);}}),{threshold:.12}):null;
 document.querySelectorAll(".reveal").forEach(el=>observer?observer.observe(el):el.classList.add("visible"));
 const lightbox=document.getElementById("lightbox"),lightboxImage=document.getElementById("lightboxImage");
 function closeLightbox(){if(lightbox){lightbox.hidden=true;lightboxImage.removeAttribute("src");}}
 document.getElementById("closeLightbox")?.addEventListener("click",closeLightbox);
 lightbox?.addEventListener("click",e=>{if(e.target===lightbox)closeLightbox();});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")closeLightbox();});
 function attachGallery(){document.querySelectorAll(".gallery-item").forEach(item=>item.addEventListener("click",()=>{const img=item.querySelector("img");lightboxImage.src=item.dataset.full||img.src;lightboxImage.alt=img.alt;lightbox.hidden=false;}));}
 document.querySelectorAll("[data-whatsapp]").forEach(a=>a.href=`https://wa.me/${WHATSAPP_NUMBER}`);
 document.getElementById("bookingForm")?.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget);const msg=["Hola NAIO Photography Studio. Quiero solicitar una reservación.","",`Nombre: ${f.get("name")}`,`Teléfono: ${f.get("phone")}`,`Servicio: ${f.get("service")}`,`Fecha preferida: ${f.get("date")||"Por definir"}`,`Detalles: ${f.get("message")||"Sin comentarios"}`].join("\n");window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank","noopener,noreferrer");});
 fetch("/content/site.json",{cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject(new Error("No se pudo cargar el contenido"))).then(data=>{
 const put=(id,value)=>{const el=document.getElementById(id);if(el&&value)el.textContent=value;};
 put("editableHeroTitle",data.hero?.title);put("editableHeroDescription",data.hero?.description);put("editableAboutTitle",data.about?.title);const heroImg=document.getElementById("editableHeroImage");if(heroImg&&data.hero?.image)heroImg.src=data.hero.image;const aboutImg=document.getElementById("editableAboutImage");if(aboutImg&&data.about?.image)aboutImg.src=data.about.image;
 (data.about?.paragraphs||[]).forEach((p,i)=>{const el=document.querySelector(`[data-about-paragraph="${i}"]`);if(el)el.textContent=p;});
 (data.owners||[]).forEach((o,i)=>{const n=document.querySelector(`[data-owner-name="${i}"]`),d=document.querySelector(`[data-owner-description="${i}"]`),img=document.querySelector(`[data-owner-image="${i}"]`);if(n)n.textContent=o.name||"";if(d)d.textContent=o.description||"";if(img&&o.image)img.src=o.image;});
 const services=document.getElementById("editableServices");if(services&&Array.isArray(data.services)){services.replaceChildren();data.services.forEach((s,i)=>{const card=document.createElement("article");card.className="service-card reveal";const num=document.createElement("span");num.className="service-number";num.textContent=String(i+1).padStart(2,"0");const h=document.createElement("h3");h.textContent=s.title||"";const p=document.createElement("p");p.textContent=s.description||"";card.append(num,h,p);services.append(card);if(observer)observer.observe(card);else card.classList.add("visible");});}
 const gallery=document.querySelector(".gallery");if(gallery&&Array.isArray(data.gallery)){gallery.replaceChildren();gallery.classList.add("gallery-carousel");data.gallery.forEach(item=>{const button=document.createElement("button");button.type="button";button.className="gallery-item reveal";button.dataset.full=item.image;button.setAttribute("aria-label","Ampliar "+(item.title||"fotografía"));const img=document.createElement("img");img.src=item.image;img.alt=item.title||"Fotografía NAIO";const caption=document.createElement("span");caption.textContent=item.title||item.category||"NAIO";button.append(img,caption);gallery.append(button);if(observer)observer.observe(button);else button.classList.add("visible");});attachGallery();}
 if(data.contact?.whatsapp)WHATSAPP_NUMBER=data.contact.whatsapp;document.querySelectorAll("[data-whatsapp]").forEach(a=>a.href=`https://wa.me/${WHATSAPP_NUMBER}`);
 const ig=document.querySelector('.social-links a[href*="instagram.com"]'),fb=document.querySelector('.social-links a[href*="facebook.com"]');if(ig&&data.contact?.instagram)ig.href=data.contact.instagram;if(fb&&data.contact?.facebook)fb.href=data.contact.facebook;
 }).catch(error=>console.warn("NAIO content:",error.message));
 attachGallery();
});