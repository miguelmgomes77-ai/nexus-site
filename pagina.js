/* A página funciona sem este arquivo: aqui ficam o menu do celular, as animações, a busca de versões e o cadastro. */
// Cadastro: a chave publicável só permite chamar as funções de cadastro e cancelamento.
const SUPABASE_URL='https://ysntrwtymyycpfpqixur.supabase.co'
const SUPABASE_KEY='sb_publishable_YP-dm1MHXbTSWGjg4YEDPA_uqrZM0q1'
const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const OFF='O cadastro está fora do ar neste momento. O próprio aplicativo também avisa quando sai uma versão nova.'
const rpc=async(fn,args)=>{
  let r;try{r=await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY},body:JSON.stringify(args),signal:AbortSignal.timeout(15000)})}catch{throw Error(navigator.onLine?OFF:'Você está sem internet. Tente de novo quando ela voltar.')}
  if(!r.ok)throw Error(OFF)
}

/* Menu do celular */
const toggle=one('.menu-toggle'),menu=one('#menu')
if(toggle&&menu){
  const openMenu=v=>{menu.classList.toggle('open',v);toggle.setAttribute('aria-expanded',String(v))}
  toggle.addEventListener('click',()=>openMenu(!menu.classList.contains('open')))
  menu.addEventListener('click',e=>{if(e.target.closest('a'))openMenu(false)})
  addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){openMenu(false);toggle.focus()}})
}

/* Animações, só para quem não pediu menos movimento */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
if(!calm&&'IntersectionObserver' in window){
  const seen=new IntersectionObserver(list=>{for(const e of list)if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}},{threshold:.12,rootMargin:'0px 0px -40px 0px'})
  for(const sel of ['.head','.card','.steps li','.dl','.notice','.vs','.or','.tabs','.panels','.timeline li','.signup','.faq details','.feat','.pv','.node','.split','.privacy','.phones figure','.news-card','.cancel-card','.news-hero'])
    all(sel).forEach((el,i)=>{if(el.classList.contains('reveal'))return;el.classList.add('reveal');el.style.setProperty('--d',Math.min(i,5)*.08+'s');seen.observe(el)})
  all('.steps').forEach(el=>seen.observe(el))
}else all('.steps').forEach(el=>el.classList.add('in'))
document.addEventListener('pointermove',e=>{const el=e.target.closest?.('.card,.dl,.vs');if(!el)return;const r=el.getBoundingClientRect();el.style.setProperty('--mx',e.clientX-r.left+'px');el.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true})
const canvas=one('#dust')
if(canvas&&!calm){
  const ctx=canvas.getContext('2d');let w,h,dots=[]
  const size=()=>{const d=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);dots=Array.from({length:Math.round(Math.min(60,w*h/24000))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.4+.3,v:Math.random()*.25+.05,p:Math.random()*Math.PI*2}))}
  size();addEventListener('resize',size)
  let running=false,visible=true
  const tick=t=>{
    if(!running)return
    ctx.clearRect(0,0,w,h)
    for(const d of dots){d.y-=d.v;d.x+=Math.sin(t/3000+d.p)*.15;if(d.y<-5){d.y=h+5;d.x=Math.random()*w}ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,7);ctx.fillStyle=`rgba(236,200,120,${.25+.35*Math.sin(t/900+d.p)**2})`;ctx.fill()}
    requestAnimationFrame(tick)
  }
  const update=()=>{const should=visible&&!document.hidden;if(should&&!running){running=true;requestAnimationFrame(tick)}else if(!should)running=false}
  if('IntersectionObserver' in window)new IntersectionObserver(list=>{visible=list.some(e=>e.isIntersecting);update()}).observe(canvas)
  document.addEventListener('visibilitychange',update)
  update()
}
{
  const bar=one('#progress'),up=one('#topo')
  if(bar||up){
    const scroll=()=>{const m=document.documentElement.scrollHeight-innerHeight;if(bar)bar.style.transform=`scaleX(${m>0?scrollY/m:0})`;if(up)up.classList.toggle('on',scrollY>900)}
    addEventListener('scroll',scroll,{passive:true});scroll()
    up?.addEventListener('click',()=>scrollTo({top:0,behavior:calm?'auto':'smooth'}))
  }
}

/* Abas dos requisitos: sem JavaScript, os quatro painéis aparecem por extenso */
{
  const list=one('#requisitos .tabs'),tabs=all('#requisitos [role=tab]')
  if(list&&tabs.length){
    const pick=t=>tabs.forEach(x=>{const on=x===t,p=document.getElementById(x.getAttribute('aria-controls'));x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;if(p){p.hidden=!on;p.setAttribute('role','tabpanel');if(x.id)p.setAttribute('aria-labelledby',x.id)}})
    list.hidden=false;all('.panel-title').forEach(x=>{x.hidden=true});pick(tabs[0])
    tabs.forEach((t,i)=>{t.addEventListener('click',()=>pick(t));t.addEventListener('keydown',e=>{let n;if(e.key==='Home')n=tabs[0];else if(e.key==='End')n=tabs[tabs.length-1];else{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;n=tabs[(i+k+tabs.length)%tabs.length]}e.preventDefault();pick(n);n.focus()})})
  }
}

