/* ===== Configuração do site público ===== */
// Cadastro de e-mail: Supabase (projeto nexus-site). A chave publicável só permite chamar as funções de cadastro.
const SUPABASE_URL='https://ysntrwtymyycpfpqixur.supabase.co'
const SUPABASE_KEY='sb_publishable_YP-dm1MHXbTSWGjg4YEDPA_uqrZM0q1'
const RELEASE_BASE='https://github.com/miguelmgomes77-ai/nexus-downloads/releases/download/atual/'
// Pacotes atuais publicados na release oficial.
const DOWNLOADS={
  servidor:{file:'NEXUS-Servidor-3.0.0.zip',size:'130,2 MB'},
  desktop:{file:'NEXUS-Desktop-3.0.0.zip',size:'117,8 MB'},
  android:{file:'NEXUS-Android-3.0.0.zip',size:'5,2 MB'}
}
const ARCHIVE={
  android:[{version:'2.9.6',file:'NEXUS-Android-2.9.6.zip',kind:'Android · ZIP'},{version:'2.9.4',file:'NEXUS-Android-2.9.4.zip',kind:'Android · ZIP'},...['2.9.3','2.9.2','2.9.1','2.9','2.8','2.7','2.6','2.5','2.4','2.3','2.2','2.1','2.0','1.9','1.8'].map(version=>({version,file:`NEXUS-Android-${version}.apk`,kind:'APK Android'}))],
  desktop:['1.0.12','1.0.11','1.0.10','1.0.9','1.0.7'].map(version=>({version,file:`NEXUS-Desktop-${version}.zip`,kind:'Windows · ZIP'})),
  servidor:['1.8.13','1.8.12','1.8.11','1.8.10','1.8.7'].map(version=>({version,file:`NEXUS-Servidor-${version}.zip`,kind:'Windows · ZIP'}))
}

const rpc=async(fn,args)=>{
  const response=await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY},body:JSON.stringify(args)})
  let result={};try{result=await response.json()}catch{}
  if(!response.ok)throw new Error(result.message||'Não foi possível concluir a operação.')
  return result
}

/* Menu móvel */
const toggle=document.querySelector('.menu-toggle'),menu=document.getElementById('menu')
toggle.addEventListener('click',()=>{const open=menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open))})
menu.addEventListener('click',e=>{if(e.target.closest('a')){menu.classList.remove('open');toggle.setAttribute('aria-expanded','false')}})
document.getElementById('year').textContent=new Date().getFullYear()

/* Animações */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches

// Itens que surgem ao rolar, em cascata dentro de cada grupo
const groups=['.head','.card','.steps li','.dl','.notice','.vs','.or','.tabs','.panels','.timeline li','.signup','.faq details','.feat','.pv','.node','.split','.privacy','.try']
const flags=document.querySelectorAll('.steps,.app')
if(!calm&&'IntersectionObserver' in window){
  const seen=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}},{threshold:.15,rootMargin:'0px 0px -40px 0px'})
  for(const sel of groups)document.querySelectorAll(sel).forEach((el,i)=>{if(el.classList.contains('reveal'))return;el.classList.add('reveal');el.style.setProperty('--d',Math.min(i,5)*.08+'s');seen.observe(el)})
  flags.forEach(el=>seen.observe(el))
}else flags.forEach(el=>el.classList.add('in'))

// Brilho dourado que segue o mouse nos cartões
document.addEventListener('pointermove',e=>{
  const el=e.target.closest?.('.card,.dl,.vs');if(!el)return
  const r=el.getBoundingClientRect();el.style.setProperty('--mx',e.clientX-r.left+'px');el.style.setProperty('--my',e.clientY-r.top+'px')
},{passive:true})

// Abas dos requisitos
const tabs=[...document.querySelectorAll('#requisitos [role=tab]')]
const pick=tab=>{tabs.forEach(t=>{const on=t===tab;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!on})}
tabs.forEach((t,i)=>{
  t.addEventListener('click',()=>pick(t))
  t.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;const next=tabs[(i+k+tabs.length)%tabs.length];pick(next);next.focus()})
})

