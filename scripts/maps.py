"""Build shaded relief textures from EarthByte 1 degree NetCDF archive."""
import io,zipfile,h5py,numpy as np,json,sys
from scipy.ndimage import zoom,map_coordinates
from PIL import Image
np.random.seed(8)
h,w=512,1024
def noise(n):
 return zoom(np.random.randn(n,n*2),h/n)
y,x=np.indices((h,w))
n=sum(noise(2**i)*.77**(i-3) for i in range(3,10))
def palette(a,levels,colors):
 return np.stack([np.interp(a,levels,c) for c in zip(*colors)],axis=-1)
def save(t,rgb):
 Image.fromarray(rgb.clip(0,255).astype('uint8')).save('maps/'+str(t)+'.webp',quality=81)
def relief(a):
 dy,dx=np.gradient(a)
 return np.clip(1+(dy+dx)*.0006,.62,1.4)[:,:,None]
ages=[]
z=zipfile.ZipFile(sys.argv[1])
for file in sorted(z.namelist()):
 if not file.endswith('.nc'):continue
 t=float(file.split('_')[-1][:-5])
 if t.is_integer():t=int(t)
 if not t:continue
 ages.append(t)
 with h5py.File(io.BytesIO(z.read(file))) as f:
  a=map_coordinates(f['z'][:][::-1],(y*180/h,x*360/w),order=1)
 a=a+np.clip(abs(a)*.13,6,125)*n
 rgb=palette(a,[-7000,-3500,-800,-150,-1,0,200,800,2000,4000],[(4,18,46),(9,52,94),(19,102,135),(54,154,166),(87,188,180),(104,132,84),(139,145,86),(180,145,93),(150,108,82),(234,225,202)])
 save(t,rgb*relief(a))
open('ages.js','w').write('export default '+json.dumps([0]+sorted(ages)))
for i in range(6):
 a=noise(4)+.55*noise(8)+.38*n
 if i==0: rgb=palette(a,[-3,-1,-.3,0,.05,.3,1,3],[(40,12,7),(100,30,10),(249,77,14),(255,196,61),(244,94,22),(73,31,22),(30,24,23),(8,9,10)])
 else:
  a+=i*.34-2
  rgb=palette(a,[-4,-2,-.3,0,.03,.4,2],[(5,22,44),(12,48,80),(27,95,121),(77,162,157),(149,119,83),(115,89,65),(194,171,131)])
  if i==4:rgb=rgb*.22+np.clip(188+a*28,90,210)[:,:,None]
 save('p'+str(i),rgb*relief(a*760))
h,w=1536,3072
y,x=np.indices((h,w))
v=sum(noise(3*2**i)*.84**(i-3) for i in range(3,10))
a=map_coordinates(v,[y+noise(12)*42,x+noise(12)*55],mode='wrap',order=1)
a+=.7-1.5*np.exp(-((y/h-.5)*6)**2)
Image.fromarray(((a-1.45)*70).clip(0,215).astype('uint8')).save('maps/sky.webp',quality=85)
