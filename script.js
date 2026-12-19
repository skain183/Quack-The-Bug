const LV=[{t:'سهل',c:'#CDEFB8',dot:'#A8F07A',wing:'#8FA780',n:5,xp:20},{t:'متوسط',c:'#FFD3A8',dot:'#FF8F2B',wing:'#B29375',n:3,xp:30},{t:'صعب',c:'#F6A9A5',dot:'#FF4B4B',wing:'#AC7673',n:2,xp:50}];
const NAMES=['رزان','لولو','','','رورو','','سميحة','عزام','','مقحم'];// same order as the poster; '' = name not revealed: shows ؟ and the player must type it
const SLOTS=[];LV.forEach(l=>{for(let i=0;i<l.n;i++)SLOTS.push(l)});
const KEY='quack-bug-v1';
const $=id=>document.getElementById(id);
let S={name:'',d:SLOTS.map(()=>({n:'',s:'',i:''}))};
try{const r=JSON.parse(localStorage.getItem(KEY));if(r&&Array.isArray(r.d)&&r.d.length===SLOTS.length)S=r}catch(e){}
let pdfBlob=null,cur=0;

function persist(){
  try{localStorage.setItem(KEY,JSON.stringify(S))}
  catch(e){$('msg').textContent='المتصفح ما قدر يحفظ تلقائيًا. لا تقفل الصفحة قبل ما تجهّز الملف.'}
}
const nm=i=>NAMES[i]||S.d[i].n.trim()||'؟';
const filled=(d,i)=>!!((!NAMES[i]&&d.n.trim())||d.s.trim()||d.i);
const miss=(d,i)=>[!NAMES[i]&&!d.n.trim()&&'اكتب اسم البطة',!d.i&&'ارفق الصورة',!d.s.trim()&&'اكتب الحل'].filter(Boolean);
const done=(d,i)=>!!(d.s.trim()&&d.i&&(NAMES[i]||d.n.trim()));// a duck goes in the file only with photo + solution

const CAM='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#14233B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const duck=w=>`<svg viewBox="0 0 124 92" aria-hidden="true"><ellipse cx="55" cy="64" rx="36" ry="24" fill="#FFFDF5" stroke="#14233B" stroke-width="5"/><path d="M24 58Q6 50 8 34Q22 42 36 48Z" fill="#FFFDF5" stroke="#14233B" stroke-width="5" stroke-linejoin="round"/><circle cx="84" cy="34" r="20" fill="#FFFDF5" stroke="#14233B" stroke-width="5"/><ellipse cx="55" cy="64" rx="36" ry="24" fill="#FFFDF5"/><path d="M24 58Q6 50 8 34Q22 42 36 48Z" fill="#FFFDF5"/><circle cx="84" cy="34" r="20" fill="#FFFDF5"/><path d="M40 62Q52 44 76 56Q74 78 52 79Q40 77 40 62Z" fill="${w}" stroke="#14233B" stroke-width="2.6" stroke-linejoin="round"/><path d="M100 33Q118 30 121 40Q110 48 99 43Z" fill="#F7A93B" stroke="#14233B" stroke-width="2.6" stroke-linejoin="round"/><circle cx="90" cy="28" r="3.4" fill="#14233B"/><circle cx="82" cy="40" r="4.5" fill="#F9A8B8" opacity=".7"/></svg>`;

// the ten tiles (static markup only; user text goes in through textContent / .value)
$('grid').innerHTML=SLOTS.map((l,i)=>`<div class="tile" style="--lv:${l.c};--dot:${l.dot}">
<button type="button" class="open" data-i="${i}"><span class="art" id="a${i}"></span><span class="nm" id="nm${i}"></span><span class="pl"><i></i>${l.t} · ${l.xp} XP</span></button>
<span class="badge" id="bd${i}" hidden></span>
<label class="cam" for="f${i}" aria-label="صوّر البطة">${CAM}</label>
<input class="vh" type="file" accept="image/*" id="f${i}" data-i="${i}"></div>`).join('');

