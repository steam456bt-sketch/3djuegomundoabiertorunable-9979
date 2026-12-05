import {useEffect,useRef} from 'react';
import * as T from 'three';
import {human,pet,animateBody} from './models';
import type {Look} from './data';
export function Preview({look,petIndex}:{look:Look;petIndex:number}){
 const div=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!div.current)return;const node=div.current;let renderer:T.WebGLRenderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch{return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.domElement.setAttribute('aria-hidden','true');node.append(renderer.domElement);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,45);camera.position.set(3,2.3,6);camera.lookAt(.12,1.15,0);scene.add(new T.HemisphereLight(0xffd8be,0x9389ad,2));const key=new T.DirectionalLight(0xffd0a7,2.05);key.position.set(3,6,5);scene.add(key);
  const h=human(look,1), p=pet(petIndex);h.root.position.x=-.57;p.root.position.x=.66;h.root.rotation.y=.25;p.root.rotation.y=.52;scene.add(h.root,p.root);
  const mat=new T.MeshLambertMaterial({color:0x6c4857}),geo=new T.CylinderGeometry(1.57,1.45,.17,40),floor=new T.Mesh(geo,mat);floor.position.y=-.13;scene.add(floor);let frame=0;
  function draw(n:number){const w=node.clientWidth,hh=node.clientHeight;if(w&&hh){if(renderer.domElement.style.width!==`${w}px`||renderer.domElement.style.height!==`${hh}px`){renderer.setSize(w,hh);camera.aspect=w/hh;camera.updateProjectionMatrix()}const t=n/1000;h.root.rotation.y=t*.65;animateBody(h,t,0);p.root.rotation.y=t*.77+.32;p.g.position.y=Math.sin(t*3.8)*.045;renderer.render(scene,camera)}frame=requestAnimationFrame(draw)}frame=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(frame);renderer.dispose();node.removeChild(renderer.domElement);geo.dispose();mat.dispose()};
 },[look,petIndex]);
 return <div className="model-preview" ref={div} />;
}