// Poeira dourada flutuando no fundo
const canvas=document.getElementById('dust')
if(canvas&&!calm){
  const ctx=canvas.getContext('2d');let w,h,dots=[]
  const size=()=>{const dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)
    dots=Array.from({length:Math.round(Math.min(70,w*h/22000))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.4+.3,v:Math.random()*.25+.05,p:Math.random()*Math.PI*2}))}
  size();addEventListener('resize',size)
  const tick=t=>{
    ctx.clearRect(0,0,w,h)
    for(const d of dots){d.y-=d.v;d.x+=Math.sin(t/3000+d.p)*.15;if(d.y<-5){d.y=h+5;d.x=Math.random()*w}
      const a=.25+.35*Math.sin(t/900+d.p)**2;ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,7);ctx.fillStyle=`rgba(236,200,120,${a})`;ctx.fill()}
    if(!document.hidden)requestAnimationFrame(tick);else setTimeout(()=>requestAnimationFrame(tick),500)
  }
  requestAnimationFrame(tick)
}

// Conversa de exemplo que vai sendo "digitada"
const body=document.querySelector('.app-body')
if(body&&!calm){
  const msgs=[...body.querySelectorAll('.msg')],typing=document.createElement('p')
  typing.className='typing';typing.setAttribute('aria-hidden','true');typing.innerHTML='<i></i><i></i><i></i>'
  const wait=ms=>new Promise(r=>setTimeout(r,ms))
  const play=async()=>{
    for(;;){
      msgs.forEach(m=>m.classList.add('hide'));typing.remove()
      await wait(900)
      for(const m of msgs){
        if(m.classList.contains('ai')){body.insertBefore(typing,m);await wait(1500);typing.remove()}
        m.classList.remove('hide');await wait(m.classList.contains('you')?1100:1500)
      }
      await wait(6000)
    }
  }
  play()
}

/* Downloads */
for(const [id,d] of Object.entries(DOWNLOADS)){
  const card=document.querySelector(`.dl[data-id="${id}"]`);if(!card)continue
  const link=card.querySelector('.btn'),info=card.querySelector('.size')
  if(d.file){link.href=d.url||RELEASE_BASE+encodeURIComponent(d.file);link.setAttribute('download','');info.textContent=d.size+', instalador + guia em PDF'}
  else{link.removeAttribute('href');link.setAttribute('aria-disabled','true');link.textContent='Disponível em breve';info.textContent='Cadastre seu e-mail para saber quando sair.'}
}

/* Arquivo pesquisável de versões anteriores */
const archiveList=document.getElementById('archive-list'),archiveSearch=document.getElementById('archive-search'),archiveEmpty=document.getElementById('archive-empty'),archiveCount=document.getElementById('archive-count')
const archiveTabs=[...document.querySelectorAll('.archive-tabs [role=tab]')]
let archivePlatform='android'
const renderArchive=()=>{
  if(!archiveList)return
  const query=(archiveSearch?.value||'').trim().toLocaleLowerCase('pt-BR')
  const items=(ARCHIVE[archivePlatform]||[]).filter(item=>`${item.version} ${item.kind}`.toLocaleLowerCase('pt-BR').includes(query))
  archiveList.replaceChildren()
  for(const item of items){
    const link=document.createElement('a');link.className='archive-row';link.href=RELEASE_BASE+encodeURIComponent(item.file);link.setAttribute('download','')
    const copy=document.createElement('span');copy.className='archive-row-copy'
    const version=document.createElement('strong');version.textContent=`N.E.X.U.S ${item.version}`
    const kind=document.createElement('span');kind.textContent=item.kind
    copy.append(version,kind)
    const action=document.createElement('span');action.className='archive-row-action';action.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/></svg><span>Baixar</span>'
    link.append(copy,action);archiveList.append(link)
  }
  archiveEmpty.hidden=items.length>0
  archiveCount.textContent=items.length===1?'1 versão disponível':`${items.length} versões disponíveis`
}
archiveTabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>{
    archivePlatform=tab.dataset.platform
    archiveTabs.forEach(other=>{const selected=other===tab;other.setAttribute('aria-selected',String(selected));other.tabIndex=selected?0:-1})
    document.getElementById('archive-panel')?.setAttribute('aria-labelledby',tab.id)
    renderArchive()
  })
  tab.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return
    event.preventDefault();archiveTabs[(index+(event.key==='ArrowRight'?1:-1)+archiveTabs.length)%archiveTabs.length].focus()
    archiveTabs[(index+(event.key==='ArrowRight'?1:-1)+archiveTabs.length)%archiveTabs.length].click()
  })
})
archiveSearch?.addEventListener('input',renderArchive)
renderArchive()

