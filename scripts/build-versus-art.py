"""Build the art of the versus card (3D edition).

Cuts each fighter out of the existing portrait, without repainting the face, and
draws the brushed VS mark. Needs onnxruntime plus the rembg models
isnet-general-use.onnx and u2net_human_seg.onnx.
Usage: python scripts/build-versus-art.py MODELS_DIRECTORY
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ARENA=Path(__file__).resolve().parents[1]/'arena'
SOURCE=dict(angel='angel',primitivo='primitivo-front',peluche='peluche-f16',tren='tren',linares='linares',
            gabriel='gabriel',fernando='fernando',german='german',matias='matias',dario='dario')
MODELS=[('isnet',1024,(.5,.5,.5),(1,1,1)),('human',320,(.485,.456,.406),(.229,.224,.225))]

def blur(a,r): return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),np.float32)/255

def portraits(folder):
    import onnxruntime as ort
    nets=[(ort.InferenceSession(str(Path(folder)/(n+'.onnx'))),size,np.array(m,np.float32),np.array(s,np.float32)) for n,size,m,s in MODELS]
    for kind,name in SOURCE.items():
        image=Image.open(ARENA/(name+'.webp')).convert('RGB');masks=[]
        for net,size,mean,std in nets:
            x=np.asarray(image.resize((size,size),Image.LANCZOS),np.float32);x=((x/x.max()-mean)/std).transpose(2,0,1)[None]
            m=net.run(None,{net.get_inputs()[0].name:x})[0][0,0];m=(m-m.min())/(m.max()-m.min())
            masks.append(Image.fromarray((m*255).astype('uint8')).resize(image.size,Image.LANCZOS))
        # The people mask, shrunk, only fills holes inside the body.
        inside=np.asarray(masks[1].point(lambda v:255 if v>215 else 0).filter(ImageFilter.MinFilter(23)).filter(ImageFilter.GaussianBlur(3)),np.float32)/255
        alpha=np.maximum(np.asarray(masks[0],np.float32)/255,inside)
        alpha=np.clip((alpha-.22)/.62,0,1)                      # no halo of the old background
        big=(image.width*2,image.height*2)
        rgb=np.asarray(image.resize(big,Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,70,2)),np.float32)/255
        a=np.clip(np.asarray(Image.fromarray((alpha*255).astype('uint8')).resize(big,Image.LANCZOS),np.float32)/255,0,1)
        # Light only: deeper contrast, darker towards the bottom, warm rim on the outline.
        rgb=np.clip(rgb,0,1);rgb=rgb*.80+(rgb*rgb*(3-2*rgb))*.20
        grey=rgb.mean(2,keepdims=True);rgb=grey+(rgb-grey)*1.06
        h=np.linspace(0,1,big[1])[:,None,None];rgb*=1-.36*np.clip((h-.55)/.45,0,1)
        rim=np.clip(a-blur(a,9),0,1)*a*(1-np.clip((h[...,0]-.8)/.2,0,1))
        rgb=np.clip(rgb+rim[...,None]*np.array([1,.86,.62])*.75,0,1)
        # The sides of the photograph melt into the card instead of ending in a line.
        w=np.linspace(0,1,big[0])[None,:];a=a*np.clip(np.minimum(w,1-w)/.10,0,1)**.8
        out=np.dstack([rgb,a]);Image.fromarray((out*255).astype('uint8'),'RGBA').save(ARENA/f'vs-{kind}.webp',quality=84,alpha_quality=90,method=6)
        print(kind,big)

def mark():
    rng=np.random.default_rng(7);W,H=1000,1120;m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m)
    def bezier(p,t):
        p=[np.array(q,float) for q in p]
        while len(p)>1:p=[p[i]*(1-t)+p[i+1]*t for i in range(len(p)-1)]
        return p[0]
    def stroke(points,width,dry0,dry1,bristles=64):
        """A brush: many bristles, some lift early at the dry ends."""
        ts=np.linspace(0,1,90);c=np.array([bezier(points,t) for t in ts]);g=np.gradient(c,axis=0);n=np.stack([-g[:,1],g[:,0]],1);n/=np.linalg.norm(n,axis=1,keepdims=True)
        w=np.array([width(t) for t in ts])
        for b in range(bristles):
            o=(b/(bristles-1)-.5);a,z=rng.random()**1.5*dry0,1-rng.random()**1.5*dry1;keep=(ts>=a)&(ts<=z);q=(c+n*(w*o)[:,None])[keep]
            if len(q)>2:d.line([tuple(v) for v in q],fill=255,width=int(max(3,w.mean()/bristles*2.4)))
    stroke([(70,190),(150,330),(215,560),(285,775)],lambda t:135-50*t,.10,.05)            # V, down
    stroke([(262,800),(345,560),(430,300),(560,40)],lambda t:62+56*np.sin(np.pi*min(1,t*1.15))-26*t,.03,.30)  # V, up
    stroke([(925,395),(800,372),(520,430),(560,600)],lambda t:66+58*t,.22,.02)              # S, top
    stroke([(556,560),(570,720),(905,650),(850,830)],lambda t:122+10*np.sin(np.pi*t),.02,.02)
    stroke([(858,800),(800,985),(430,960),(60,1085)],lambda t:120-92*t,.02,.42)             # S, tail
    for _ in range(46):
        x,y,r=rng.normal(170,120),rng.normal(1035,40),rng.random()**2*9+1;d.ellipse((x-r*2,y-r*.7,x+r*2,y+r*.7),fill=255)
    m=m.filter(ImageFilter.GaussianBlur(1.6));a=np.asarray(m,np.float32)/255;a=np.clip((a-.35)/.3,0,1)
    white=np.clip(blur(a,6)*5-.25,0,1)
    shade=blur(white,14)
    y=np.linspace(0,1,H);stops=[0,.18,.42,.60,.80,1];cols=np.array([[255,226,120],[255,190,48],[250,205,92],[214,128,20],[120,58,8],[52,20,6]])/255
    gold=np.stack([np.interp(y,stops,cols[:,i]) for i in range(3)],1)[:,None,:]*np.ones((1,W,1))
    # A bevel from the blurred mask gives the paint some body.
    b=blur(a,9);gy,gx=np.gradient(b);light=np.clip((-gx*.6-gy)*26,-1,1);grain=np.asarray(Image.fromarray((rng.random((H//7,W//60))*255).astype('uint8')).resize((W,H),Image.BICUBIC),np.float32)/255-.5
    gold=np.clip(gold*(1+.10*grain[...,None])+np.maximum(light,0)[...,None]*np.array([.5,.45,.3])+np.minimum(light,0)[...,None]*.42,0,1)
    rgb=np.ones((H,W,3))*(white[...,None]>.02);rgb=rgb*(1-a[...,None])+gold*a[...,None]
    alpha=np.clip(white+shade*.55*(1-white),0,1);rgb=np.where(alpha[...,None]>0,rgb*np.clip(white/np.maximum(alpha,1e-4),0,1)[...,None],0)
    Image.fromarray((np.dstack([rgb,alpha])*255).astype('uint8'),'RGBA').resize((W*3//4,H*3//4),Image.LANCZOS).save(ARENA/'vs-mark.webp',quality=88,method=6)

if __name__=='__main__':
    mark()
    if len(sys.argv)>1:portraits(sys.argv[1])
