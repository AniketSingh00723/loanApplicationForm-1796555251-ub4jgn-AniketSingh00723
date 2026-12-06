const KEY='loanApp.v1',$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const T={personal:{n:'Personal loan',r:11.5,min:5e4,max:25e5,t:[12,84],h:'Up to ₹25 lakh, no collateral'},
 home:{n:'Home loan',r:8.75,min:5e5,max:5e7,t:[60,360],h:'Up to ₹5 crore, property-backed'},
 business:{n:'Business loan',r:13,min:1e5,max:1e7,t:[12,120],h:'Up to ₹1 crore for firms'}};
const CITIES=[['400001','Mumbai','Maharashtra'],['400703','Navi Mumbai','Maharashtra'],['411001','Pune','Maharashtra'],['110001','New Delhi','Delhi'],['560001','Bengaluru','Karnataka'],['600001','Chennai','Tamil Nadu'],['700001','Kolkata','West Bengal'],['500001','Hyderabad','Telangana'],['380001','Ahmedabad','Gujarat'],['302001','Jaipur','Rajasthan']];
const STEPS=['Loan type','About you','Work & finances','Identity check','Address','Documents','Review','Sign & submit'];
const blank=()=>({step:0,max:0,d:{type:'personal',amount:500000,tenure:36},ver:{},docs:{}});
let S=blank(),E={},saved=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));const s=$('#sv');if(s)s.textContent='Saved just now'}catch(e){}}
function age(dob){if(!dob)return 0;const b=new Date(dob),n=new Date();let a=n.getFullYear()-b.getFullYear();if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate()))a--;return a}
const income=d=>d.type==='business'?(+d.profit||0)/12:+d.income||0;
const PANOK={personal:'P',home:'P',business:'CFHATBLJG'};
// ---- validation per step; returns {field:msg}
const V=[
d=>{const e={},t=T[d.type];if(!(d.amount>=t.min&&d.amount<=t.max))e.amount=`Enter ${inr(t.min)} to ${inr(t.max)}`;if(!(d.tenure>=t.t[0]&&d.tenure<=t.t[1]))e.tenure=`Choose ${t.t[0]} to ${t.t[1]} months`;return e},
d=>{const e={},a=age(d.dob);if(!d.name||d.name.trim().length<3)e.name='Enter your full name';if(!d.dob)e.dob='Enter your date of birth';else if(a<21||a>60)e.dob='Applicants must be 21 to 60 years old';if(!/^[6-9]\d{9}$/.test(d.mobile||''))e.mobile='Enter a 10-digit mobile number';if(!/^\S+@\S+\.\S+$/.test(d.email||''))e.email='Enter a valid email';return e},
d=>{const e={};if(d.type==='personal'){if(!d.emp)e.emp='Choose your employment type';if(!(+d.income>=15000))e.income='Minimum monthly income is ₹15,000'}
 if(d.type==='home'){if(!(+d.pv>0))e.pv='Enter the property value';else if(d.amount>.8*d.pv)e.pv=`Loan can’t exceed 80% of property value (${inr(.8*d.pv)})`;if(!(+d.income>=25000))e.income='Minimum monthly income is ₹25,000'}
 if(d.type==='business'){if(!d.biz)e.biz='Enter the business name';if(!/^\d{2}[A-Z]{5}\d{4}[A-Z]\d[A-Z]\d[A-Z\d]$/.test((d.gst||'').toUpperCase()))e.gst='Enter a valid 15-character GSTIN';if(!(+d.vint>=2))e.vint='Business must be at least 2 years old';if(!(+d.profit>=3e5))e.profit='Minimum annual profit is ₹3,00,000'}
 if(d.emi===''||d.emi==null||+d.emi<0)e.emi='Enter 0 if you have no EMIs';return e},
(d,s)=>{const e={},p=(d.pan||'').toUpperCase();if(!/^[A-Z]{5}\d{4}[A-Z]$/.test(p))e.pan='PAN looks like ABCPE1234F';else if(!PANOK[d.type].includes(p[3]))e.pan=d.type==='business'?'Business loans need a company or firm PAN (4th letter C, F, H, T…)':'Personal and home loans need an individual PAN (4th letter P)';else if(!s.ver.pan)e.pan='Verify your PAN';
 if(!/^[2-9]\d{11}$/.test((d.aad||'').replace(/\s/g,'')))e.aad='Enter your 12-digit Aadhaar';else if(!s.ver.aad)e.aad='Verify your Aadhaar';return e},
d=>{const e={};if(!/^\d{6}$/.test(d.pin||''))e.pin='Enter a 6-digit PIN code';if(!d.city)e.city='Enter your city';if(!d.state)e.state='Enter your state';if(!d.line||d.line.trim().length<5)e.line='Enter your street address';return e},
(d,s)=>{const e={};if(!s.docs.id)e.id='Upload an ID proof';if(!s.docs.inc)e.inc='Upload an income proof';if(!(+d.score>=300&&+d.score<=900))e.score='Enter a score between 300 and 900';return e},
()=>({}),
(d)=>{const e={};if(!d.agree)e.agree='Please accept to continue';if(!d.sig)e.sig='Draw your signature';return e}];
const run=(i)=>V[i](S.d,S);
function all(){const o=[];for(let i=0;i<8;i++){if(i===6||i===7)continue;const e=run(i);if(Object.keys(e).length)o.push([i,Object.values(e)[0]])}return o}
// ---- eligibility engine
function elig(d){const t=T[d.type],r=t.r/1200,n=+d.tenure,P=+d.amount,f=Math.pow(1+r,n);
 const emi=P*r*f/(f-1),aff=Math.max(0,income(d)*.5-(+d.emi||0));let mx=aff*(f-1)/(r*f),why=[];
 if(d.type==='home'&&d.pv)mx=Math.min(mx,.8*d.pv);
 const sc=+d.score;if(sc<650)return{emi,mx:0,st:'no',why:['Credit score below 650']};
 if(sc<700){mx*=.75;why.push('Score between 650 and 699 lowers your limit by 25%')}
 mx=Math.min(mx,t.max);const st=P<=mx?'ok':mx>=P*.5?'part':'no';
 if(st!=='ok')why.push(`EMIs may use 50% of income; yours would be ${Math.round(emi/Math.max(income(d),1)*100)}%`);
 return{emi,mx,st,why,rate:t.r}}