/* Cadastro de e-mail */
const form=document.getElementById('signup'),status=document.getElementById('status'),email=document.getElementById('email')
const show=(text,kind='')=>{status.textContent=text;status.className='status '+kind}
const params=new URLSearchParams(location.search)
if(params.has('unsubscribe')){
  document.getElementById('atualizacoes').scrollIntoView()
  rpc('unsubscribe',{p_token:params.get('unsubscribe')})
    .then(()=>show('Inscrição cancelada. Você não receberá novos avisos.','ok'))
    .catch(error=>show(error.message||'Não foi possível cancelar esta inscrição.','err'))
    .finally(()=>history.replaceState(null,'',location.pathname+'#atualizacoes'))
}
email.addEventListener('input',()=>email.removeAttribute('aria-invalid'))
form.addEventListener('submit',async e=>{
  e.preventDefault()
  const data=new FormData(form),value=String(data.get('email')||'').trim()
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)){email.setAttribute('aria-invalid','true');email.focus();return show('Digite um e-mail válido, como voce@exemplo.com.','err')}
  if(data.get('consent')!=='on')return show('Marque a caixa de consentimento para receber os avisos.','err')
  const button=form.querySelector('button[type=submit]');button.disabled=true;button.textContent='Salvando…';show('')
  try{
    const result=await rpc('subscribe',{p_email:value,p_consent:true,p_company:String(data.get('company')||'')})
    show(result.already?'Este e-mail já está cadastrado. Você continuará recebendo as novidades.':'Pronto! Seu e-mail foi cadastrado. Avisaremos quando sair versão nova.','ok')
    form.reset()
  }catch(error){
    show(error.message==='Failed to fetch'?'Sem conexão no momento. Tente novamente em instantes.':error.message,'err')
  }finally{button.disabled=false;button.textContent='Cadastrar e-mail'}
})

/* ===== Engajamento: progresso, topo, demo, luz no topo, contadores ===== */
{
  const bar=document.getElementById('progress'),up=document.getElementById('topo')
  const onScroll=()=>{const m=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${m>0?scrollY/m:0})`;up.classList.toggle('on',scrollY>900)}
  addEventListener('scroll',onScroll,{passive:true});onScroll()
  up.addEventListener('click',()=>scrollTo({top:0,behavior:calm?'auto':'smooth'}))
  const hero=document.querySelector('.hero')
  if(hero&&!calm){const spot=document.createElement('div');spot.className='spot';hero.prepend(spot)
    hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();spot.style.setProperty('--sx',e.clientX-r.left+'px');spot.style.setProperty('--sy',e.clientY-r.top+'px')},{passive:true})}
  const T={
    img:['Nexus, cria uma imagem de um farol no fim da tarde.','Mandei para o gerador de imagens do seu servidor. Quando ficar pronta, eu te aviso.'],
    nota:['Anota aí: comprar café amanhã.','Anotado nas suas notas. Quer que eu te lembre de manhã?'],
    cod:['Me ajuda a corrigir esta função em Python?','Claro! Mostro o erro, devolvo o código corrigido num bloco que você pode copiar, baixar ou pré-visualizar.'],
    voz:['Nexus, que horas são em Lisboa?','Estou ouvindo. Diga “Nexus” e fale; eu respondo em voz alta, no tom que você escolheu.']
  }
  const q=document.getElementById('try-q'),a=document.getElementById('try-a'),chips=[...document.querySelectorAll('.chip')]
  const show=k=>{chips.forEach(c=>c.classList.toggle('on',c.dataset.k===k));for(const el of [q,a]){el.style.animation='none';el.offsetHeight;el.style.animation=''}q.textContent=T[k][0];a.textContent=T[k][1]}
  chips.forEach(c=>c.addEventListener('click',()=>show(c.dataset.k)));if(q)show('img')
  // contadores nos destaques do topo
  const nums=document.querySelectorAll('.stats b')
  if(!calm&&'IntersectionObserver' in window)nums.forEach(b=>{const raw=b.textContent,n=parseInt(raw);if(isNaN(n))return
    const io=new IntersectionObserver(([en])=>{if(!en.isIntersecting)return;io.disconnect();const t0=performance.now();const step=t=>{const p=Math.min((t-t0)/1200,1);b.textContent=Math.round(n*(1-(1-p)**3))+raw.replace(/^\d+/,'');if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)});io.observe(b)})
}
