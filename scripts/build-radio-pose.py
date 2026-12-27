"""Build Darío's radio-call pose (3D edition) from art already in the project.

Takes his guard sprite, folds the front forearm towards the mouth and puts in
that fist the handheld radio of his own portrait. The face is not touched.
Usage: python scripts/build-radio-pose.py   (needs opencv-python-headless)
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ARENA=Path(__file__).resolve().parents[1]/'arena'
K=3                                     # working scale over the sprite sheet
TILE=(36,3,201,266)                     # guard pose in dario-v9.webp
OUT=2

def polygon(size,points,soft=1.2):
    m=Image.new('L',size,0);ImageDraw.Draw(m).polygon(points,fill=255);return m.filter(ImageFilter.GaussianBlur(soft))
def cut(image,mask):
    a=np.asarray(image).copy();a[...,3]=(a[...,3].astype(float)*np.asarray(mask,float)/255).astype('uint8');return Image.fromarray(a,'RGBA')
at=lambda pts:[((x-TILE[0])*K,(y-TILE[1])*K) for x,y in pts]

sheet=Image.open(ARENA/'dario-v9.webp').convert('RGBA')
body=sheet.crop((TILE[0],TILE[1],TILE[0]+TILE[2],TILE[1]+TILE[3])).resize((TILE[2]*K,TILE[3]*K),Image.LANCZOS)
size=body.size
# The radio leaves the chest: the shirt continues underneath.
rgb=np.asarray(body.convert('RGB')).copy();hole=np.asarray(polygon(size,at([(146,57),(157,57),(163,70),(162,95),(146,95),(145,72)]),.1))
rgb=cv2.inpaint(rgb,(hole>60).astype('uint8')*255,9,cv2.INPAINT_TELEA)
body=Image.fromarray(np.dstack([rgb,np.asarray(body)[...,3]]),'RGBA')
# Forearm: cut above the elbow and turned around it.
arm=cut(body,polygon(size,at([(167,50),(196,50),(200,86),(195,96),(189,104),(178,104),(177,96),(179,82),(167,68)])))
rest=cut(body,Image.eval(polygon(size,at([(166,50),(200,50),(201,88),(196,92),(177,97),(178,83),(166,69)])),lambda v:255-v))
pivot=at([(185,103)])[0];ANGLE=25
fold=lambda layer:layer.rotate(ANGLE,Image.BICUBIC,center=pivot)
arm=fold(arm)
# Radio from the portrait (960x856 cut-out): body and antenna, without shirt.
photo=Image.open(ARENA/'vs-dario.webp').convert('RGBA').crop((600,500,960,856)).resize((1080,1068),Image.LANCZOS)
q=1080/720
outline=[(44,640),(44,590),(32,585),(48,480),(62,445),(82,440),(92,415),(124,410),(124,376),(160,374),(166,386),(208,384),(214,418),(230,412),(268,250),(300,120),(326,48),(344,40),(362,52),(358,96),(330,215),(292,360),(284,438),(302,462),(306,500),(296,590),(272,612),(256,640),(200,664),(70,664)]
radio=cut(photo,polygon(photo.size,[(x*q,y*q) for x,y in outline],1.5)).crop((int(26*q),int(34*q),int(370*q),int(668*q)))
# Lift the blacks slightly so that it reads at fighting distance.
r=np.asarray(radio).astype(float);low=r[...,:3].min(2,keepdims=True);shirt=(r[...,:3].max(2,keepdims=True)-low)>38
r[...,:3]=np.where(shirt,np.minimum(low,40),r[...,:3])       # no yellow edge from the shirt
r[...,:3]=np.clip(r[...,:3]*1.12+16,0,255);radio=Image.fromarray(r.astype('uint8'),'RGBA')
rh=int(66*K);radio=radio.resize((int(radio.width*rh/radio.height),rh),Image.LANCZOS).rotate(4,Image.BICUBIC,expand=True)
# The fist after the turn; the radio goes behind it, its speaker at the mouth.
c=np.deg2rad(-ANGLE);fx,fy=at([(180,65)])[0];dx,dy=fx-pivot[0],fy-pivot[1]
hand=(pivot[0]+dx*np.cos(c)-dy*np.sin(c),pivot[1]+dx*np.sin(c)+dy*np.cos(c))
canvas=Image.new('RGBA',size);canvas.alpha_composite(rest)
canvas.alpha_composite(radio,(int(hand[0]-radio.width*.42),int(hand[1]-radio.height*.90)))
canvas.alpha_composite(arm)
canvas.resize((TILE[2]*OUT,TILE[3]*OUT),Image.LANCZOS).save(ARENA/'dario-radio.webp',quality=92,alpha_quality=95,method=6)
