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
 const put=(id,value)=>{const el=document.getElementById(id);if(el&&value)el.textContent=value;};const setImage=(el,path)=>{if(!el||!path)return;const fallback=el.getAttribute("src");el.onerror=()=>{el.onerror=null;if(fallback)el.src=fallback;};el.src=path;};
 put("editableHeroTitle",data.hero?.title);put("editableHeroDescription",data.hero?.description);put("editableAboutTitle",data.about?.title);const heroImg=document.getElementById("editableHeroImage");if(heroImg&&data.hero?.image)setImage(heroImg,data.hero.image);const aboutImg=document.getElementById("editableAboutImage");if(aboutImg&&data.about?.image)setImage(aboutImg,data.about.image);
 (data.about?.paragraphs||[]).forEach((p,i)=>{const el=document.querySelector(`[data-about-paragraph="${i}"]`);if(el)el.textContent=p;});
 (data.owners||[]).forEach((o,i)=>{const n=document.querySelector(`[data-owner-name="${i}"]`),d=document.querySelector(`[data-owner-description="${i}"]`),img=document.querySelector(`[data-owner-image="${i}"]`);if(n)n.textContent=o.name||"";if(d)d.textContent=o.description||"";if(img&&o.image)setImage(img,o.image);});
 const services=document.getElementById("editableServices");if(services&&Array.isArray(data.services)){services.replaceChildren();data.services.forEach((s,i)=>{const card=document.createElement("article");card.className="service-card reveal";const num=document.createElement("span");num.className="service-number";num.textContent=String(i+1).padStart(2,"0");const h=document.createElement("h3");h.textContent=s.title||"";const p=document.createElement("p");p.textContent=s.description||"";card.append(num,h,p);services.append(card);if(observer)observer.observe(card);else card.classList.add("visible");});}
 const gallery=document.querySelector(".gallery");if(gallery&&Array.isArray(data.gallery)){
 gallery.replaceChildren();gallery.classList.add("gallery-organized");
 const normalizeCategory=value=>{const raw=(value||"Otros").trim();const key=raw.toLowerCase();const aliases={"retratos":"Portraits","portrait":"Portraits","portraits":"Portraits","bodas":"Weddings","wedding":"Weddings","weddings":"Weddings","eventos":"Events","event":"Events","events":"Events","celebraciones":"Celebrations","celebration":"Celebrations","celebrations":"Celebrations","newborn":"Newborn","creative":"Creative"};return aliases[key]||raw;};
 const groups=new Map();
 data.gallery.forEach(item=>{const category=normalizeCategory(item.title||item.category);if(!groups.has(category))groups.set(category,[]);groups.get(category).push(item);});
 const order=["Newborn","Portraits","Weddings","Events","Celebrations","Creative"];
 [...groups.keys()].sort((a,b)=>{const ai=order.indexOf(a),bi=order.indexOf(b);return (ai<0?99:ai)-(bi<0?99:bi);}).forEach((category,groupIndex)=>{
  const items=groups.get(category),section=document.createElement("section");section.className="gallery-category";
  const heading=document.createElement("div");heading.className="gallery-category-heading";
  const titleWrap=document.createElement("div"),eyebrow=document.createElement("p");eyebrow.className="gallery-category-eyebrow";eyebrow.textContent="NAIO PORTFOLIO · "+String(groupIndex+1).padStart(2,"0");
  const title=document.createElement("h3");title.className="gallery-category-title";title.textContent=category;
  titleWrap.append(eyebrow,title);
  const count=document.createElement("span");count.className="gallery-category-count";
  const total=items.reduce((sum,item)=>sum+(Array.isArray(item.images)&&item.images.length?item.images.length:(item.image?1:0)),0);
  count.textContent=String(total).padStart(2,"0")+" "+(total===1?"FOTOGRAFÍA":"FOTOGRAFÍAS");
  heading.append(titleWrap,count);
  const track=document.createElement("div");track.className="gallery-category-track";
  items.forEach(item=>{
   const imageList=Array.isArray(item.images)&&item.images.length?item.images:(item.image?[item.image]:[]);
   imageList.forEach((imagePath,imageIndex)=>{
    const button=document.createElement("button");button.type="button";button.className="gallery-item reveal";button.dataset.full=imagePath;button.setAttribute("aria-label","Ampliar "+(item.title||category)+" "+(imageIndex+1));
    const img=document.createElement("img");const resolvedImage=/^(https?:|data:|blob:)/i.test(imagePath)?imagePath:"https://naiophotography.com/"+String(imagePath).replace(/^\/+|^\.\//g,"");img.src=resolvedImage;img.alt=(item.title||category)+" "+(imageIndex+1);img.loading="lazy";img.onerror=()=>{if(!img.dataset.naioRetry){img.dataset.naioRetry="1";const retry=new URL(resolvedImage);retry.searchParams.set("__naio_retry",String(Date.now()));img.src=retry.href;}};
    const caption=document.createElement("span");caption.textContent=imageList.length>1?(item.title||category)+" · "+String(imageIndex+1).padStart(2,"0"):(item.title||category);button.append(img,caption);track.append(button);
    if(observer)observer.observe(button);else button.classList.add("visible");
   });
  });
  section.append(heading,track);gallery.append(section);
 });
 attachGallery();
}
 put("editableExperienceTitle",data.experience?.title);const experienceEyebrow=document.querySelector("#experiencias .section-heading .eyebrow");if(experienceEyebrow&&data.experience?.eyebrow)experienceEyebrow.textContent=data.experience.eyebrow;const experienceGrid=document.getElementById("editableExperiences");if(experienceGrid&&Array.isArray(data.experiences)){experienceGrid.replaceChildren();data.experiences.forEach((item,i)=>{const card=document.createElement("article");card.className="experience-panel reveal";const quote=document.createElement("p");quote.className="quote-mark";quote.textContent="“";const heading=document.createElement("h3");heading.textContent=item.title||"Experiencia NAIO";const description=document.createElement("p");description.textContent=item.description||"";card.append(quote,heading,description);if(item.image){const img=document.createElement("img");img.src=item.image;img.alt=item.title||"Experiencia fotográfica";img.loading="lazy";card.append(img);}experienceGrid.append(card);if(observer)observer.observe(card);else card.classList.add("visible");});}const packages=document.getElementById("editablePackages");if(packages&&Array.isArray(data.packages)){packages.replaceChildren();data.packages.forEach((p,i)=>{const card=document.createElement("article");card.className="package-card reveal"+(p.featured?" featured":"");if(p.featured){const popular=document.createElement("span");popular.className="popular";popular.textContent="DESTACADO";card.append(popular);}const eyebrow=document.createElement("p");eyebrow.className="eyebrow";eyebrow.textContent=p.eyebrow||String(i+1).padStart(2,"0")+" / NAIO";const h=document.createElement("h3");h.textContent=p.title||"";const desc=document.createElement("p");desc.textContent=p.description||"";const price=document.createElement("strong");price.textContent=p.price||"Consultar precio";const link=document.createElement("a");link.className="button "+(p.featured?"button-red":"button-outline");link.href="#reservaciones";link.textContent="Solicitar información";card.append(eyebrow,h,desc,price,link);packages.append(card);if(observer)observer.observe(card);else card.classList.add("visible");});}if(data.contact?.whatsapp)WHATSAPP_NUMBER=data.contact.whatsapp;document.querySelectorAll("[data-whatsapp]").forEach(a=>a.href=`https://wa.me/${WHATSAPP_NUMBER}`);
 const ig=document.querySelector('.social-links a[href*="instagram.com"]'),fb=document.querySelector('.social-links a[href*="facebook.com"]');if(ig&&data.contact?.instagram)ig.href=data.contact.instagram;if(fb&&data.contact?.facebook)fb.href=data.contact.facebook;const tt=document.querySelector('.social-links a[href*="tiktok.com"]');if(tt&&data.contact?.tiktok)tt.href=data.contact.tiktok;
 }).catch(error=>console.warn("NAIO content:",error.message));
 attachGallery();
});