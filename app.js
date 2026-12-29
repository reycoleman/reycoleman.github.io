{
const V=window.VIDEOS,A=window.ARTISTS,$=i=>document.getElementById(i),WC=4e8; // World Cup campaign, counted as a whole
// state: gone = videos taken out of the portfolio and its totals; hl = highlighted videos for each artist
const read=()=>{const s=JSON.parse($('state').textContent);return{gone:new Set(s.gone),hl:new Set(Object.values({...window.HIGHLIGHTS,...s.hl}).flat())}};
const copy=s=>({gone:new Set(s.gone),hl:new Set(s.hl)}),same=(a,b)=>a.size===b.size&&[...a].every(x=>b.has(x));
let saved=read(),S=copy(saved),steps=[],editing=false;const open=new Set(),covers={},asked=new Set();
const f=n=>n>=1e6?(n/1e6).toFixed(1).replace('.0','')+'M':n>=1e4?Math.round(n/1e3)+'K':n>=1e3?(n/1e3).toFixed(1).replace('.0','')+'K':String(n);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const when=s=>{const[y,m]=s.split('-');return MON[m-1]+' '+y};
const paint=e=>{const u=covers[e.dataset.c];if(u)e.style.backgroundImage='url('+u+')'};
const tt=r=>/^\d{15,}$/.test(r[0]); // Marcus King and Brandi Carlile videos live on TikTok only
const link=r=>{const a=el('a');a.href=tt(r)?'https://www.tiktok.com/@'+(V.marcus.includes(r)?'marcuskingfan':'brandicentral')+'/video/'+r[0]:'https://www.instagram.com/reel/'+r[0]+'/';a.target='_blank';a.rel='noopener';const c=el('span','cov'+(r[4]?' w':''));c.dataset.c=r[0];paint(c);a.append(c);return a};
const pill=(id,n)=>id==='tiki'?'400M+':f(n); // Tiki shows the campaign total
const solo=a=>a[6]==='wc'; // shown, but never added to the total
const views=r=>r[1]+r[5]+r[6],keep=id=>V[id].filter(r=>!S.gone.has(r[0])),picks=id=>keep(id).filter(r=>S.hl.has(r[0]));
const many=(n,one,more)=>n+' '+(n===1?one:more);
const only=id=>id==='marcus'||id==='brandi',big=id=>only(id)||id==='will',more=id=>big(id)?A.find(a=>a[0]===id)[3]:0; // TikTok-only pages; more = counted videos with no cover here
const noun=(id,n)=>only(id)?many(n,'TikTok','TikToks'):many(n,'reel','reels');
const note=([id,,,xt,xy,extra])=>{const k=keep(id),t=big(id)?0:k.filter(r=>r[5]).length+xt,y=k.filter(r=>r[6]).length+xy,p=[noun(id,k.length+more(id))];if(t)p.push(many(t,'TikTok','TikToks'));if(y)p.push(many(y,'YouTube Short','YouTube Shorts'));if(extra)p.push(extra);return p.length<2?p[0]:p.slice(0,-1).join(', ')+' and '+p.at(-1)};
const totalOf=a=>a[2]+keep(a[0]).reduce((s,r)=>s+views(r),0);
// Highlight covers load with the page; an artist's other covers load only when needed
const files={cigs:['top','cigs'],vincent:['top','vincent'],meels:['top','meels'],laci:['top','laci'],emma:['emma'],cabra:['cabra'],marcus:['marcus'],tiki:['hi'],will:['hi'],alina:['alina'],brandi:['brandi']};
const need=id=>files[id].forEach(n=>{if(asked.has(n))return;asked.add(n);const s=el('script');s.src='covers-'+n+'.js';document.body.append(s)});
// Unfinished edits are kept in this browser tab, so a page update does not lose them
const DR='draft',keepDraft=()=>{try{sessionStorage.setItem(DR,JSON.stringify({gone:[...S.gone],hl:[...S.hl]}))}catch{}},dropDraft=()=>{try{sessionStorage.removeItem(DR)}catch{}};
const isDirty=()=>!same(S.gone,saved.gone)||!same(S.hl,saved.hl);
const change=fn=>{steps.push(S);S=copy(S);fn();keepDraft();draw()};
const flip=(set,i)=>set.has(i)?set.delete(i):set.add(i);

const ui={};
for(const a of A){
  const[id,name]=a,s=el('section','art'),h=el('div','hd'),big=el('b'),sub=el('p','sub'),tag=el('p','tag'),g=el('div','g'),m=el('button','more');
  s.id=id;h.append(el('h3','',name),big,sub,tag);m.id='all-'+id;m.type='button';g.id='g-'+id;
  m.onclick=()=>{flip(open,id);draw()};s.append(h,g,m);$({wc:'arts0',lh:'arts',cabra:'arts2',rep:'arts3',vi:'arts4'}[a[6]]).append(s);ui[id]={big,sub,tag,g,m};
}
const card=r=>{
  const d=el('div'),l=link(r);l.firstChild.append(el('span','go','Watch ↗'));l.append(el('strong','',r[7]||f(r[1])+' views'),el('span','dt',when(r[3])),el('span','cap',r[2]));d.append(l);
  if(editing){const out=S.gone.has(r[0]),on=S.hl.has(r[0]);d.className=(out?'gone ':'')+(on&&!out?'on':'');
    const x=el('button','x',out?'Count views again':'Don’t count views'),st=el('button','st',on?'Hide from page':'Show on page');x.type=st.type='button';x.id='x-'+r[0];st.id='s-'+r[0];
    x.setAttribute('aria-label',(out?'Count views again: ':'Don’t count views: ')+r[2]);st.setAttribute('aria-label',(on?'Hide from page: ':'Show on page: ')+r[2]);
    x.onclick=()=>{change(()=>flip(S.gone,r[0]));$(x.id)?.focus()};st.onclick=()=>{change(()=>flip(S.hl,r[0]));$(st.id)?.focus()};if(on&&!out)d.append(el('span','bdg','On the page'));if(!out)d.append(st);if(!V.tiki.includes(r))d.append(x)}
  return d};
// Shrinks the headline, menu and stats when a phone uses larger text than they have room for
const snug=()=>[document.querySelector('h1'),document.querySelector('nav .in'),...document.querySelectorAll('.view:not([hidden]) .three b')].forEach(e=>{if(!e)return;e.style.zoom='';const r=document.createRange();r.selectNodeContents(e);const st=getComputedStyle(e),wide=e.closest('.three')?e.parentNode.clientWidth-6:Math.min(e.clientWidth||1e4,document.documentElement.clientWidth-(e.tagName==='H1'?36:0)),room=wide-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight),w=r.getBoundingClientRect().width;if(room>0&&w>room+1)e.style.zoom=Math.max(.5,room/w*.99)});
function draw(){
  const lh=A.filter(a=>a[6]==='lh'),T=Object.fromEntries(A.map(a=>[a[0],totalOf(a)])),sum=l=>l.reduce((s,a)=>s+T[a[0]],0),all=WC+sum(A.filter(a=>!solo(a)));
  $('total').textContent=Math.floor(all/1e7)*10;$('lhtotal').textContent=Math.floor(sum(lh)/1e6);$('reptotal').textContent=f(T.marcus);$('vitotal').textContent=f(T.will);const co={'world-cup':'400M+','lost-highway':f(sum(lh)),republic:f(T.marcus),'cabra-music':f(T.alina+T.cabra),viralish:f(T.will)};document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=co[e.dataset.t]+' views'});
  document.querySelectorAll('#sub button').forEach(b=>{b.lastChild.textContent=pill(b.dataset.a,T[b.dataset.a])+' views'});
  for(const a of A){const id=a[0],u=ui[id],p=picks(id),n=V[id].length;
    const wc=solo(a);u.big.textContent=wc?'':f(T[id])+' views';u.sub.textContent=wc?'Some of the biggest. Their views are already part of the 400M+.':'Total from '+note(a);
    u.tag.textContent=editing?'Choose which videos show on the page, and which ones count in your totals.':wc?'':p.length===keep(id).length&&!more(id)?'Highlighted videos':many(p.length,'highlight','highlights')+' from '+noun(id,keep(id).length+more(id));
    if(p.some(r=>!covers[r[0]])&&asked.has('hi')||editing)need(id);
    const list=editing?(open.has(id)?V[id]:V[id].filter((r,i)=>i<12||S.hl.has(r[0]))):p;
    u.g.replaceChildren(...list.map(card));u.g.style.setProperty('--n',list.length||1);
    u.m.hidden=!editing||n<=12;u.m.textContent=open.has(id)?'Show fewer':(more(id)?'Show the '+n+' most viewed':'Show all '+noun(id,n))+' to choose from'}
  if(editing){const dirty=isDirty();$('edit').textContent=dirty?'Save and finish':'Done editing';$('msg').textContent=dirty?'Changes not saved. Total: '+(Math.floor(all/1e5)/10)+'M views.':'You’re editing. Nothing changes for visitors until you save.';$('ok').disabled=!dirty;$('undo').disabled=!steps.length}
  foot();fit()}
