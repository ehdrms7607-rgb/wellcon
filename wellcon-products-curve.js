(()=>{
const hero=document.querySelector('.product-list-hero'), grid=document.querySelector('main .catalog-grid')
if(!hero||!grid||hero.querySelector('.wcs'))return
const items=Array.from(grid.querySelectorAll(':scope > .catalog-card')).map(card=>{
 const img=card.querySelector('img')
 return {card,url:img?.getAttribute('data-src')||img?.getAttribute('src'),name:card.querySelector('.product-model-name')?.textContent.trim()||img?.alt||card.querySelector('h3')?.textContent.trim()}
}).filter(x=>x.url)
const N=items.length
if(!N)return
const css=document.createElement('style')
css.textContent=`
.product-list-hero{position:relative!important;isolation:isolate;overflow:hidden}
.product-list-hero>.container{position:relative;z-index:2;pointer-events:none}
.product-list-hero>.container a{pointer-events:auto}
.product-list-hero h1{max-width:46%;word-break:keep-all;overflow-wrap:anywhere}
.wcs{position:absolute;z-index:5;right:max(4%,calc(50% - 680px));width:min(49%,740px);top:52%;transform:translateY(-50%);color:white;text-align:center;touch-action:pan-y;user-select:none;font:14px Arial,sans-serif}
.wcs .stage{position:relative;perspective:1050px;height:var(--sh);width:100%}
.wcs button{appearance:none!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important;color:white!important;cursor:pointer;min-width:0;min-height:0;font:inherit}
.wcs button:focus-visible{outline:2px solid #ff3647}
.wcs .shot{position:absolute;top:0;left:50%;height:100%;width:min(58%,calc(var(--sh) * 1.52));transform:translateX(-50%);transition:none;overflow:hidden;border-radius:12px;box-shadow:0 15px 35px #0009!important}
.wcs .shot img{display:block;width:100%!important;height:100%!important;object-fit:cover!important;pointer-events:none;border-radius:inherit}
.wcs .controls{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:14px;position:relative;z-index:4}
.wcs .controls button{height:34px;width:34px;font-size:22px}
.wcs .controls button:last-child{font-size:13px}
.wcs .controls button:hover{color:#ff4252!important}
.wcs .controls b{font-size:15px;letter-spacing:.6px}
.wcs .controls span{font-size:11px;color:#bbb;font-variant-numeric:tabular-nums;border-left:2px solid #df1426;padding-left:10px}
.wcs [hidden]{display:none!important}
@media(max-width:850px){
main .product-list-hero{height:auto!important;display:block!important;padding:98px 0 20px!important}
.product-list-hero h1{max-width:100%;font-size:clamp(22px,5vw,36px)!important}
.wcs{position:relative;top:auto;right:auto;transform:none;margin:24px auto 0;width:96%}
.wcs .controls{gap:4px}.wcs .controls b{font-size:13px}}
@media(prefers-reduced-motion:reduce){.wcs .shot{transition:none}}
`
document.head.append(css)
const root=document.createElement('div')
root.className='wcs'
root.setAttribute('role','region');root.setAttribute('aria-label','제품 슬라이드')
root.innerHTML='<div class="stage"></div><div class="controls"><button aria-label="이전 제품">‹</button><b></b><span></span><button aria-label="다음 제품">›</button><button></button></div>'
hero.append(root)
const stage=root.firstChild,[prev,next,pause]=root.querySelectorAll('button'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
function resize(){root.style.setProperty('--sh',Math.min(278,root.clientWidth*.41,innerWidth<=850?280:Math.max(90,hero.clientHeight*.63-18))+'px')}
resize();new ResizeObserver(resize).observe(hero)
let index=0,paused=reduce,hover=false,visible=true,timer,start,busy=false,offset=0
const mod=n=>(n%N+N)%N
function schedule(){
 clearTimeout(timer)
 pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'자동 재생':'일시 정지')
 if(!busy&&N>1&&!paused&&!hover&&visible&&!document.hidden&&!start)timer=setTimeout(()=>move(1),4000)
}
function jump(){
 const target=items[index].card
 const input=grid.parentElement.querySelector('.page-product-search input')
 if(input?.value){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}))}
 const page=Math.floor(Array.from(grid.children).filter(x=>x.matches('.catalog-card,.product-card')).indexOf(target)/9)+1
 grid.parentElement.querySelector('.wc-product-pages button[data-page="'+page+'"]')?.click()
 requestAnimationFrame(()=>{target.scrollIntoView({block:'center',behavior:reduce?'instant':'smooth'});target.tabIndex=-1;target.focus({preventScroll:true});if(!reduce)target.animate([{outline:'2px solid #e60012'},{outline:'2px solid transparent'}],1800)})
}
css.textContent+=`
.wcs .stage{perspective:calc(var(--sh)*4);clip-path:inset(-10% 0 -12%);cursor:grab}
.wcs .shot{width:min(45%,calc(var(--sh)*1.48));will-change:transform,opacity;transition:none!important;background:#111!important}
.wcs .shot:after{content:"";position:absolute;inset:0;border:1px solid #ffffff30;border-radius:inherit;pointer-events:none}
.wcs .shot img{object-position:center}
@media(max-width:850px){.wcs .shot{width:53%}}
`
const slots=(N===1?[0]:N===2?[-1,0,1]:[-2,-1,0,1,2]).map(j=>{
 const b=document.createElement('button')
 b.className='shot';b.type='button';stage.append(b)
 b.onclick=e=>{if(e.detail===0&&!busy&&!start)j?move(j):jump()}
 return {j,b}
})
css.textContent+=`
.wcs .stage{clip-path:inset(-19% 0 -16%);mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent)}
.wcs .stage .shot{width:min(32%,calc(var(--sh)*.82));height:100%;overflow:visible;border-radius:0;background:transparent!important;box-shadow:none!important}
.wcs .shot:after{display:none}
.wcs .shot canvas{position:absolute;inset:-20% 0 auto;width:100%;height:140%;pointer-events:none;max-width:none}
.wcs .controls{margin-top:clamp(14px,2vh,24px)}
`
const cache=new Map()
function texture(item){
 if(cache.has(item))return cache.get(item)
 const image=new Image(),tex=document.createElement('canvas')
 tex.width=492;tex.height=600
 const c=tex.getContext('2d')
 function placeholder(){
 c.fillStyle='#202124';c.fillRect(0,0,492,600);c.fillStyle='white';c.font='24px Arial';c.textAlign='center';c.fillText(item.name,246,310)
 }
 placeholder()
 image.onload=()=>{
 const w=image.naturalWidth,h=image.naturalHeight,r=Math.max(492/w,600/h)
 c.clearRect(0,0,492,600);c.beginPath();c.roundRect(0,0,492,600,26);c.clip()
 c.drawImage(image,(492-r*w)/2,(600-r*h)/2,r*w,r*h)
 c.strokeStyle='#ffffff55';c.lineWidth=3;c.stroke()
 if(cache.has(item))draw(offset)
 }
 image.src=item.url;cache.set(item,tex);return tex
}
function fill(){
 const keep=new Set(slots.map(({j})=>items[mod(index+j)]))
 for(const key of cache.keys())if(!keep.has(key))cache.delete(key)
 for(const slot of slots){
 const {j,b}=slot,item=items[mod(index+j)]
 if(!slot.canvas){
 const canvas=slot.canvas=document.createElement('canvas')
 canvas.width=492;canvas.height=840;b.append(canvas)
 }
 slot.tex=texture(item)
 b.setAttribute('aria-label',item.name+(j?' 선택':' 제품 카드로 이동'))
 b.tabIndex=Math.abs(j)>1||N===2&&j!==0?-1:0
 b.setAttribute('aria-hidden',String(b.tabIndex<0))
 }
 root.querySelector('b').textContent=items[index].name
 root.querySelector('span').textContent=String(index+1).padStart(2,'0')+' / '+N
}
function draw(x){
 offset=x
 for(const {j,b,canvas,tex} of slots){
 const p=j-x,a=Math.abs(p),side=Math.sign(p)
 const alpha=N===2?Math.max(0,1-a):Math.min(1,Math.max(0,(1.87-a)*2))
 b.style.opacity=alpha;b.style.pointerEvents=alpha>.45?'auto':'none'
 if(!alpha)continue
 const cx=1.29*p,width=1-.085*Math.min(1,a)
 b.style.transform='translateX('+(-50+100*cx)+'%) scaleX('+width+')'
 const c=canvas.getContext('2d')
 c.clearRect(0,0,492,840)
 for(let u=0;u<492;u+=3){
 const t=(u+1.5)/492,z=Math.abs(cx+(t-.5)*width)
 const f=Math.min(1,Math.max(0,(z-1.05)/.73))
 const bend=f*f*(3-2*f)
 const scale=1-.063*Math.min(1,a)+.35*bend+.065*side*(t-.5)*Math.min(1,a)
 const h=600*scale
 c.drawImage(tex,u,0,3,600,u,420-h/2,3,h)
 }
 c.globalCompositeOperation='source-atop'
 const shade=c.createLinearGradient(0,0,492,0),dim=Math.min(1,a)
 shade.addColorStop(0,'rgba(5,6,10,'+dim*(side<0?.34:.10)+')')
 shade.addColorStop(1,'rgba(5,6,10,'+dim*(side>0?.34:.10)+')')
 c.fillStyle=shade;c.fillRect(0,0,492,840);c.globalCompositeOperation='source-over'
 }
}
function move(dir){
 if(busy||start||N===1||Math.abs(dir)>1)return
 busy=true;clearTimeout(timer)
 const begin=performance.now(),from=offset,ms=reduce?0:Math.max(220,1430*Math.abs(dir-from))
 function frame(now){
 const t=ms?Math.min(1,Math.max(0,(now-begin)/ms)):1
 draw(from+(dir-from)*t*t*(3-2*t))
 if(t<1)requestAnimationFrame(frame)
 else{index=mod(index+dir);fill();draw(0);busy=false;schedule()}
 }
 requestAnimationFrame(frame)
}
if(N===1)for(const el of [prev,next,pause,root.querySelector('span')])el.hidden=true
prev.onclick=()=>move(-1);next.onclick=()=>move(1);pause.onclick=()=>{paused=!paused;schedule()}
root.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches){hover=true;schedule()}}
root.onmouseleave=()=>{hover=false;schedule()}
root.onkeydown=e=>{if(N>1&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}
stage.onpointerdown=e=>{
 if(busy||start||e.button!==0)return
 const slot=slots.find(s=>s.b.contains(e.target))
 if(!slot)return
 start={x:e.clientX,id:e.pointerId,j:slot.j,width:slot.b.offsetWidth}
 stage.setPointerCapture(e.pointerId);schedule()
}
stage.onpointermove=e=>{
 if(N>1&&start&&start.id===e.pointerId)draw(Math.max(-1,Math.min(1,(start.x-e.clientX)/start.width)))
}
stage.onpointerup=e=>{
 if(!start||start.id!==e.pointerId)return
 const delta=start.x-e.clientX,j=start.j;start=null
 if(Math.abs(delta)<6&&!j){draw(0);jump();schedule()}
 else move(Math.abs(delta)<6?j:Math.abs(delta)>32?Math.sign(delta):0)
}
stage.onpointercancel=()=>{if(start){start=null;move(0)}}
document.addEventListener('visibilitychange',schedule)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(root)
fill();draw(0);schedule()
})()
