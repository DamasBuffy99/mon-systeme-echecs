# Dessine les icônes de l'appli dans public/ :  python outils/icones.py   (Windows : police Segoe UI Symbol)
import os
from PIL import Image,ImageDraw,ImageFont
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public')
def icone(nom,part,rond):
    n=1024;im=Image.new('RGBA',(n,n),(0,0,0,0));d=ImageDraw.Draw(im)
    d.rounded_rectangle((0,0,n-1,n-1),radius=190 if rond else 0,fill='#262420')
    f=ImageFont.truetype('seguisym.ttf',1000);b=d.textbbox((0,0),'♞',font=f)
    f=ImageFont.truetype('seguisym.ttf',int(1000*part*n/max(b[2]-b[0],b[3]-b[1])));b=d.textbbox((0,0),'♞',font=f)
    d.text(((n-b[0]-b[2])/2,(n-b[1]-b[3])/2),'♞',font=f,fill='#c9a14a')
    t=int(nom.split('-')[-1]);im=im.resize((t,t),Image.LANCZOS)
    (im if rond else im.convert('RGB')).save(os.path.join(D,nom+'.png'),optimize=True)
icone('icone-192',.68,True);icone('icone-512',.68,True);icone('icone-masque-512',.52,False);icone('icone-apple-180',.62,False)