// Products page: scale the two laptops and the phone so all three fit side by side
const wrap=n=>{const f=el('div','fitbox');n.before(f);f.append(n);return f},boxes=[...document.querySelectorAll('.stage')].map(s=>wrap(s.firstElementChild));
const size=(f,k)=>{const n=f.firstElementChild;if(!n)return;const w=n.classList.contains('mac')?680:500,h=w===680?426:500;f.style.width=w*k+'px';f.style.height=h*k+'px';n.style.transform='scale('+k+')'};
const fitTools=()=>{const box=document.querySelector('.tl');if(!box.offsetParent)return;const l=[...box.children],slim=innerWidth<1000,cs=getComputedStyle(box),gap=parseFloat(cs.columnGap),inner=box.clientWidth-parseFloat(cs.paddingLeft)*2;
  const text=Math.max(...l.map(t=>[...t.children].slice(1).reduce((s,e)=>s+e.offsetHeight,0)+26)),one=getComputedStyle(document.body).overflowY==='hidden',room=one?box.clientHeight-parseFloat(cs.paddingTop)-text-8:620;
  const col=slim?l[0].clientWidth:(inner-gap*2)/3,km=slim?col/680:Math.min(col*.97/680,room/426),kp=slim?Math.min(1,col/500):km*426/500;
  // three equal columns, so the middle laptop sits in the center of the page
  l.forEach((t,i)=>{size(boxes[i],i<2?km:kp);if(!slim)t.style.width=col+'px';else t.style.width='';t.querySelector('.stage').style.minHeight=(slim?0:Math.max(426*km,500*kp))+'px'})};
