import bpy, math, json, os, re, sys
from mathutils import Vector
from math import sin,cos,pi
# Usage: blender -b --factory-startup -P tools/render-club-models.py -- tools/club-catalog-models.json /tmp/club-renders
args=sys.argv[sys.argv.index('--')+1:]
cfg=json.load(open(args[0]))
out=args[1]
os.makedirs(out,exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES'; scene.cycles.samples=96; scene.cycles.use_denoising=False
scene.render.resolution_x=288; scene.render.resolution_y=200; scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'; scene.render.image_settings.color_mode='RGBA'; scene.render.film_transparent=True
scene.render.threads_mode='FIXED'; scene.render.threads=7
scene.world.color=(.30,.30,.30)
scene.view_settings.view_transform='AgX'
def aim(o,p): o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(-2.5,-6.8,5.1)); cam=bpy.context.object; aim(cam,(.12,.06,.45)); cam.data.type='ORTHO';cam.data.ortho_scale=3.20;scene.camera=cam
for loc,power,size,color in [((-3,-4,6),650,4,(1,.96,.9)),((4,0,4),750,3,(.83,.93,1)),((0,4,5),1000,3,(.81,.9,1)),((0,-5,2.6),160,4,(1,1,1))]:
 bpy.ops.object.light_add(type='AREA',location=loc); l=bpy.context.object;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.data.color=color;aim(l,(0,0,.2))
fixed=set(bpy.data.objects)
def mat(name,col,metal=.7,rough=.22):
 m=bpy.data.materials.new(name);m.diffuse_color=(*col,1);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*col,1);bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
 return m
chrome=mat('Brushed nickel',(.57,.60,.63),.94,.28); steel=mat('Gunmetal',(.13,.16,.19),.86,.29); black=mat('Graphite',(.019,.024,.028),.55,.32)
groove=mat('Machined grooves',(.025,.028,.03),.88,.42); white=mat('Ivory inlay',(.88,.91,.91),.15,.38)
def mesh(name,v,f,materials,indices=None,smooth=True):
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update()
 o=bpy.data.objects.new(name,me);scene.collection.objects.link(o)
 for m in materials:me.materials.append(m)
 for i,p in enumerate(me.polygons):
  p.use_smooth=smooth
  if indices:p.material_index=indices[i]
 return o
def line(name,pts,r,material):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2
 s=c.splines.new('POLY');s.points.add(len(pts)-1)
 for p,co in zip(s.points,pts):p.co=(*co,1)
 o=bpy.data.objects.new(name,c);scene.collection.objects.link(o);c.materials.append(material);return o
def cyl(name,a,b,r1,r2,m):
 a,b=Vector(a),Vector(b);d=b-a
 bpy.ops.mesh.primitive_cone_add(vertices=28,radius1=r1,radius2=r2,depth=d.length,location=(a+b)/2);o=bpy.context.object;o.name=name;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def sphere(name,pos,scale,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=pos);o=bpy.context.object;o.name=name;o.scale=scale;o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def text(name,pos,size,m,rot=(0,0,0)):
 cu=bpy.data.curves.new('Stamp','FONT');cu.body=name;cu.align_x='CENTER';cu.align_y='CENTER';cu.size=size;cu.extrude=.0007
 o=bpy.data.objects.new('Stamp',cu);scene.collection.objects.link(o);o.location=pos;o.rotation_euler=rot;cu.materials.append(m)
def clear():
 for o in list(bpy.data.objects):
  if o not in fixed:bpy.data.objects.remove(o,do_unlink=True)