// ---- rendering
const F=(n,l,o={})=>{const v=S.d[n]??'',e=E[n];const c=o.sel?`<select data-n="${n}">${o.sel.map(x=>`<option value="${x[0]}"${v==x[0]?' selected':''}>${x[1]}</option>`).join('')}</select>`:`<input data-n="${n}" type="${o.t||'text'}" value="${esc(v)}" ${o.x||''}>`;
 return `<label class="f${e?' bad':''}"><span>${l}</span>${c}${e?`<em role="alert">${e}</em>`:o.h?`<small>${o.h}</small>`:''}</label>`};
const R=[
d=>`<h2>What do you need?</h2><p class="sub">Pick a loan type. The next steps change to match.</p><div class="types">${Object.entries(T).map(([k,t])=>`<button data-type="${k}" class="${d.type===k?'on':''}"><b>${t.n}</b><small>${t.h}</small><small>From ${t.r}% a year</small></button>`).join('')}</div>
<div class="row">${F('amount','Loan amount (₹)',{t:'number',h:`${inr(T[d.type].min)} to ${inr(T[d.type].max)}`})}${F('tenure','Tenure (months)',{t:'number',h:`${T[d.type].t[0]} to ${T[d.type].t[1]} months`})}</div>`,
d=>`<h2>About you</h2><p class="sub">Use your name as it appears on your PAN.</p>${F('name','Full name')}<div class="row">${F('dob','Date of birth',{t:'date'})}${F('mobile','Mobile number',{t:'tel',x:'maxlength="10" inputmode="numeric"'})}</div>${F('email','Email',{t:'email'})}`,
d=>{let h=`<h2>Work & finances</h2><p class="sub">Questions for a ${T[d.type].n.toLowerCase()}.</p>`;
 if(d.type==='personal')h+=`<div class="row">${F('emp','Employment',{sel:[['','Choose…'],['sal','Salaried'],['self','Self-employed']]})}${F('income','Monthly take-home (₹)',{t:'number'})}</div>`;
 if(d.type==='home')h+=`<div class="row">${F('pv','Property value (₹)',{t:'number',h:'Loan up to 80% of this'})}${F('income','Monthly take-home (₹)',{t:'number'})}</div>`;
 if(d.type==='business')h+=`${F('biz','Business name')}<div class="row">${F('gst','GSTIN',{x:'maxlength="15" style="text-transform:uppercase"'})}${F('vint','Years in business',{t:'number'})}</div>${F('profit','Annual net profit (₹)',{t:'number'})}`;
 return h+F('emi','Existing EMIs per month (₹)',{t:'number',h:'Home, car, card and other loans'})},
d=>`<h2>Identity check</h2><p class="sub">This is a simulation. Any well-formed PAN and Aadhaar will pass; PAN ending in Z fails so you can test errors.</p>
<div class="vr">${F('pan','PAN',{x:'maxlength="10" style="text-transform:uppercase"'})}${S.ver.pan?'<span class="pill">Verified</span>':'<button class="btn g" data-act="vpan">Verify PAN</button>'}</div>${S.ver.pan?`<small>Registry name: ${esc((d.name||'').toUpperCase())}</small>`:''}
<div class="vr">${F('aad','Aadhaar',{x:'maxlength="14" inputmode="numeric"'})}${S.ver.aad?'<span class="pill">Verified</span>':'<button class="btn g" data-act="vaad">Verify Aadhaar</button>'}</div>${S.ver.aad?`<small>Linked mobile: XXXXXX${esc((d.mobile||'').slice(-4))}</small>`:''}`,
d=>`<h2>Where do you live?</h2><p class="sub">Start typing a PIN code or city.</p>
<label class="f${E.pin?' bad':''}"><span>PIN code or city</span><input data-n="pin" list="pl" value="${esc(d.pin)}" maxlength="40" autocomplete="off">${E.pin?`<em>${E.pin}</em>`:''}</label>
<datalist id="pl">${CITIES.map(c=>`<option value="${c[0]} — ${c[1]}">`).join('')}</datalist>
<div class="row">${F('city','City')}${F('state','State')}</div>${F('line','Street address',{h:'Flat, building, street'})}`,
d=>{const dc=(k,l)=>{const x=S.docs[k];return `<label class="f${E[k]?' bad':''}"><span>${l}</span><input type="file" data-doc="${k}" accept="image/*,.pdf">${E[k]?`<em>${E[k]}</em>`:'<small>JPG, PNG or PDF up to 5 MB. Images are compressed in your browser.</small>'}</label>${x?`<div class="doc">${x.th?`<img src="${x.th}" alt="Preview of ${esc(x.name)}">`:'<b>PDF</b>'}<span>${esc(x.name)}<br>${(x.b/1024).toFixed(0)} KB → ${(x.a/1024).toFixed(0)} KB${x.a<x.b?` (${Math.round((1-x.a/x.b)*100)}% smaller)`:''}</span></div>`:''}`};
 return `<h2>Documents</h2><p class="sub">Photos are resized before they leave your device.</p>${dc('id','ID proof (Aadhaar, passport, voter ID)')}${dc('inc',d.type==='business'?'Latest ITR or GST return':'Latest salary slip or bank statement')}${F('score','Credit score (CIBIL)',{t:'number',h:'300 to 900. Check it free on any credit bureau site.'})}`},
d=>{const bad=all();const e=bad.length?null:elig(d),t=T[d.type];
 return `<h2>Pre-approval summary</h2>${bad.length?`<p>Fix these before you submit:</p><ul class="iss">${bad.map(b=>`<li><a data-go="${b[0]}">${STEPS[b[0]]}</a>: ${b[1]}</li>`).join('')}</ul>`:`
<dl class="sum"><dt>Loan</dt><dd>${t.n}</dd><dt>Applicant</dt><dd>${esc(d.name)}</dd><dt>Requested</dt><dd>${inr(d.amount)} over ${d.tenure} months</dd><dt>Interest rate</dt><dd>${t.r}% a year</dd><dt>Monthly income counted</dt><dd>${inr(income(d))}</dd></dl>
<div class="res ${e.st==='ok'?'ok':e.st==='no'?'no':''}"><div>${e.st==='ok'?'You’re pre-approved':e.st==='part'?'Counter-offer available':'Not eligible at this amount'}</div>
<div class="big">${inr(e.emi)} <small>per month</small></div><div>Highest amount we can offer: <b>${inr(e.mx)}</b></div>${e.why.map(w=>`<small>• ${w}</small><br>`).join('')}</div>`}`},
d=>`<h2>Sign and submit</h2><p class="sub">Draw your signature with a finger or mouse.</p><canvas id="sg" aria-label="Signature pad"></canvas>${E.sig?`<em>${E.sig}</em>`:''}
<div class="bar" style="margin-top:8px"><button class="btn g" data-act="clr">Clear</button></div>
<label class="ck"><input type="checkbox" data-n="agree" ${d.agree?'checked':''}><span>I confirm the details are correct and agree to a credit check.${E.agree?`<br><em>${E.agree}</em>`:''}</span></label>`];
function paint(){
 $('#nav').innerHTML=STEPS.map((s,i)=>`<button data-go="${i}" class="${i===S.step?'on':i<S.step?'done':''}" ${i>S.max?'disabled':''} ${i===S.step?'aria-current="step"':''}><i>${i<S.step?'✓':i+1}</i>${s}</button>`).join('');
 const last=S.step===7;
 $('#main').innerHTML=R[S.step](S.d)+`<div class="bar"><button class="btn g" data-act="back" ${S.step?'':'disabled'}>Back</button><small id="sv"></small><button class="btn" data-act="next">${last?'Submit application':'Continue'}</button></div>`;
 if(last)sig();window.scrollTo({top:0})}
