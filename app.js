const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const looks=[
 ['The City Edit','Charcoal Crew','Indigo Denim','Retro Runner',78,98,149],
 ['Off Duty','Heavyweight Tee','Washed Denim','Court Low',42,108,119],
 ['Earth Tones','Olive Knit','Cocoa Trouser','Suede Derby',85,95,135],
 ['After Hours','Black Box Tee','Sky Denim','Mono Trainer',48,110,145],
 ['Rust & Stone','Rust Sweater','Slate Denim','Black Derby',89,99,139],
 ['Soft Focus','Cloud Crew','Ice Denim','Studio Low',79,109,125]
];
const main=$('main'),dialog=$('dialog'),content=$('#content');
let active=0,mode=0,timer=null,bag=[],start=null,block=false;
try{bag=JSON.parse(localStorage.runwayItems||'[]')}catch{}
function save(){ $('#bag span').textContent=bag.length;try{localStorage.runwayItems=JSON.stringify(bag)}catch{} }
save();
function button(parent,cls,html,fn,label){
 const b=document.createElement('button');b.className=cls;b.innerHTML=html;b.onclick=fn;
 if(label)b.setAttribute('aria-label',label);parent.append(b);return b
}
const models=looks.map(([title],i)=>{
 const el=document.createElement('div');el.className='figure';main.append(el);
 button(el,'model','<img draggable="false" src="madhav-'+i+'.webp" alt="Madhav — '+title+'">',()=>{if(!block)i===active?showLook():select(i)},title);
 button($('#steps'),'','0'+(i+1),()=>select(i),title);
 return el
})
function position(){
 let w=main.clientWidth,mobile=w<=740;
 models.forEach((el,i)=>{
  let d=(i-active+9)%6-3,a=Math.abs(d),x,s,blur=0,opacity=1;
  if(mode===0){
   x=50+d*(mobile?36:20.6);s=[1,.85,.74,.55][a];blur=a*(mobile?1.6:2);if(a===3)opacity=0
  }else if(mode===1){
   x=mobile?30+d*48:38+d*24;s=d===0?1:d===1?.95:.76;blur=d===0||d===1?0:3;if(a===3)opacity=0
  }else{
   d=(i-active+6)%6;x=(mobile?71:73)-d*(mobile?29:12);s=1/(1+.30*d);if(x<0)opacity=0
  }
  const h=main.clientHeight*.9;
  if(mode!==2&&w>740)s*=Math.min(1,w*.66/h);
  el.style.left='0';el.style.transform='translateX(calc('+x*w/100+'px - 50%)) scale('+s+')';
  el.style.zIndex=i===active?10:Math.round(s*8);el.style.opacity=opacity;el.style.filter='blur('+blur+'px)';
  el.firstChild.disabled=!opacity;el.firstChild.style.pointerEvents=opacity?'auto':'none'
 })
}
function crop(i,j,hero=false){return '<span class="crop part'+j+(hero?' hero':'')+'"><img alt="" src="madhav-'+i+'.webp"></span>'}
function row(parent,i,j){
 button(parent,'row',crop(i,j)+'<div><small>MADX / 0'+(j+1)+'</small><b>'+looks[i][j+1]+'</b>$'+looks[i][j+4]+'.00</div><em>+</em>',()=>detail(i,j))
}
function select(i){
 active=(i+6)%6;const data=looks[active];
 all('nav button').forEach((b,k)=>b.classList.toggle('current',k===mode));
 all('#steps button').forEach((b,k)=>b.classList.toggle('current',k===active));
 all('.pin').forEach(p=>p.remove());
 $('#edit').textContent=$('.heading b').textContent=data[0];$('#products').replaceChildren();
 [28,62,95].forEach((y,j)=>{
  const pin=button(models[active],'pin','<i>'+(j+1)+'</i><span>'+data[j+1]+'</span>',()=>{if(!block)detail(active,j)});
  pin.style.top=y+'%';if(mode===2&&innerWidth<=740){pin.style.flexDirection='row-reverse';pin.style.transform='translate(calc(-100% + 12px),-50%)'}
  row($('#products'),active,j)
 });
 $('#products').scrollLeft=0;position()
}
function stop(){clearInterval(timer);timer=null;$('#play').textContent='▶';$('#play').ariaLabel='Play runway'}
$('#play').onclick=()=>{if(timer)return stop();$('#play').textContent='Ⅱ';$('#play').ariaLabel='Pause runway';select(active+1);timer=setInterval(()=>select(active+1),3500)}
$('#prev').onclick=()=>select(active-1);$('#next').onclick=()=>select(active+1);
$('#logo').onclick=()=>{stop();mode=0;select(0)};
all('nav button').forEach((b,i)=>b.onclick=()=>{mode=i;select(active)});
onresize=()=>select(active);
onkeydown=e=>{if(!dialog.open&&['ArrowLeft','ArrowRight'].includes(e.key))select(active+(e.key==='ArrowRight'?1:-1))};
main.onpointerdown=e=>{start=e.clientX;block=false};
main.onpointercancel=()=>start=null;
window.addEventListener('pointerup',e=>{if(start===null)return;let delta=e.clientX-start;start=null;if(Math.abs(delta)>38){block=true;select(active+(delta<0?1:-1));setTimeout(()=>block=false,320)}});
let wheelTime=0;
main.onwheel=e=>{let d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(d)>12&&Date.now()-wheelTime>740){wheelTime=Date.now();select(active+Math.sign(d))}};
function openPanel(html){stop();content.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function showLook(){openPanel('<small>LOOK 0'+(active+1)+' / 06</small><h2>'+looks[active][0]+'</h2>');for(let j=0;j<3;j++)row(content,active,j)}
$('#edit').onclick=showLook;
function detail(i,j){
 const item=looks[i],sizes=j===2?['7','8','9','10','11']:j===1?['28','30','32','34','36']:['XS','S','M','L','XL'];
 openPanel(crop(i,j,true)+'<small>'+item[0].toUpperCase()+'</small><h2>'+item[j+1]+'</h2>$'+item[4+j]+'.00<br><br>Choose size'+(j===2?' (US)':'')+'<div class="sizes"></div>');
 const add=button(content,'action','Select a size',()=>{});add.disabled=true;
 sizes.forEach(size=>button($('.sizes'),'',size,e=>{
 all('.sizes button').forEach(b=>b.classList.remove('current'));e.currentTarget.classList.add('current');
 add.disabled=false;add.textContent='Add to bag';add.onclick=()=>{bag.push({i,j,size});save();showBag()}
 }));
 button(content,'','← View full look',showLook)
}
function showBag(){
 openPanel('<small>MADX RUNWAY</small><h2>Your bag ('+bag.length+')</h2>');
 let total=0;
 bag.forEach(({i,j,size},k)=>{
 let price=looks[i][j+4];total+=price;
 const r=button(content,'row',crop(i,j)+'<div><b>'+looks[i][j+1]+'</b>Size <span></span> · $'+price+'.00</div><em>×</em>',()=>{bag.splice(k,1);save();showBag()},'Remove '+looks[i][j+1]);
 r.querySelector('div span').textContent=size
 });
 content.insertAdjacentHTML('beforeend','<p>'+(bag.length?'Subtotal · $'+total+'.00':'Your bag is empty.')+'</p><p>Demo store. Items are saved on this device. No payments or orders are processed.</p>');
 button(content,'action','Back to the runway',()=>dialog.close())
}
$('#bag').onclick=showBag;$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.clientX<dialog.getBoundingClientRect().left)dialog.close()};
select(0)
