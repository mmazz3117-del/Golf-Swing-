// Product photos are shared by the Locker and the photo-based swing.
const shades={
 sneakers:['ivory','sky','rose','navy'],
 heels:['ivory','rose','plum'],
 boots:['sand','navy','ivory','plum'],
 loafer:['sand','navy']
}
export function footwearPhoto(style,color){
 const options=shades[style]
 if(!Array.isArray(options))return null
 const name=options.includes(color)?color:options[0]
 return new URL('./art/wardrobe-'+style+'-'+name+'-v12118.webp',import.meta.url).href
}
const images=new Map()
export function loadFootwear(style,color){
 const url=footwearPhoto(style,color)
 if(!url)return Promise.resolve(null)
 if(!images.has(url)){
  const pending=new Promise(resolve=>{
   const image=new Image()
   image.onload=()=>resolve(image)
   image.onerror=()=>{images.delete(url);resolve(null)}
   image.src=url
  })
  images.set(url,pending)
 }
 return images.get(url)
}
