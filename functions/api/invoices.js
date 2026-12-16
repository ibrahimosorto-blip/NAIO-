const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const round=n=>Math.round((Number(n)||0)*100)/100;
const clean=s=>typeof s==="string"?s.trim():"";
function authorized(request){return Boolean(request.headers.get("Cf-Access-Jwt-Assertion"));}
function totals(body){
  const items=Array.isArray(body.items)?body.items.map(x=>({description:clean(x.description),quantity:Math.max(0,Number(x.quantity)||0),unitPrice:Math.max(0,Number(x.unitPrice)||0)})).filter(x=>x.description&&x.quantity>0):[];
  if(!items.length)throw new Error("Agrega al menos un servicio o producto.");
  if(items.length>50)throw new Error("La factura admite hasta 50 conceptos.");
  const subtotal=round(items.reduce((s,x)=>s+x.quantity*x.unitPrice,0));
  const discount=Math.min(subtotal,Math.max(0,round(body.discount)));
  const taxRate=Math.min(100,Math.max(0,Number(body.taxRate)||0));
  const taxAmount=round((subtotal-discount)*taxRate/100);
  const total=round(subtotal-discount+taxAmount);
  const amountPaid=Math.min(total,Math.max(0,round(body.amountPaid)));
  return {items,subtotal,discount,taxRate,taxAmount,total,amountPaid};
}
function validate(body){
  if(!body||typeof body!=="object")throw new Error("Datos inválidos.");
  const clientName=clean(body.clientName);
  const issueDate=clean(body.issueDate);
  if(!clientName)throw new Error("Escribe el nombre del cliente.");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(issueDate))throw new Error("Selecciona una fecha válida.");
  const t=totals(body);
  const status= t.amountPaid>=t.total ? "Pagada" : t.amountPaid>0 ? "Parcial" : "Pendiente";
  return {clientName,issueDate,dueDate:clean(body.dueDate),clientId:clean(body.clientId),clientPhone:clean(body.clientPhone),clientEmail:clean(body.clientEmail),clientAddress:clean(body.clientAddress),currency:body.currency==="USD"?"USD":"HNL",...t,status,notes:clean(body.notes)};
}
function mapRow(r){return {id:r.id,invoiceNumber:r.invoice_number,issueDate:r.issue_date,dueDate:r.due_date,clientName:r.client_name,clientId:r.client_id,clientPhone:r.client_phone,clientEmail:r.client_email,clientAddress:r.client_address,currency:r.currency,items:JSON.parse(r.items_json||"[]"),subtotal:r.subtotal,discount:r.discount,taxRate:r.tax_rate,taxAmount:r.tax_amount,total:r.total,amountPaid:r.amount_paid,status:r.status,notes:r.notes,createdAt:r.created_at,updatedAt:r.updated_at};}
export async function onRequest({request,env}){
  if(!authorized(request))return json({error:"Acceso no autorizado. Inicia sesión en el panel de NAIO."},401);
  if(!env.NAIO_DB)return json({error:"Falta configurar la base de datos NAIO_DB en Cloudflare."},503);
  try{
    if(request.method==="GET"){
      const {results=[]}=await env.NAIO_DB.prepare("SELECT * FROM invoices ORDER BY issue_date DESC, created_at DESC LIMIT 500").all();
      return json({invoices:results.map(mapRow)});
    }
    if(request.method==="POST"){
      const body=await request.json();const v=validate(body);const now=new Date().toISOString();const id=crypto.randomUUID();
      const date=v.issueDate.replaceAll("-","");const suffix=crypto.randomUUID().slice(0,4).toUpperCase();const invoiceNumber="NAIO-"+date+"-"+suffix;
      await env.NAIO_DB.prepare("INSERT INTO invoices (id,invoice_number,issue_date,due_date,client_name,client_id,client_phone,client_email,client_address,currency,items_json,subtotal,discount,tax_rate,tax_amount,total,amount_paid,status,notes,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(id,invoiceNumber,v.issueDate,v.dueDate,v.clientName,v.clientId,v.clientPhone,v.clientEmail,v.clientAddress,v.currency,JSON.stringify(v.items),v.subtotal,v.discount,v.taxRate,v.taxAmount,v.total,v.amountPaid,v.status,v.notes,now,now).run();
      const row=await env.NAIO_DB.prepare("SELECT * FROM invoices WHERE id=?").bind(id).first();return json({invoice:mapRow(row)},201);
    }
    if(request.method==="PUT"){
      const body=await request.json();const id=clean(body.id);if(!id)return json({error:"Falta el identificador de la factura."},400);const v=validate(body);const now=new Date().toISOString();
      const result=await env.NAIO_DB.prepare("UPDATE invoices SET issue_date=?,due_date=?,client_name=?,client_id=?,client_phone=?,client_email=?,client_address=?,currency=?,items_json=?,subtotal=?,discount=?,tax_rate=?,tax_amount=?,total=?,amount_paid=?,status=?,notes=?,updated_at=? WHERE id=?")
      .bind(v.issueDate,v.dueDate,v.clientName,v.clientId,v.clientPhone,v.clientEmail,v.clientAddress,v.currency,JSON.stringify(v.items),v.subtotal,v.discount,v.taxRate,v.taxAmount,v.total,v.amountPaid,v.status,v.notes,now,id).run();
      if(!result.meta?.changes)return json({error:"No se encontró la factura."},404);const row=await env.NAIO_DB.prepare("SELECT * FROM invoices WHERE id=?").bind(id).first();return json({invoice:mapRow(row)});
    }
    if(request.method==="DELETE"){
      const url=new URL(request.url);const id=clean(url.searchParams.get("id"));if(!id)return json({error:"Falta el identificador de la factura."},400);
      const result=await env.NAIO_DB.prepare("DELETE FROM invoices WHERE id=?").bind(id).run();if(!result.meta?.changes)return json({error:"No se encontró la factura."},404);return json({success:true});
    }
    return json({error:"Método no permitido."},405);
  }catch(error){return json({error:error.message||"Error al procesar la factura."},400);}
}
