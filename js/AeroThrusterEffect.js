export class AeroThrusterEffect {
  constructor(){this.enabled=matchMedia('(hover: hover) and (pointer: fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches;if(this.enabled)this.init()}
  init(){document.addEventListener('click',e=>{if(e.button===0)this.spawn(e.clientX,e.clientY)})}
  spawn(x,y){const root=document.createElement('span');root.className='thruster-effect';root.style.transform=`translate(${x}px,${y}px)`;root.innerHTML='<i class="thruster-core"></i><i class="thruster-wave"></i>';for(let i=0;i<8;i++){const trail=document.createElement('i');trail.className='thruster-trail';trail.style.setProperty('--angle',`${i*45}deg`);root.append(trail)}for(let i=0;i<10;i++){const p=document.createElement('i');p.className=`thruster-particle${i%3===0?' is-red':''}`;p.style.setProperty('--angle',`${i*36+12}deg`);p.style.setProperty('--distance',`${24+(i%4)*10}px`);root.append(p)}document.body.append(root);setTimeout(()=>root.remove(),560)}
}
