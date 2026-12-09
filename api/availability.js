const SOURCE='https://smartpartnerships-reservas.bigbeaver.chatgpt.site/planta-publica';
const aliases={available:'available',disponivel:'available',rented:'rented',alugado:'rented',occupied:'rented',ocupado:'rented',partial:'partial',partially_occupied:'partial',parcial:'partial',parcialmente_ocupado:'partial'};
const normal=s=>typeof s==='string'?s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/[\s-]+/g,'_'):'';
module.exports=async function(req,res){
res.setHeader('Cache-Control','no-store, max-age=0');res.setHeader('Content-Type','application/json; charset=utf-8');
if(req.method!=='GET'){res.statusCode=405;return res.end(JSON.stringify({error:'method'}));}
try {
const response=await fetch(SOURCE,{headers:{Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(6000),redirect:'error'});
if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw Error('Public JSON unavailable');
const data=await response.json();const rows=Array.isArray(data)?data:(data.offices??data.rooms??data.gabinetes);
if(!Array.isArray(rows)||rows.length!==15)throw Error('Invalid public dataset');
const offices=rows.map(r=>({number:Number(r.number??r.numero??r.officeNumber),status:aliases[normal(r.status??r.estado)]}));
if(new Set(offices.map(r=>r.number)).size!==15||offices.some(r=>!Number.isInteger(r.number)||r.number<1||r.number>15||!r.status))throw Error('Invalid public dataset');
return res.end(JSON.stringify({offices,checkedAt:new Date().toISOString()}));
}catch(e){res.statusCode=503;return res.end(JSON.stringify({error:'availability_unavailable'}));}
};