function sig(){const c=$('#sg'),r=c.getBoundingClientRect(),k=devicePixelRatio||1;c.width=r.width*k;c.height=r.height*k;const x=c.getContext('2d');x.scale(k,k);x.lineWidth=2.2;x.lineCap='round';x.strokeStyle=getComputedStyle(document.body).color;
 if(S.d.sig){const im=new Image();im.onload=()=>x.drawImage(im,0,0,r.width,r.height);im.src=S.d.sig}
 let dn=false;const p=e=>{const b=c.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
 c.onpointerdown=e=>{dn=true;c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...p(e))};
 c.onpointermove=e=>{if(dn){x.lineTo(...p(e));x.stroke()}};
 c.onpointerup=()=>{if(dn){dn=false;S.d.sig=c.toDataURL();save()}}}
function go(i){S.step=i;S.max=Math.max(S.max,i);E={};save();paint()}
async function compress(f,k){if(f.size>5*1048576){E[k]='File is over 5 MB';return paint()}
 let o={name:f.name,b:f.size,a:f.size,th:null};
 if(f.type.startsWith('image/')){const bm=await createImageBitmap(f),sc=Math.min(1,1200/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=bm.width*sc;c.height=bm.height*sc;c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
  const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.7));o.a=Math.min(bl.size,f.size);
  const t=document.createElement('canvas'),ts=120/Math.max(bm.width,bm.height);t.width=bm.width*ts;t.height=bm.height*ts;t.getContext('2d').drawImage(bm,0,0,t.width,t.height);o.th=t.toDataURL('image/jpeg',.6)}
 S.docs[k]=o;delete E[k];save();paint()}
