import { Injectable, inject, DestroyRef } from '@angular/core';
import { Router, NavigationStart } from '@angular/router';
@Injectable({providedIn:'root'})
export class TransicionCategoriaService {
 private router=inject(Router);private activo=false;private portal:HTMLElement|null=null;private version=0;private navegando=false;
 constructor(){const sub=this.router.events.subscribe(e=>{if(e instanceof NavigationStart&&!this.navegando)this.limpiar();});inject(DestroyRef).onDestroy(()=>{sub.unsubscribe();this.limpiar();});}
 private limpiar(){this.version++;this.portal?.getAnimations({subtree:true}).forEach(a=>a.cancel());this.portal?.remove();this.portal=null;this.activo=false;}
 async entrar(enlace:HTMLElement,categoria:string){
  if(this.activo)return;
  const destino='/categoria/'+categoria;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){await this.router.navigateByUrl(destino);return;}
  const imagen=enlace.querySelector<HTMLElement>('.tarjeta-imagen');const titulo=enlace.querySelector('h3');
  if(!imagen||!titulo){await this.router.navigateByUrl(destino);return;}
  this.activo=true;const version=++this.version;const rect=imagen.getBoundingClientRect();
  const portal=document.createElement('div');this.portal=portal;portal.dataset['portal']='true';portal.setAttribute('aria-hidden','true');
  Object.assign(portal.style,{position:'fixed',zIndex:'99999',left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',backgroundImage:getComputedStyle(imagen).backgroundImage,backgroundSize:'cover',backgroundPosition:'center',backgroundColor:'#082747',borderRadius:'18px',overflow:'hidden'});
  const mensaje=document.createElement('div');mensaje.textContent='Explora '+titulo.textContent?.trim();
  Object.assign(mensaje.style,{position:'absolute',inset:'0',display:'grid',placeItems:'center',padding:'24px',background:'linear-gradient(transparent, rgba(4,24,45,0.8))',color:'white',fontFamily:'Georgia, serif',fontSize:'clamp(2rem, 5vw, 4rem)',fontWeight:'bold',textAlign:'center',opacity:'0'});
  portal.append(mensaje);document.body.append(portal);
  const animar=(el:HTMLElement,frames:Keyframe[],opciones:KeyframeAnimationOptions)=>el.animate(frames,{fill:'forwards',...opciones}).finished;
  try{
   await Promise.all([animar(mensaje,[{opacity:0,offset:0},{opacity:0,offset:.60},{opacity:1,offset:.78},{opacity:1,offset:1}],{duration:3000}),animar(portal,[{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',borderRadius:'18px'},{left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px',borderRadius:'0px'}],{duration:3000,easing:'cubic-bezier(0.22, 1, 0.36, 1)'})]);
   await animar(mensaje,[{opacity:1},{opacity:1}],{duration:1000});
   await animar(mensaje,[{opacity:1},{opacity:0}],{duration:700,easing:'ease-in-out'});
   await animar(portal,[{filter:'blur(0px)',transform:'scale(1)'},{filter:'blur(14px)',transform:'scale(1.04)'}],{duration:900,easing:'ease-in-out'});
   if(version!==this.version)return;this.navegando=true;
   const ok=await this.router.navigateByUrl(destino);this.navegando=false;if(!ok)return;
   await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
   let timer:ReturnType<typeof setTimeout>|undefined;
   try{await Promise.race([Promise.allSettled([...Array.from(document.images).filter(i=>i.loading!=='lazy').map(i=>i.decode()),document.fonts.ready]),new Promise(resolve=>{timer=setTimeout(resolve,1800);})]);}finally{clearTimeout(timer);}
   if(version!==this.version)return;
   await animar(portal,[{opacity:1,filter:'blur(14px)',transform:'scale(1.04)',offset:0},{opacity:.95,filter:'blur(18px)',transform:'scale(1.05)',offset:.2},{opacity:.5,filter:'blur(25px)',transform:'scale(1.07)',offset:.65},{opacity:0,filter:'blur(32px)',transform:'scale(1.08)',offset:1}],{duration:2400,easing:'ease-in-out'});
  }catch{if(version===this.version){this.navegando=true;await this.router.navigateByUrl(destino);this.navegando=false;}}
  finally{if(version===this.version)this.limpiar();}
 }
}