function paint(i){
  const d=S.d[i],ok=done(d,i),art=$('a'+i),b=$('bd'+i);
  $('nm'+i).textContent=nm(i)+(ok?' ✓':'');
  art.textContent='';
  if(d.i){const im=new Image();im.alt='';im.src=d.i;art.appendChild(im)}else art.innerHTML=duck(SLOTS[i].wing);
  if(ok){b.textContent='محلولة';b.className='badge ok';b.hidden=false}
  else if(filled(d,i)){b.textContent=miss(d,i)[0];b.className='badge';b.hidden=false}
  else b.hidden=true;
}
function refresh(i){
  if(i==null)S.d.forEach((_,k)=>paint(k));else paint(i);
  const a=S.d.filter(d=>d.i).length,b=S.d.filter(done).length;
  $('cc').textContent=a+' من 10';$('cs').textContent=b+' من 10';$('fill').style.width=(b*10)+'%';
}

// dialog for one duck
function fillDlg(){
  const i=cur,d=S.d[i],l=SLOTS[i];
  $('dlg').style.setProperty('--lv',l.c);
  $('dt').textContent=nm(i);
  $('dpl').style.setProperty('--dot',l.dot);$('dpl').innerHTML='<i></i>'+l.t+' · '+l.xp+' XP';
  $('dnw').hidden=!!NAMES[i];$('dn').value=d.n;$('ds').value=d.s;
  $('dim').hidden=!d.i;if(d.i)$('dim').src=d.i;
  $('drm').hidden=!d.i;$('dpb').textContent=d.i?'غيّر الصورة':'صوّر أو اختر صورة';
  $('df').dataset.i=i;
}
function openDlg(i){cur=i;fillDlg();$('dlg').showModal()}
$('grid').addEventListener('click',e=>{const b=e.target.closest('.open');if(b)openDlg(+b.dataset.i)});
$('dx').addEventListener('click',()=>$('dlg').close());
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});// click on the backdrop
$('dn').addEventListener('input',e=>{S.d[cur].n=e.target.value;$('dt').textContent=nm(cur);persist();refresh(cur)});
$('ds').addEventListener('input',e=>{S.d[cur].s=e.target.value;persist();refresh(cur)});
$('drm').addEventListener('click',()=>{S.d[cur].i='';$('df').value='';fillDlg();persist();refresh(cur)});

async function addPhoto(t){
  if(!(t.type==='file'&&t.files[0]))return;
  const i=+t.dataset.i;
  try{S.d[i].i=await shrink(t.files[0])}catch(x){$('msg').textContent='ما قدرت أقرأ الصورة. جرّب صورة ثانية.';return}
  t.value='';$('msg').textContent='';persist();refresh(i);if($('dlg').open&&cur===i)fillDlg();
}
$('grid').addEventListener('change',e=>addPhoto(e.target));
$('df').addEventListener('change',e=>addPhoto(e.target));

$('me').value=S.name;
$('me').addEventListener('input',e=>{S.name=e.target.value;persist()});
refresh();

function shrink(file){
  return new Promise((ok,no)=>{
    const u=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');
      c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.78))};
    im.onerror=()=>{URL.revokeObjectURL(u);no()};
    im.src=u;
  });
}

/* ---------- the report: each page is drawn on a canvas, then wrapped in a tiny PDF ---------- */
const W=1240,H=1754,M=90,NAVY='#14233B',MUTED='#5B6B83',AR=/[\u0600-\u06FF]/;
const F_MONO='26px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace';
const loadImg=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=src});

