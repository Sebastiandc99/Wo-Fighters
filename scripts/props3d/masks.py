"""Sky masks of the three arenas (OpenCV GrabCut from a rough skyline).
Usage: python masks.py <output folder>"""
import sys
from pathlib import Path
import cv2,numpy as np
ROOT=Path(__file__).resolve().parents[2]/'arena';OUT=Path(sys.argv[1]);OUT.mkdir(parents=True,exist_ok=True)
# Skyline in screen units (x from -80, y from -5), and things that stand in front of the sky.
SKY={0:[(-80,118),(-20,101),(40,116),(120,99),(200,116),(255,112),(330,119),(395,131),(402,128),(480,108),(486,96),(560,86),(612,103),(612,143),(740,131),(800,122),(866,100),(930,131),(990,150),(1040,150)],
     1:[(-80,-5),(-40,-5),(40,40),(230,122),(262,100),(300,90),(340,80),(420,82),(470,100),(545,125),(590,125),(640,130),(700,70),(905,70),(908,140),(960,140),(1000,132),(1040,120)],
     2:[(-80,167),(-20,158),(40,155),(90,115),(120,105),(160,107),(215,135),(262,132),(300,118),(350,90),(375,88),(440,118),(500,128),(560,112),(600,116),(690,70),(745,28),(800,26),(855,72),(880,66),(920,70),(960,88),(1040,103)]}
SOLID={0:[[(383,-5),(420,-5),(420,140),(383,140)],[(469,-5),(487,-5),(487,120),(469,120)],[(990,-5),(1040,-5),(1040,150),(990,150)]],
     1:[[(540,-5),(600,-5),(600,150),(540,150)],[(672,-5),(906,-5),(906,150),(672,150)],[(600,95),(700,95),(700,150),(600,150)],[(-80,-5),(-60,-5),(240,130),(240,200),(-80,200)]],
     2:[[(-52,88),(-18,88),(-18,170),(-52,170)],[(975,85),(1010,85),(1010,120),(975,120)]]}
# Sky seen under and between the structures.
HOLES={1:[[(-60,62),(30,52),(60,70),(80,100),(172,148),(172,162),(140,166),(52,150),(50,122),(30,102),(-60,100)],[(680,60),(905,60),(905,150),(680,150)]]}
SOLID[1]+=HOLES[1]
# Certainly not sky.
FIRM={0:[[(475.5,-5),(480.6,-5),(480.6,100),(475.5,100)],[(1011,-5),(1037,-5),(1037,150),(1011,150)],[(386,20),(397,20),(397,128),(386,128)]],1:[[(-80,-5),(-14,-5),(218,125),(240,140),(240,160),(-80,-1)]],2:[]}
for i in range(3):
    im=cv2.imread(str(ROOT/f'stage{i}.webp'));H,W=im.shape[:2];s=max(1120/W,550/H);ox,oy=(W-1120/s)/2,(H-550/s)*.6
    P=lambda pts:np.array([[(x+80)/s+ox,(y+5)/s+oy] for x,y in pts],np.int32)
    sky=np.zeros((H,W),np.uint8);cv2.fillPoly(sky,[np.vstack([P(SKY[i]),[[W,0],[0,0]]])],1)
    if oy>0:sky[:int(oy)+2]=1
    for q in HOLES.get(i,[]):cv2.fillPoly(sky,[P(q)],1)
    solid=np.zeros((H,W),np.uint8)
    for q in SOLID[i]:cv2.fillPoly(solid,[P(q)],1)
    k=np.ones((9,9),np.uint8);sure=cv2.erode(sky,k,iterations=2);far=cv2.dilate(sky,k,iterations=2)
    m=np.full((H,W),cv2.GC_BGD,np.uint8);m[far>0]=cv2.GC_PR_BGD;m[sky>0]=cv2.GC_PR_FGD;m[(sure>0)&(solid==0)]=cv2.GC_FGD;m[(solid>0)&(far>0)]=cv2.GC_PR_BGD
    # In front of the sky a thing is told apart by its colour.
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);b,g,r=[im[...,c].astype(np.float32) for c in range(3)]
    likely={0:(b>r+18)&(b>105)|(np.minimum(np.minimum(r,g),b)>175),1:(b>92)&(r>105)&(np.abs(r-b)<85)&(np.minimum(r,b)>g-12),2:np.ones((H,W),bool)}[i]
    m[(solid>0)&(sky>0)&likely]=cv2.GC_PR_FGD
    for q in FIRM[i]:cv2.fillPoly(m,[P(q)],cv2.GC_BGD)
    cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    out=np.where((m==1)|(m==3),255,0).astype(np.uint8);out[far==0]=0;out=cv2.GaussianBlur(out,(0,0),1.0);cv2.imwrite(str(OUT/f'sky{i}.png'),out)