function submit(){const id='LN-'+Date.now().toString(36).toUpperCase(),e=elig(S.d);
 try{localStorage.removeItem(KEY)}catch(x){}
 $('#nav').innerHTML='';$('#main').innerHTML=`<h2>Application received</h2><p class="sub">Reference <b>${id}</b>. We’ll email ${esc(S.d.email)} within 2 working days.</p><div class="res ${e.st==='ok'?'ok':''}"><div>Estimated EMI</div><div class="big">${inr(e.emi)}</div></div><div class="bar"><button class="btn g" data-act="new">Start a new application</button></div>`}
// ---- events
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-act],[data-go],[data-type]');if(!b)return;const a=b.dataset.act;
 if(b.dataset.type){S.d.type=b.dataset.type;const t=T[S.d.type];S.d.amount=Math.min(Math.max(S.d.amount,t.min),t.max);S.d.tenure=Math.min(Math.max(S.d.tenure,t.t[0]),t.t[1]);S.ver={};save();return paint()}
 if(b.dataset.go!==undefined&&b.dataset.go!==''){const i=+b.dataset.go;if(i<=S.max)go(i);return}
 if(a==='back')return go(S.step-1);
 if(a==='new'){S=blank();return go(0)}
 if(a==='clr'){S.d.sig='';save();return sig()}
 if(a==='next'){E=run(S.step);if(Object.keys(E).length)return paint();if(S.step===6&&all().length)return paint();return S.step===7?submit():go(S.step+1)}
 if(a==='resume'){S=saved;$('#ban').innerHTML='';return paint()}
 if(a==='fresh'){try{localStorage.removeItem(KEY)}catch(e){}$('#ban').innerHTML='';return paint()}
 if(a==='vpan'||a==='vaad'){const k=a==='vpan'?'pan':'aad',v=(S.d[k]||'').toUpperCase().replace(/\s/g,'');
  const ok=k==='pan'?/^[A-Z]{5}\d{4}[A-Z]$/.test(v)&&PANOK[S.d.type].includes(v[3]):/^[2-9]\d{11}$/.test(v);
  E={};if(!ok){E[k]=k==='pan'?run(3).pan:'Enter a 12-digit Aadhaar';return paint()}
  b.disabled=true;b.textContent='Checking…';await new Promise(r=>setTimeout(r,900));
  if(k==='pan'&&v.endsWith('Z')){E.pan='PAN not found in the registry';return paint()}
  S.ver[k]=1;save();paint()}});