palette=[(.035,.12,.16),(.065,.37,.30),(.37,.065,.065),(.13,.17,.37),(.65,.30,.045),(.17,.18,.20),(.27,.07,.22),(.12,.28,.45),(.43,.15,.052),(.33,.39,.41),(.10,.18,.09),(.45,.47,.49),(.065,.30,.35)]
def shape_head(name,L,D,H,style,body,accent,face,variant):
 # Ring loft: flat striking face, curved toe and rounded rear crown.
 N=80; rings=[(.73,.00),(.92,.055),(1,.17),(1,.68),(.94,.86),(.79,.962),(.68,1),(.38,1.04),(.03,1.05)]
 v=[]
 for scale,h in rings:
  for i in range(N):
   a=2*pi*i/N; x=cos(a); y=sin(a)
   # front side flatter than rear, offset body toward toe
   xx=L*x*(1+(.13+style*.035)*y)*(1+(.09+style*.028)*cos(2*a))
   yy=D*(y*(1+.12*cos(a)) if y>=0 else -.77*abs(y)**(.48+style*.07))
   yy+=D*.035*cos(2*a+variant*.5)
   z=.07+H*h*(1-.18*x+style*.045*y)+.02*max(0,y)
   v.append((xx*scale,yy*scale,z))
 f=[];inds=[]
 for j in range(len(rings)-1):
  for i in range(N):
   k=(i+1)%N;f.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i))
   a=2*pi*(i+.5)/N
   # Contrasting crown panel designs and polished sole seam.
   mode=variant%6
   panel=(j==4 or j==5) and (cos(a)<-.25 if mode==0 else sin(a)>.05 if mode==1 else abs(cos(a))>.60 if mode==2 else sin(a)<-.48 if mode==3 else cos(a)>.25 if mode==4 else abs(sin(a))>.72)
   inds.append(2 if j in (1,2,3) and sin(a)<-.3 else (1 if j==1 or panel else 0))
 f+=[tuple(range(N-1,-1,-1)),tuple((len(rings)-1)*N+i for i in range(N))]; inds.extend([1,0])
 mesh(name,v,f,[body,accent,face],inds)
 # Crown alignment motif and machined groove lines on the face. Deliberately vary weight pattern.
 for g in range(5):
  ring=(.22+g*.094)
  pts=[]
  # Interpolate using the same face boundary equation as the mesh to avoid disappearing inside it.
  for k in range(35):
   angle=pi*1.06+pi*.88*k/34
   x=cos(angle);y=sin(angle)
   xx=L*x*(1+(.13+style*.035)*y)*(1+(.09+style*.028)*cos(2*angle))
   yy=D*(-.77*abs(y)**(.48+style*.07))+D*.035*cos(2*angle+variant*.5)-.007
   z=.07+H*ring*(1-.18*x+style*.045*y)
   if abs(x)<.81:pts.append((xx,yy,z))
  line('Face scoreline',pts,.0065,groove)
 # little bright alignment bars atop the crown
 for k in range(1+variant%3):
  x=(k-(variant%3)/2)*.13
  line('Crown aim',[(x,-D*.35,.07+H*1.047),(x,-D*.045,.07+H*1.061)],.018,white)
 # Actual number/model stamp on crown, not random reused atlas text.
 return L,D,H
def shaft(x,y,z,m,acc,kind):
 p=(x,y,z);q=(x+.50,y+.22,z+1.36)
 cyl('Hosel',p,(x+.087,y+.038,z+.24),.083,.058,chrome if kind!='driver' else m)
 cyl('Ferrule',(x+.081,y+.035,z+.22),(x+.13,y+.057,z+.35),.053,.053,black)
 cyl('Shaft',(x+.12,y+.053,z+.32),q,.036,.031,m)
 cyl('Collar',(x+.16,y+.070,z+.435),(x+.19,y+.084,z+.515),.049,.049,acc)
def iron(L,D,H,body,accent,ix,wedge=False):
 # Swept toe with heel neck, pitched planar face and substantial beveled sole.
 outline=[(-L,-.08),(-L*.94,.42),(-L*.73,.74),(-L*.27,.70),(L*.22,.47),(L*.69,.3),(L*.88,.22),(L*.97,.06),(L*.85,-.05),(L*.50,-.16),(-L*.55,-.18)]
 if wedge:outline=[(-L,-.07),(-L*.98,.35),(-L*.78,.66),(-L*.42,.82),(L*.03,.75),(L*.47,.51),(L*.82,.23),(L*.95,.07),(L*.73,-.05),(L*.35,-.18),(-L*.60,-.18)]
 v=[];N=len(outline)
 # x,z outline, inclined striking face; rounded perimeter bevel
 for s,offset in [( .94,-D/2), (1,-D/2+.045), (1,D/2-.045),(.94,D/2)]:
  for x,z in outline:
   zz=(z*.94+.18)*H
   v.append((x*s,offset+zz*(.34 if wedge else .22),zz*s))
 f=[];mi=[]
 for j in range(3):
  for i in range(N):
   n=(i+1)%N;f.append((j*N+i,j*N+n,(j+1)*N+n,(j+1)*N+i));mi.append(0)
 f.extend([tuple(range(N-1,-1,-1)),tuple(3*N+i for i in range(N))]);mi.extend([1,0])
 o=mesh('Forged clubhead',v,f,[body,chrome],mi,False); b=o.modifiers.new('Forged edge bevel','BEVEL');b.width=.055;b.segments=4;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 for j in range(7):
  z=H*(.22+j*.081)
  l=-L*.79+max(0,j-4)*.04; r=L*(.66-.09*j)
  yy=-D/2-.014+z*(.34 if wedge else .22)
  line('Milled face',[(l,yy,z),(r,yy,z)],.009,groove)
 # coloured toe badge and sole insert
 line('Sole insert',[(-L*.62,-D/2-.02+H*.12*.25,H*.12),(L*.26,-D/2-.02+H*.12*.25,H*.12)],.018,accent)
 shaft(L*.81,.10,H*.30,chrome,accent,'iron')