/* Busca nas versões anteriores */
{
  const box=one('#archive-search'),empty=one('#archive-empty'),rows=all('.archive-row')
  if(box){
  const label=box.closest('label');if(label)label.hidden=false
  box.addEventListener('input',()=>{
    // "v2.9.6", "2,9", "2.9 android" e "android  2.9" encontram o mesmo que "Android 2.9"
    const words=box.value.toLocaleLowerCase('pt-BR').replace(/,/g,'.').split(/\s+/).map(w=>w.replace(/^v(?=\d)/,'')).filter(Boolean);let n=0
    rows.forEach(r=>{const on=words.every(w=>r.dataset.busca.includes(w));r.hidden=!on;n+=on})
    all('.archive details').forEach(d=>{const some=!!d.querySelector('.archive-row:not([hidden])');d.hidden=!some;if(words.length)d.open=some})
    if(empty)empty.hidden=n>0
  })
  }
}

/* Partilhar */
{
  const b=one('#partilhar'),data={title:'N.E.X.U.S',text:'Um assistente com IA em português que roda no seu próprio computador. Grátis para Windows e Android.',url:'https://nexus-ia-oficial.netlify.app/'}
  if(b&&(navigator.share||navigator.clipboard)){b.hidden=false;b.addEventListener('click',async()=>{
    try{if(navigator.share)await navigator.share(data);else{await navigator.clipboard.writeText(data.text+' '+data.url);b.textContent='Link copiado';setTimeout(()=>{b.textContent='Partilhar o N.E.X.U.S'},2500)}}catch{}
  })}
}

/* Cadastro de e-mail */
const form=one('#signup'),status=one('#status'),email=one('#email'),show=(text,kind='')=>{if(status){status.textContent=text;status.className='status '+kind}}
if(form&&status&&email){
form.hidden=false
const token=new URLSearchParams(location.search).get('unsubscribe')
if(token){
  // cancelar pede um toque: leitores de e-mail abrem os links sozinhos para os verificar
  history.replaceState(null,'',location.pathname+'#atualizacoes')
  form.hidden=true;one('#atualizacoes')?.scrollIntoView()
  const box=document.createElement('div'),b=document.createElement('button');box.className='leave';b.className='btn';b.type='button';b.textContent='Cancelar a minha inscrição'
  box.append(b,status);form.after(box);const sh=one('.signup-text h2'),sp=one('.signup-text p');if(sh)sh.textContent='Deixar de receber os avisos';if(sp)sp.textContent='Toque no botão para sair da lista de e-mails.'
  b.addEventListener('click',async()=>{b.disabled=true;try{await rpc('unsubscribe',{p_token:token});b.hidden=true;show('Pronto. Você não receberá novos avisos.','ok');status.tabIndex=-1;status.focus()}catch(e){b.disabled=false;show(e.message,'err');b.focus()}})
  b.focus({preventScroll:true})
}
email.addEventListener('input',()=>email.removeAttribute('aria-invalid'))
const consent=form.querySelector('input[name=consent]')
consent?.addEventListener('change',()=>consent.removeAttribute('aria-invalid'))
form.addEventListener('submit',async e=>{
  e.preventDefault()
  const d=new FormData(form),value=String(d.get('email')||'').trim(),b=form.querySelector('button[type=submit]')
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)){email.setAttribute('aria-invalid','true');email.focus();return show('Digite um e-mail válido, como voce@exemplo.com.','err')}
  if(d.get('consent')!=='on'){consent?.setAttribute('aria-invalid','true');consent?.focus();return show('Marque a caixa para aceitar receber os avisos.','err')}
  b.disabled=true;b.textContent='Enviando…';show('')
  // a resposta é a mesma para um e-mail novo ou repetido: ninguém descobre aqui quem está na lista
  try{await rpc('subscribe',{p_email:value,p_consent:true,p_company:String(d.get('company')||'')});show('Pronto! Você receberá um aviso quando sair uma versão nova.','ok');form.reset();status.tabIndex=-1;status.focus()}
  catch(x){show(x.message,'err')}
  finally{b.disabled=false;b.textContent='Cadastrar e-mail'}
})
}

/* Ano do rodapé sempre atual */
{const y=new Date().getFullYear();if(y>2026)all('.copy').forEach(el=>{el.textContent='© 2026–'+y+' N.E.X.U.S'})}