// Click a screen to see it up close, with its full description
const dlg=$('big');let from=null;
const again=()=>document.querySelectorAll('.vd video,.gal video:not([hidden])').forEach(v=>v.play().catch(()=>{})); // moving a video in the page pauses it
const fitBig=()=>{if(!from)return;const n=$('big-b').firstElementChild.firstElementChild,mac=n.classList.contains('mac'),W=$('big-b').clientWidth-60,H=$('big-b').clientHeight-44;size($('big-b').firstElementChild,mac?Math.max(Math.min(W/680,H/426),0):Math.min(W/500,H/500))};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,pages=g=>[...g.querySelectorAll('img,video')];
const turnTo=(g,n)=>pages(g).forEach((m,i)=>{m.hidden=i!==n;if(m.tagName==='VIDEO'){if(i!==n)m.pause();else if(!still){m.currentTime=0;m.play().catch(()=>{})}}});
// The MCP walkthrough plays to the end before the laptop moves on, and repeats when enlarged
const midway=g=>{const v=g.querySelector('video:not([hidden])');return v&&!v.paused&&!v.ended};
document.querySelectorAll('.gal video').forEach(v=>v.onended=()=>{const g=v.closest('.gal');if(v.getAttribute('src').startsWith('analytics')){if(!v.hidden){turnTo(g,1);if(hands)[...$('big-s').children].forEach((x,i)=>x.setAttribute('aria-pressed',i===1))}return}setTimeout(()=>{if(hands){if(!v.hidden){v.currentTime=0;v.play().catch(()=>{})}}else if(!v.hidden){const l=pages(g);turnTo(g,(l.indexOf(v)+1)%l.length)}},900)});
// Buttons for the pages inside a laptop
const tabs=g=>{const l=g?pages(g):[];$('big-s').hidden=l.length<2;$('big-s').replaceChildren(...l.map((m,i)=>{const b=el('button','',m.dataset.n);b.type='button';b.setAttribute('aria-pressed',!m.hidden);b.onclick=()=>{hands=true;turnTo(g,i);[...$('big-s').children].forEach(x=>x.setAttribute('aria-pressed',x===b))};return b}))};
// The device flies from its place on the page toward you, then settles
const between=(at,to)=>`translate(${at.left+at.width/2-to.left-to.width/2}px,${at.top+at.height/2-to.top-to.height/2}px) scale(${at.width/to.width})`;
const fly=(f,at)=>{if(still||!at.width)return;const to=f.getBoundingClientRect();dlg.classList.add('fly');f.animate([{transform:between(at,to),easing:'cubic-bezier(.5,0,.15,1)'},{transform:'scale(1.045)',offset:.74,easing:'cubic-bezier(.4,0,.3,1)'},{transform:'scale(.994)',offset:.9,easing:'ease-out'},{transform:'none'}],{duration:950}).onfinish=()=>dlg.classList.remove('fly')};
let leaving=false;const away=()=>{if(leaving)return;const f=$('big-b').firstElementChild,i=boxes.indexOf(from[0]);if(still){dlg.close();return}
  leaving=true;const to=f.getBoundingClientRect(),b=from[0].getBoundingClientRect();dlg.classList.add('fly','out');f.animate([{transform:'none'},{transform:between(b,to)}],{duration:520,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'}).onfinish=()=>{leaving=false;dlg.classList.remove('fly','out');dlg.close()}};
dlg.addEventListener('cancel',e=>{e.preventDefault();away()});
document.querySelectorAll('.op-b').forEach((b,i)=>b.onclick=()=>{const t=b.closest('.tool');from=[boxes[i],b];const at=boxes[i].getBoundingClientRect(),f=el('div','fitbox');f.append(boxes[i].firstElementChild);$('big-b').replaceChildren(f);$('big-t').textContent=t.querySelector(':scope>h3').textContent;$('big-p').innerHTML=t.querySelector('.full').innerHTML;$('big-f').innerHTML=t.querySelector('.ft').innerHTML;hands=true;tabs(f.querySelector('.gal'));dlg.showModal();fitBig();again();fly(f,at)});
dlg.addEventListener('close',()=>{if(!from)return;from[0].append($('big-b').firstElementChild.firstElementChild);const b=from[1];from=null;hands=false;fitTools();again();b.focus()});$('big-x').onclick=away;$('big-b').onclick=e=>{if(e.target===e.currentTarget)away()};
$('big-n').onclick=()=>{const l=[...document.querySelectorAll('.op-b')],n=l[(l.indexOf(from[1])+1)%l.length];dlg.addEventListener('close',()=>n.click(),{once:true});dlg.close()};
addEventListener('resize',fitBig);
let swap=0,hands=false; // the laptops move through their pages by themselves
const turn=on=>{clearInterval(swap);document.querySelectorAll('.gal video').forEach(v=>{if(!on)v.pause();else if(!still&&!v.hidden){v.currentTime=0;v.play().catch(()=>{})}});if(on&&!matchMedia('(prefers-reduced-motion:reduce)').matches)swap=setInterval(()=>{if(!hands)document.querySelectorAll('.gal').forEach(g=>{if(midway(g))return;const l=pages(g);turnTo(g,(l.findIndex(m=>!m.hidden)+1)%l.length)})},5000)};
// The agent's text thread plays on a loop while the page is on screen
// The clips and the finished video are a Cabra reel: instagram.com/reel/DHxIDkTgD_E
// It is cut from 7 clips. CLIPS holds where each one starts in the finished video, in seconds
const CLIPS=[0,4.13,6.77,9.67,12.47,15.7,36.1],clipPic=k=>'url(clip-'+(k+1)+'.webp)';
const pic=()=>{const d=el('div','cl r');CLIPS.forEach((_,k)=>{const s=el('span');s.style.backgroundImage=clipPic(k);d.append(s)});return d},vid=()=>{const d=el('div','vd'),v=el('video');v.muted=v.playsInline=v.loop=true;v.preload='auto';v.poster='show-1.webp';v.src='show.mp4';if(!matchMedia('(prefers-reduced-motion:reduce)').matches){v.autoplay=true;v.play().catch(()=>{})}d.append(v);return d};
const typing=()=>{const d=el('div','bb dots');d.append(el('u'),el('u'),el('u'));return d},stamp=()=>{const d=el('div','tm2');d.append(el('b','','Today'),' 2:21 AM');return d};
const TH=[stamp,pic,()=>el('div','bb r','cut these into one video'),()=>el('div','dv r','Delivered'),typing,vid,()=>el('div','bb','done. opened on the empty tent so the crowd hits harder'),()=>el('div','bb r','love it, post at 6')],WAIT=[1900,1300,900,1700,10900,4500,2600,49500]; // the last wait lets the whole video play
let beat=0,playing=false;const put=i=>{const m=$('msgs');m.querySelector('.dots')?.remove();if(i>3)m.querySelector('.dv')?.remove();m.append(TH[i]())};
// The second phone: what the agent does while the thread runs
let jobs=[],sync=0;const later=(ms,f)=>jobs.push(setTimeout(f,ms)),say=(s,c='on',n='')=>{$('ag-s').textContent=s;$('ag-n').textContent=n;$('ag-s').parentNode.className='ast '+c};
// Every caption in the video, as its own text layer: [start, end, words, track, height in the frame]
const CAP=[[0,4,'I played the biggest party Rutgers University has ever seen',0,25],[2,4,'(Watch till end)',1,82],[4,7,'Setting up',0,26.5],[7,10,'Screen arrived',0,26.5],[10,12,'soundcheck',0,26.5],[12,16,'Opener',0,26.5],[13,15,'Shoutout K1RAN',1,33.5],[17,20,'SHOW TIME',0,33.5],[24.500,26.500,'*they were so loud',0,25.5],[29.500,32,'🤯🤯',0,25.5],[42,45,'this flip is 🤮',0,25.5],[52,54,'what a crazy night',0,25.5]],PX=26,LEN=57.2;
const at=(s,glide=0)=>{$('ag-k').style.transition=glide?'transform '+glide+'ms cubic-bezier(.3,.7,.2,1)':'none';$('ag-k').style.transform='translateX('+(64-s*PX)+'px)';$('ag-t').textContent='0:'+String(Math.floor(s)).padStart(2,'0')+'.'+Math.floor(s%1*10)};
const shot=(k,cap)=>{const s=$('ag-f').style;s.backgroundImage=cap?'url(agent-caps.webp)':clipPic(k);s.backgroundSize=cap?'1200% 100%':'100% 100%';s.backgroundPosition=cap?k*100/11+'% 0':'0 0'};
const seg=k=>{const c=el('i');c.style.width=((CLIPS[k+1]??LEN)-CLIPS[k])*PX-1.2+'px';c.style.backgroundImage=clipPic(k);$('ag-c').append(c)};
// The waiting screen: three empty slots, then the clips that were texted in
const fan=got=>{const f=document.querySelector('#ag-e .fan');f.replaceChildren(...(got?CLIPS:[0,1,2]).map((_,k)=>{const s=el('span');if(got)s.style.backgroundImage=clipPic(k);return s}))};
const layer=(c,on)=>{const e=el('span',on?'on':'',c[2]);e.style.left=c[0]*PX+'px';e.style.width=(c[1]-c[0])*PX-2+'px';$(c[3]?'ag-q':'ag-p').append(e)};
const rule=()=>{const r=document.querySelector('.aru');if(!r.firstChild)for(let s=0;s<57;s+=5){const e=el('s','',s+'s');e.style.left=s*PX+'px';r.append(e)}};
// While the finished video plays in the thread, the editor plays the same frame
const follow=()=>{const v=document.querySelector('.msgs .vd video'),c=$('ag-cv');if(v&&v.readyState>1){c.hidden=false;c.getContext('2d').drawImage(v,0,0,c.width,c.height);at(Math.min(v.currentTime,LEN))}sync=requestAnimationFrame(follow)};
const quiet=()=>{jobs.forEach(clearTimeout);jobs=[];cancelAnimationFrame(sync)};
const agent=i=>{const on=(id,v)=>$(id).classList.toggle('on',v),ask=(c,a,b)=>{$('ag-e').className=c;$('ag-e1').textContent=a;$('ag-e2').textContent=b};
  if(i===0){quiet();rule();['ag-c','ag-p','ag-q'].forEach(x=>$(x).replaceChildren());['ag-f','ag-m','ag-h','ag-x','ag-z'].forEach(x=>on(x,false));$('ag-cv').hidden=$('ag-b').hidden=true;$('ag-e').hidden=false;fan();ask('','Text me your clips','I’ll cut, caption and send it back');$('ag-x').textContent='Export';$('ag-v').textContent='Waiting for a text';at(0);shot(0);say('Ready','')}
  if(i===1){fan(true);ask('got',CLIPS.length+' clips received','Saving them to your library');say('Clips received')}
  if(i===3){ask('got scan','Watching your clips','Finding the best moments');$('ag-v').textContent='v1 · first cut';say('Watching your clips')}
  if(i===4){later(500,()=>{$('ag-e').hidden=true;on('ag-f',true);on('ag-h',true)});
    CLIPS.forEach((t,k)=>later(600+k*340,()=>{seg(k);shot(k);at(t,300);say('Placing clips','on',k+1+' of '+CLIPS.length)}));
    later(3100,()=>{on('ag-m',true);at(0,700);say('Cutting to the beat')});
    CAP.forEach((c,k)=>later(4100+k*360,()=>{layer(c,true);shot(k,true);at(c[0]+.4,300);const b=$('ag-b');b.hidden=false;b.className=c[2].length>30?'big':'';b.style.top=c[4]+'%';b.style.left=k>7?'73%':k===7?'52%':'50%';b.style.animation='none';b.offsetWidth;b.style.animation='';say('Adding captions','on',k+1+' of '+CAP.length)}));
    later(8600,()=>{$('ag-b').hidden=true;at(0,600);shot(0,true);on('ag-x',true);say('Exporting')});
    later(9500,()=>{on('ag-z',true);$('ag-x').textContent='Sent';$('ag-v').textContent='v1 · delivered';say('Sent to your phone','ok')})}
  if(i===5)later(300,follow);
  if(i===7)later(1200,()=>{$('ag-v').textContent='v1 · approved';say('Scheduled for 6:00 PM','ok')})};
const step=i=>{if(!playing)return;if(i===0)$('msgs').replaceChildren();put(i);agent(i);beat=setTimeout(()=>step((i+1)%TH.length),WAIT[i])};
const chat=on=>{if(on===playing)return;playing=on;clearTimeout(beat);quiet();if(!on)return;if(matchMedia('(prefers-reduced-motion:reduce)').matches){$('msgs').replaceChildren();TH.forEach((_,i)=>put(i));CLIPS.forEach((_,k)=>seg(k));rule();CAP.forEach(c=>layer(c));at(0);shot(0,true);$('ag-e').hidden=true;$('ag-v').textContent='v1 · delivered';['ag-f','ag-m','ag-h','ag-x'].forEach(x=>$(x).classList.add('on'));$('ag-x').textContent='Sent';say('Sent to your phone','ok')}else step(0)};
// Covers always show the whole 9:16 thumbnail: use the biggest size that fits the free space
const fit=()=>{fitTools();if(editing)return;const g=[...document.querySelectorAll('.g')].find(e=>e.offsetParent);if(!g||!g.firstChild)return;
  const n=g.children.length,phone=innerWidth<700,gap=n>6?12:14,wide=phone?innerWidth*.62:(g.clientWidth-gap*(n-1))/n,k=g.querySelector('a'),text=[...k.children].slice(1).reduce((s,e)=>s+e.offsetHeight,0)+10;
  const tall=getComputedStyle(document.body).overflowY==='hidden'?g.clientHeight-text:640;g.style.setProperty('--c',Math.floor(Math.max(phone?108:innerWidth<1000?116:70,Math.min(wide,tall*.5625,phone?999:380)))+'px')};
addEventListener('resize',()=>fit());document.fonts?.ready.then(()=>fit());
// One line under the videos says what the totals include
const foot=()=>{const T=!$('tools').hidden;$('hl').textContent=T?'':'These are highlights only.';if(T){$('foot').innerHTML='Click a screen to see it up close. Sample data shown. <span class="fc">Bakery footage, edited: <a href="https://commons.wikimedia.org/wiki/File:Reflet_boulangerie.webm" target="_blank" rel="noopener">Lycée Georges Baptiste</a> (<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Macro_Espresso_Process.webm" target="_blank" rel="noopener">Scott Schiller</a> (<a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a>).</span>';return}
  const a=A.find(a=>!$(a[0]).hidden&&!$(a[0]).closest('.view').hidden);if(!a)return;$('foot').textContent=ui[a[0]].sub.textContent.replace(/\.?$/,'.');
  // The first big number is always the artist on screen
  const v=$(a[0]).closest('.view');v.querySelectorAll('[data-for]').forEach(e=>{e.hidden=e.dataset.for!==a[0]});
  v.querySelectorAll('.one').forEach(o=>{const l=o.dataset.label;o.firstChild.textContent=f(totalOf(a))+(l?'':' views');o.lastChild.textContent=l||'from '+a[1]})};
const mode=on=>{editing=on;document.body.classList.toggle('ed',on);$('save').hidden=!on;$('edit').textContent=on?'Done editing':'Edit my videos';draw()};
$('edit').onclick=()=>{if(editing&&isDirty())save();else mode(!editing)};
$('undo').onclick=()=>{if(steps.length)S=steps.pop();keepDraft();draw()};
$('cancel').onclick=()=>{S=copy(saved);steps=[];dropDraft();mode(false)};
let self=null;
window.Covers=o=>{for(const i in o)if(!covers[i]?.startsWith('c/')&&!(covers[i]?.length>o[i].length&&!o[i].startsWith('c/')))covers[i]=o[i];document.querySelectorAll('.cov').forEach(e=>{if(o[e.dataset.c])paint(e)});if(!asked.has('hi')){asked.add('hi');draw()}};
// Filters: a company, then an artist where the company has more than one
const cos=[...document.querySelectorAll('.view')].map(v=>v.id),part={'world-cup':'wc','lost-highway':'lh',republic:'rep','cabra-music':'cabra',viralish:'vi'},last={};let here='';
const listOf=co=>A.filter(a=>a[6]===part[co]);
const PR=['social','growth','agent'];
// Arrows: slide from one company to the next
const ring=[...document.querySelectorAll('#m-content a')].map(l=>[l.hash.slice(1),l.textContent.trim()]);
const hop=co=>{const n=ring.findIndex(r=>r[0]===co),h=$('hop');h.hidden=n<0;if(n<0)return;[['hop-l',-1,'Previous: '],['hop-r',1,'Next: ']].forEach(([id,d,w])=>{const r=ring[(n+d+ring.length)%ring.length],b=$(id);b.querySelector('span').textContent=r[1];b.setAttribute('aria-label',w+r[1]);b.dataset.to=r[0]})};
let gliding=false;const glide=d=>{const to=$(d<0?'hop-l':'hop-r').dataset.to;if(gliding||editing||$('hop').hidden)return;if(still){go(to,true);return}
  gliding=true;const parts=[$('sub'),document.querySelector('main')],run=(k,o)=>Promise.all(parts.map(e=>e.animate(k,o).finished.catch(()=>{})));
  run([{transform:'none',opacity:1},{transform:`translateX(${-d*90}px)`,opacity:0}],{duration:200,easing:'cubic-bezier(.5,0,.9,.5)'}).then(()=>{go(to,true);gliding=false;run([{transform:`translateX(${d*130}px)`,opacity:0},{transform:'none',opacity:1}],{duration:480,easing:'cubic-bezier(.15,.8,.2,1)'})})};
$('hop-l').onclick=()=>glide(-1);$('hop-r').onclick=()=>glide(1);
addEventListener('keydown',e=>{if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.metaKey&&!e.altKey&&!dlg.open&&!document.querySelector('.dd>[aria-expanded=true]'))glide(e.key==='ArrowLeft'?-1:1)});
// The note on how views are counted closes with its x, Escape or a click elsewhere
{const n=$('how-x').closest('details');$('how-x').onclick=()=>{n.open=false;n.firstElementChild.focus()};addEventListener('pointerdown',e=>{if(!n.contains(e.target))n.open=false});addEventListener('keydown',e=>{if(e.key==='Escape')n.open=false})}
function go(id,push){if(!id)id='home';const want=PR.includes(id)?id:'';if(want)id='tools';
  let co=cos.includes(id)?id:cos.find(c=>listOf(c).some(a=>a[0]===id))||cos[0];const list=listOf(co),art=list.find(a=>a[0]===id)||list.find(a=>a[0]===last[co])||list[0];
  if(art)last[co]=art[0];
  document.querySelectorAll('.view').forEach(v=>{v.hidden=v.id!==co});list.forEach(a=>{$(a[0]).hidden=a!==art});
  document.querySelectorAll('nav a').forEach(t=>{const on=t.hash==='#'+(want||co);t.setAttribute('aria-current',on)});
  document.body.classList.toggle('tools',co==='tools');document.body.classList.toggle('home',co==='home');document.body.classList.toggle('about',co==='about');document.querySelector('.subh').textContent=co==='tools'?'I built everything on this page. Hire me and I’ll bring these skills to your team.':'I grow audiences on social media and build the tools that make it scalable.';$('sub').hidden=!list.length;$('sub').replaceChildren(...list.map(a=>{const b=el('button');b.type='button';b.id='f-'+a[0];b.dataset.a=a[0];b.setAttribute('aria-pressed',a===art);b.append(a[0]==='tiki'?'tikibeen1':a[1],el('b','',pill(a[0],totalOf(a))+' views'));b.onclick=()=>{go(a[0],true);$(b.id).focus({preventScroll:true})};return b}));
  if(art&&!$('sub').hidden){const b=$('f-'+art[0]);$('sub').scrollLeft=b.offsetLeft-$('sub').clientWidth/2+b.offsetWidth/2}
  chat(co==='tools');turn(co==='tools');const now=want||(list.length>1?art[0]:co),dd=co==='home'||co==='about'?null:$(co==='tools'?'dd-products':'dd-content');
  document.querySelectorAll('.dd').forEach(d=>{const on=d===dd,em=d.querySelector('em'),t=d.id==='dd-content'&&on?document.querySelector('nav a[href="#'+co+'"]'):null;d.classList.toggle('on',on);em.replaceChildren(...(t?[...t.childNodes].map(n=>n.cloneNode(true)):[]))});
  if(co==='tools'){const box=document.querySelector('.tl'),t=want&&$('p-'+want);if(!t){clearTimeout(go.t);delete box.dataset.pick;box.scrollTo({left:0})}if(t){box.scrollTo({left:t.offsetLeft-box.offsetLeft-(box.clientWidth-t.offsetWidth)/2,behavior:'smooth'});box.dataset.pick=want;clearTimeout(go.t);go.t=setTimeout(()=>{delete box.dataset.pick},2200)}}
  if(push&&now!==here)try{history.pushState(null,'','#'+now)}catch{}
  hop(co);foot();snug();fit();here=now;try{sessionStorage.setItem('page',now)}catch{}
}
addEventListener('click',e=>{const l=e.target.closest?.('nav a[href^="#"],.nm,#home a');if(!l||e.metaKey||e.ctrlKey)return;e.preventDefault();go(l.hash.slice(1),true);shut()});
const shut=x=>document.querySelectorAll('.dd').forEach(d=>{if(d===x)return;d.querySelector('.menu').hidden=true;d.firstChild.setAttribute('aria-expanded',false)});
document.querySelectorAll('.dd>button').forEach(b=>b.onclick=()=>{const m=b.nextSibling;shut(b.parentElement);m.hidden=!m.hidden;b.setAttribute('aria-expanded',!m.hidden)});
addEventListener('pointerdown',e=>{if(!e.target.closest('.dd'))shut()});addEventListener('keydown',e=>{if(e.key==='Escape'){const b=document.querySelector('.dd>[aria-expanded=true]');shut();b?.focus()}});
document.addEventListener('visibilitychange',()=>chat(!document.hidden&&!$('tools').hidden));
addEventListener('popstate',()=>go(location.hash.slice(1)));
draw();
let first=location.hash.slice(1);if(!first)try{first=sessionStorage.getItem('page')||''}catch{}
go(first);
history.scrollRestoration='manual';scrollTo(0,0);addEventListener('load',()=>setTimeout(()=>{scrollTo(0,0)}));document.fonts?.ready.then(snug);[300,1200].forEach(t=>setTimeout(snug,t));if(window.ResizeObserver)new ResizeObserver(()=>requestAnimationFrame(snug)).observe(document.querySelector('.subh'));addEventListener('resize',snug);
const show=()=>{$('edit').hidden=false;try{const d=JSON.parse(sessionStorage.getItem(DR)||'null');if(d){S={gone:new Set(d.gone),hl:new Set(d.hl)};if(isDirty())mode(true);else dropDraft()}}catch{}};

}
// Home: the wall of videos really plays. One small video holds every clip; it's drawn three times down a canvas so it can scroll without end
{const w=document.querySelector('.wall'),c=w.querySelector('canvas'),x=c.getContext('2d',{alpha:false}),h=c.height/3;let v,last=-1,on=0;
const home=()=>document.body.classList.contains('home'),quiet=matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData;
const draw=()=>{if(v.currentTime!==last&&v.readyState>1){last=v.currentTime;for(let i=0;i<3;i++)x.drawImage(v,0,i*h,c.width,h);w.classList.add('on')}};
const loop=()=>{if(v.paused){on=0;return}draw();setTimeout(()=>requestAnimationFrame(loop),50)};
const go=()=>{if(quiet)return;if(!home()||document.hidden){v?.pause();return}if(!v){v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.onplaying=()=>{if(!on){on=1;loop()}};v.src='wall.mp4';w.append(v)}if(v.paused)v.play().catch(()=>{})};
const soon=()=>setTimeout(go,60);document.readyState==='complete'?soon():addEventListener('load',soon);new MutationObserver(soon).observe(document.body,{attributeFilter:['class']});document.addEventListener('visibilitychange',soon);addEventListener('touchend',()=>{if(v?.paused)go()},{passive:true})}
// wall end