def putter(i,body,accent):
 # Blade, winged mallets, face-balanced centre weighted.
 L=1.01;D=[.35,.57,.66,.78][i];h=.26
 def block(name,x,y,z,sx,sy,sz,m):
  bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.name=name;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);b=o.modifiers.new('Edge bevel','BEVEL');b.width=.09;b.segments=4;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');return o
 block('Putter face',0,-.19,h,L*2,.25,.34,chrome if i==0 else body)
 if i==0:block('Blade sole',0,.04,h-.055,1.93,.45,.24,body)
 elif i==1:
  block('Mallet',0,.22,h-.03,1.8,.72,.24,body)
 elif i==2:
  for x in (-.72,.72):block('Wing',x,.29,h-.02,.42,1.02,.26,body)
 else:
  block('Centre bridge',0,.27,h-.035,1.7,.30,.24,body)
  for x in (-.72,.72):block('Counterweight',x,.34,h-.025,.47,1.12,.26,body)
 for x in (-.24,0,.24):
  if i==0 and x!=0:continue
  line('Alignment',[(x,-.22,h+.176),(x,.22 if i else .09,h+.176)],.018,accent)
 for j in range(5):line('Face mill',[(-.8,-.322,.16+j*.045),(.8,-.322,.16+j*.045)],.007,groove)
 shaft(.65,-.02,.43,chrome,accent,'putter')
def produce(m,i):
 clear();family=m['family'];name=m['name'];variant=i%13;col=palette[variant]
 # Assign distinctive but restrained finishes; tour models use metallic dark navy/bronze rather than only colour.
 if 'Tour' in name or 'tour' in name: col=palette[(i+3)%13]
 if not m['fee']:col=(.09,.115,.13)
 acc=[(.64,.76,.79),(.16,.78,.66),(.90,.24,.13),(.13,.40,.83),(.95,.68,.17),(.73,.77,.80),(.83,.37,.67),(.38,.74,.90),(.96,.53,.19),(.67,.77,.81),(.49,.74,.34),(.25,.30,.33),(.12,.78,.83)][variant]; accent=mat('Accent',acc,.51,.23)
 body=mat('Body',tuple(c*.56+.016 for c in col),.47,.24+(i%3)*.045)
 face=mat('Face',(.38+(i%4)*.065,.41+(i%4)*.065,.43+(i%4)*.065),.79,.30)
 digits=re.search(r'\d+',name); number=int(digits.group()) if digits else 3
 if family in ('driver','woods','hybrid'):
  if family=='driver': L=1.09+(i%4)*.055;D=.87+(i%5)*.055;H=.50+(i%3)*.10
  elif family=='woods': L=1.14-number*.024;D=.85-number*.034;H=.36+number*.014
  else:L=.87-number*.015;D=.48-number*.016;H=.35+(number%3)*.06
  if 'Low Flight' in name: H*=.77;D*=.87
  if 'rescue' in name: L*=1.07;H*=.94
  if 'Tour 2' in name: D*=1.24;H*=1.12
  if 'Tour' in name or 'Strong' in name:D*=.90;H*=.89
  if 'Max' in name:D*=1.11;L*=1.04
  shape_head(name,L,D,H,(i%5)-2,body,accent,face,i)
  shaft(L*.88,D*.05,.07+H*.55,black,accent,family)
  # weight button/inlay near rear heel; varied visible layout
  if i%3==0:sphere('Rear tungsten weight',(L*.33,D*.36,.07+H*.91),(.12,.10,.035),chrome)
  elif i%3==1:
   for x in (-L*.35,L*.35):sphere('Moveable weight',(x,D*.30,.07+H*.88),(.095,.075,.028),accent)
  else:line('Rear crown accent',[(-L*.40,D*.28,.07+H*.95),(0,D*.44,.07+H*.94),(L*.40,D*.28,.07+H*.95)],.018,accent)
  stamp=('D' if family=='driver' else str(number)+'H' if family=='hybrid' else str(number)+'W')
  if name=='Hybrid':stamp='H'
  if name=='Low Flight rescue':stamp='LF'
  if name=='Tour rescue 5':stamp='5T'
  text(stamp,(-L*.28,-D*.13,.07+H*1.17),.27,white)
 elif family in ('irons','wedges'):
  wedge=family=='wedges';L=(.96 if wedge else 1.03)+(i%3)*.035;H=(.83 if wedge else .70)+(i%4)*.055;D=(.25 if wedge else .20)+(i%4)*.023
  iron(L,D,H,body if ('Tour' in name or 'utility' in name or i%3==2) else chrome,accent,i,wedge)
  text((str(number)+'°' if wedge and digits else 'W' if wedge else str(number)),(-L*.65,-D/2+.13,H*.78),.11,groove,(pi/2,0,0))
 else:putter(int(m['id'].split('-')[-1]),body,accent)
 scene.render.filepath=os.path.join(out,m['id']+'.png');bpy.ops.render.render(write_still=True)
 print('DONE',i,m['id'],flush=True)
mode=os.environ.get('CLUB_SAMPLE')
for i,m in enumerate(cfg):
 if mode and m['id'] not in mode.split(','):continue
 if os.path.isfile(os.path.join(out,m['id']+'.png')):continue
 produce(m,i)
