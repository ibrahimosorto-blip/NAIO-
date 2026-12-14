const API="https://api.github.com";
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const headers=token=>({"Authorization":`Bearer ${token}`,"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"NAIO-Photography-Admin"});
export async function onRequestPost({request,env}){
 if(!env.GITHUB_TOKEN||!env.GITHUB_REPO||!env.GITHUB_BRANCH)return json({error:"Falta configurar la conexión con GitHub."},503);
 let body;try{body=await request.json();}catch{return json({error:"Solicitud inválida."},400);}
 if(typeof body.data!=="string"||body.data.length>5_600_000)return json({error:"La imagen no es válida o supera el límite permitido."},400);
 const clean=(body.name||"fotografia").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-|-$/g,"").slice(0,45)||"fotografia";
 const path=`assets/uploads/${Date.now()}-${clean}.webp`;
 const url=`${API}/repos/${env.GITHUB_REPO}/contents/${path}`;
 const response=await fetch(url,{method:"PUT",headers:{...headers(env.GITHUB_TOKEN),"Content-Type":"application/json"},body:JSON.stringify({message:"Add portfolio image from NAIO Admin",content:body.data,branch:env.GITHUB_BRANCH})});
 if(!response.ok)return json({error:"GitHub no pudo guardar la imagen.",detail:await response.text()},response.status);
 return json({success:true,path:"/"+path});
}