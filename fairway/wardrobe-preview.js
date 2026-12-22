import * as T from './three.js'
import {createGolfer,prepareFabric} from './golfer.js?v=11.12.18'
import {prepareFaces,prepareClassics} from './celebration-face.js?v=11.12.18'
import {isClassic} from './cast.js?v=11.9.2'

let renderer
export async function showWardrobe(canvas,player){
 if(!canvas)return false
 try{
  await Promise.race([Promise.all([prepareFabric(),prepareFaces(),isClassic(player.character)?prepareClassics():null]),
   new Promise(resolve=>setTimeout(resolve,950))])
  if(!canvas.isConnected)return true
  renderer ||= new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setSize(380,420,false)
  renderer.setClearColor(0,0)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,380/420,.1,30)
  const sun=new T.DirectionalLight(0xfff1de,2.15);sun.position.set(4,7,4)
  const fill=new T.DirectionalLight(0xbadbff,.9);fill.position.set(-3,3,-3)
  scene.add(sun,fill,new T.HemisphereLight(0xe9f5ff,0x575239,1.7))
  const rig=createGolfer(T,scene,player)
  try{
   rig.pose(0,'Driver',0,()=>0,sun.position,.021,1,0,1,{t:.55,relative:0,gesture:'nod'})
   rig.shadow.visible=false
   camera.position.set(2.9,1.40,-1.30);camera.lookAt(-1.13,.94,0)
   renderer.render(scene,camera)
   canvas.width=380;canvas.height=420
   canvas.getContext('2d').drawImage(renderer.domElement,0,0)
  }finally{
   const resources=new Set()
   rig.traverse(node=>{
    if(node.geometry)resources.add(node.geometry)
    if(node.material)resources.add(node.material)
    if(node.material?.map)resources.add(node.material.map)
   })
   resources.add(rig.shadow.geometry);resources.add(rig.shadow.material);resources.add(rig.shadow.material.map)
   for(const resource of resources)resource?.dispose()
  }
  return true
 }catch(error){console.warn('Wardrobe preview unavailable',error);return false}
}
