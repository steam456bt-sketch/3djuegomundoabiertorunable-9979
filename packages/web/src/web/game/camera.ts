import * as T from 'three';

// Work in rider space so the camera follows the same tilt and lift as the bike.
export function cockpitEye(x:number,y:number,z:number,heading:number,tilt:number,roll:number,out=new T.Vector3()){
 const frame=new T.Euler(tilt,heading,roll,'YXZ');
 return out.set(0,2.38,-.42).applyEuler(frame).add(new T.Vector3(x,y,z));
}
export function cockpitDirection(yaw:number,pitch:number,wheelie:number,out=new T.Vector3()){
 const elevation=T.MathUtils.clamp(.24-pitch+wheelie*.52,-.52,.72);
 return out.set(Math.sin(yaw)*Math.cos(elevation),Math.sin(elevation),Math.cos(yaw)*Math.cos(elevation));
}
