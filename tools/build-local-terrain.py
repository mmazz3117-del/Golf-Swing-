"""Generate terrain for the seven older local courses from public Mapzen DEM.
Existing course polygons and tee-to-green transforms are authoritative.
Tiles accessed 2026-12-25: https://registry.opendata.aws/terrain-tiles/
The output is an approximation, not a survey of the putting surface.
"""
import math, json, urllib.request, io, pathlib, functools
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
ROOT = pathlib.Path(__file__).resolve().parents[1] / "fairway"
IDS = ['triggs','swansea','ledgemont','fall-river','segregansett','hazelton','parker']
ZOOM=14
N=2**ZOOM
@functools.lru_cache(None)
def tile(x,y):
    url=f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{ZOOM}/{x}/{y}.png'
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url,timeout=30) as r:
                rgb=np.asarray(Image.open(io.BytesIO(r.read())).convert('RGB'),dtype=np.float64)
            return rgb[:,:,0]*256+rgb[:,:,1]+rgb[:,:,2]/256-32768
        except Exception:
            if attempt==2: raise
def elev(lon,lat):
    px=(lon+180)/360*N*256-.5
    py=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*N*256-.5
    ix,iy=math.floor(px),math.floor(py)
    def pixel(x,y): return tile(x//256,y//256)[y%256,x%256]
    a,b=px-ix,py-iy
    return (1-b)*((1-a)*pixel(ix,iy)+a*pixel(ix+1,iy))+b*((1-a)*pixel(ix,iy+1)+a*pixel(ix+1,iy+1))
def inside(x,y,p):
    hit=False
    for (a,b),(c,d) in zip(p,p[1:]+p[:1]):
        if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a: hit=not hit
    return hit
out={"source":"USGS and other source elevation via Mapzen Terrain Tiles (bare-earth DEM, 14).","url":"https://registry.opendata.aws/terrain-tiles/","accessed":"2026-12-25","zoom":ZOOM,"method":"Bilinear terrain sampling in the existing hole frame, smoothed to 10 game-yard grids; relative decimetres. Tee/green elevation is approximate; pin and putting contours remain simulated. Trees are seeded placements within mapped woodland, with illustrative species and dimensions.","courses":{}}
for slug in IDS:
    j=json.loads((ROOT/(slug+'.json')).read_text())
    m=j.get('map') or json.loads((ROOT/'map.json').read_text())
    lon0,lat0=m['origin']; lonScale,latScale=m['yardsPerDegree']
    rows=[]
    for h,route in zip(j['holes'],m['hole']):
        e,n=route[0]; de,dn=route[-1][0]-e,route[-1][1]-n
        pin=h['pin']; k=pin/(de*de+dn*dn)
        # Exact inverse of courseFrame: preserve rounded pin and saved lie coordinates.
        def point(u,v):
            east=e+(u*dn+v*de)/pin
            north=n+(-u*de+v*dn)/pin
            return lon0+east/lonScale,lat0+north/latScale
        def projected(x,y): return [k*((x-e)*dn-(y-n)*de),k*((x-e)*de+(y-n)*dn)]
        def sample(u,v): return elev(*point(u,v))
        left=-math.ceil(69-min(p[0] for p in h['line']))
        right=math.ceil(66+max(p[0] for p in h['line']))
        step=10; x=math.floor((left-5)/step)*step; y=-30
        cols=math.ceil((right+5-x)/step)+1
        nr=math.ceil((pin+53-y)/step)+1
        arr=np.array([[sample(x+i*step,y+r*step) for i in range(cols)] for r in range(nr)])
        arr=gaussian_filter(arr,.65,mode='nearest')
        ref=sample(0,pin); delta=round((ref-sample(0,0))*3.28084)
        vals=np.rint((arr-ref)*10).astype(int)
        assert np.isfinite(arr).all() and abs(delta)<500
        # Keep the existing per-hole putting model; don't infer precise
        # green micro-contours from relatively coarse regional elevation.
        timber=[list(map(lambda p:projected(*p),ring)) for ring in m.get('wood',[])]
        hazards=h['fairway']+h['greens']+h['sand']+h['water']
        trees=[]
        for v in range(-6,math.ceil(pin+30),8):
            for u in range(left+6,right-3,8):
                if not any(inside(u,v,p) for p in timber): continue
                if any(inside(u,v,p) for p in hazards): continue
                trees.append([u,v])
        # Bound more detailed tree stands for mobile performance.
        if len(trees)>72: trees=trees[::math.ceil(len(trees)/72)]
        msg='The tee-to-green terrain is roughly '+('uphill' if delta>4 else 'downhill' if delta< -4 else 'level')+'. Allow for elevation and check the carry before hazards.'
        rows.append({"terrain":{"x":x,"y":y,"step":step,"w":cols,"deltaFt":delta,"samples":vals.ravel().tolist()},"trees":trees,"tip":msg})
    out["courses"][slug]=rows
    print(slug,len(rows),'holes',min(r['terrain']['deltaFt'] for r in rows),max(r['terrain']['deltaFt'] for r in rows),'feet; mapped woodland trees',sum(len(r['trees']) for r in rows),flush=True)
for slug,rows in out.pop('courses').items():
    (ROOT/(slug+'-relief.json')).write_text(json.dumps({**out,'holes':rows},separators=(',',':'))+'\n')
print('Tiles', tile.cache_info(),flush=True)