function wrap(x,text,maxW){
  const out=[];
  for(const p of text.replace(/\r/g,'').split('\n')){
    if(!p.trim()){out.push({t:'',lh:30});continue}
    if(AR.test(p)){
      x.font='600 32px Changa,sans-serif';x.direction='rtl';
      let line='';
      for(const w of p.trim().split(/\s+/)){
        const t=line?line+' '+w:w;
        if(line&&x.measureText(t).width>maxW){out.push({t:line,r:1,lh:52});line=w}else line=t;
      }
      out.push({t:line,r:1,lh:52});
    }else{
      x.font=F_MONO;x.direction='ltr';
      let rest=p.replace(/\t/g,'    ').replace(/\s+$/,'');
      while(rest.length){
        let n=rest.length;
        if(x.measureText(rest).width>maxW){let lo=1,hi=rest.length;while(lo<hi){const m=(lo+hi+1)>>1;x.measureText(rest.slice(0,m)).width<=maxW?lo=m:hi=m-1}n=lo}
        out.push({t:rest.slice(0,n),r:0,lh:38});rest=rest.slice(n);
      }
    }
  }
  return out;
}
function drawLine(x,ln,y){
  if(!ln.t)return;
  x.fillStyle=NAVY;x.textBaseline='top';
  if(ln.r){x.font='600 32px Changa,sans-serif';x.direction='rtl';x.textAlign='right';x.fillText(ln.t,W-M,y)}
  else{x.font=F_MONO;x.direction='ltr';x.textAlign='left';x.fillText(ln.t,M,y)}
}
function txt(x,s,px,y,o={}){
  x.font=`${o.w||600} ${px}px Changa,sans-serif`;x.fillStyle=o.c||NAVY;x.direction='rtl';
  x.textAlign=o.a||'right';x.textBaseline='top';x.fillText(s,o.x??(W-M),y,o.mw);
}

async function build(items){
  await Promise.all([document.fonts.load('800 40px Changa','بطة Quack'),document.fonts.load('600 32px Changa','بطة Quack')]).catch(()=>{});
  const P=[];
  const page=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);P.push(c);return x};

  let x=page();
  x.fillStyle=NAVY;x.fillRect(0,0,W,300);
  txt(x,'Quack the Bug',110,60,{w:800,c:'#FFC61A',a:'center',x:W/2});
  txt(x,'ملف حلول البطات',48,200,{c:'#fff',a:'center',x:W/2});
  txt(x,'اسم المشاركة',30,380,{c:MUTED});
  txt(x,S.name.trim(),60,425,{w:800,mw:W-2*M});
  txt(x,`عدد البطات المرفقة: ${items.length} من 10`,38,540);
  txt(x,new Date().toLocaleString('en-GB',{dateStyle:'short',timeStyle:'short'}),28,600,{c:MUTED});
  let y=700;
  items.forEach(({d,i,l})=>{
    x.fillStyle=l.c;x.strokeStyle=NAVY;x.lineWidth=3;x.beginPath();x.roundRect(M,y,W-2*M,76,16);x.fill();x.stroke();
    txt(x,`${nm(i)} · ${l.t}`,32,y+17,{w:800,x:W-M-24,mw:600});
    txt(x,`صورة: ${d.i?'نعم':'لا'}   حل: ${d.s.trim()?'نعم':'لا'}`,28,y+20,{a:'left',x:M+24});
    y+=92;
  });

  for(const {d,i,l} of items){
    const head=(c)=>{x.fillStyle=l.c;x.fillRect(0,0,W,190);txt(x,`${nm(i)}${c?' (تابع)':''}`,80,50,{w:800,mw:W-2*M-300});txt(x,l.t,40,78,{a:'left',x:M})};
    x=page();head(0);
    let y=240;
    if(d.i){
      const im=await loadImg(d.i),k=Math.min((W-2*M)/im.width,820/im.height),w=im.width*k,h=im.height*k,px=(W-w)/2;
      x.drawImage(im,px,y,w,h);x.strokeStyle=NAVY;x.lineWidth=5;x.strokeRect(px,y,w,h);y+=h+50;
    }
    txt(x,'الحل',36,y,{w:800});y+=64;
    for(const ln of wrap(x,d.s.trim()||'(لا يوجد حل مكتوب)',W-2*M)){
      if(y+ln.lh>H-110){x=page();head(1);y=240}
      drawLine(x,ln,y);y+=ln.lh;
    }
  }
  P.forEach((c,k)=>txt(c.getContext('2d'),`Quack the Bug · ${S.name.trim()} · ${k+1}/${P.length}`,24,H-70,{c:MUTED,a:'center',x:W/2}));
  return P;
}