document.addEventListener('input',ev=>{const t=ev.target,n=t.dataset.n;if(!n)return;
 let v=t.type==='checkbox'?t.checked:t.value;if(n==='pan'||n==='gst'){v=v.toUpperCase();t.value=v}
 if(['pan','aad'].includes(n)){S.ver[n==='aad'?'aad':'pan']=0}
 if(['amount','tenure','income','pv','vint','profit','emi','score'].includes(n)&&v!=='')v=+v;
 S.d[n]=v;
 if(n==='pin'){const m=CITIES.find(c=>v.startsWith(c[0])||v.toLowerCase().includes(c[1].toLowerCase())&&v.includes('—'));if(m){S.d.pin=m[0];S.d.city=m[1];S.d.state=m[2];t.value=m[0];document.querySelector('[data-n=city]').value=m[1];document.querySelector('[data-n=state]').value=m[2]}}
 save()});
document.addEventListener('change',ev=>{const f=ev.target.dataset.doc;if(f&&ev.target.files[0])compress(ev.target.files[0],f)});
// ---- boot: resume if a draft exists
saved=load();
if(saved&&saved.step>0||saved&&saved.d&&saved.d.name){$('#ban').innerHTML=`<div class="banner"><span>You have an unfinished application at step ${saved.step+1}: ${STEPS[saved.step]}.</span><span><button class="btn" data-act="resume">Resume</button> <button class="btn g" data-act="fresh">Start over</button></span></div>`}
paint();