function makePDF(P){
  const enc=new TextEncoder(),parts=[],off=[];let len=0;
  const put=b=>{const u=typeof b==='string'?enc.encode(b):b;parts.push(u);len+=u.length};
  const obj=(n,body)=>{off[n]=len;put(`${n} 0 obj\n${body}\nendobj\n`)};
  const n=P.length;
  put('%PDF-1.4\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,`<< /Type /Pages /Count ${n} /Kids [${P.map((_,i)=>`${5+3*i} 0 R`).join(' ')}] >>`);
  P.forEach((c,i)=>{
    const bin=atob(c.toDataURL('image/jpeg',.82).split(',')[1]),jpg=Uint8Array.from(bin,ch=>ch.charCodeAt(0));
    off[3+3*i]=len;
    put(`${3+3*i} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
    put(jpg);put('\nendstream\nendobj\n');
    const cs='q 595 0 0 842 0 0 cm /Im0 Do Q';
    obj(4+3*i,`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
    obj(5+3*i,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ${3+3*i} 0 R >> >> /Contents ${4+3*i} 0 R >>`);
  });
  const total=3+3*n,xref=len;
  put(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for(let k=1;k<total;k++)put(String(off[k]).padStart(10,'0')+' 00000 n \n');
  put(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'});
}

$('gen').addEventListener('click',async()=>{
  const msg=$('msg');
  const items=S.d.map((d,i)=>({d,i,l:SLOTS[i]})).filter(o=>filled(o.d,o.i));
  if(!S.name.trim()){msg.textContent='اكتب اسمك الكامل فوق أول.';$('me').focus();return}
  if(!items.length){msg.textContent='ما فيه ولا بطة. عبّ بطة وحدة على الأقل.';return}
  const bad=items.find(o=>!done(o.d,o.i));
  if(bad){
    const noName=!NAMES[bad.i]&&!bad.d.n.trim();
    msg.textContent=noName?'اكتب اسم البطة.':`${nm(bad.i)}: ${miss(bad.d,bad.i).join(' · ')}`;
    $('grid').children[bad.i].scrollIntoView({behavior:'smooth',block:'center'});return;
  }
  msg.textContent='';$('gen').disabled=true;$('gen').textContent='جاري التجهيز…';
  try{
    const P=await build(items);
    pdfBlob=makePDF(P);
    const row=$('pages');row.textContent='';
    await Promise.all(P.map((c,k)=>new Promise(ok=>c.toBlob(b=>{const im=new Image();im.alt='صفحة '+(k+1);im.src=URL.createObjectURL(b);row.appendChild(im);ok()},'image/jpeg',.7))));
    $('sum').textContent=`${items.length} من 10 بطات في الملف، ${P.length} صفحات. راجع الصفحات قبل ما ترفع.`;
    $('dlmsg').textContent='';$('out').hidden=false;$('out').scrollIntoView({behavior:'smooth',block:'start'});
  }catch(e){msg.textContent='صار خطأ أثناء التجهيز. جرّب مرة ثانية.'}
  $('gen').disabled=false;$('gen').textContent='جهّز الملف';
});

$('dl').addEventListener('click',async()=>{
  if(!pdfBlob)return;
  const name='Quack the Bug - '+S.name.trim().replace(/[^\p{L}\p{N}\s._-]/gu,'').replace(/\s+/g,' ')+'.pdf';
  let d=null;
  try{d=await window.claude?.use?.('downloads')}catch(e){}
  if(d){
    try{await d.save({filename:name,data:pdfBlob});$('dlmsg').textContent='تم. الحين ارفعه في الفورم.';return}
    catch(e){if(e&&e.code==='declined')return}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(pdfBlob);a.download=name;document.body.appendChild(a);a.click();a.remove();
  
});
