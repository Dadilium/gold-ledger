"""Stitch Forever zone maps (12 tiles of 256px, 4x3, cropped to 1002x668) into maps/<zoneId>.jpg.
Source: Gethe/wow-ui-textures, branch 'forever', folder WorldMap/. Run inside a clone of that repo:
  python3 tools/build_maps.py /path/to/wow-ui-textures /path/to/gold-ledger/maps"""
import re,subprocess,sys,io,os
from PIL import Image
Z={1:"DunMorogh",3:"Badlands",4:"BLASTEDLANDS",8:"SwampOfSorrows",10:"Duskwood",11:"Wetlands",12:"Elwynn",14:"Durotar",15:"Dustwallow",16:"Aszhara",
17:"Barrens",28:"WesternPlaguelands",33:"Stranglethorn",36:"Alterac",38:"LochModan",40:"Westfall",41:"DeadwindPass",44:"Redridge",45:"Arathi",46:"BurningSteppes",
47:"Hinterlands",51:"SearingGorge",85:"Tirisfal",130:"Silverpine",139:"EasternPlaguelands",141:"Teldrassil",148:"Darkshore",215:"Mulgore",267:"Hilsbrad",
331:"Ashenvale",357:"Feralas",361:"Felwood",400:"Thousandneedles",405:"Desolace",406:"StonetalonMountains",440:"Tanaris",490:"UngoroCrater",493:"Moonglade",
618:"Winterspring",1377:"Silithus",1638:"ThunderBluff"}
repo,out=sys.argv[1],sys.argv[2];REF='origin/forever'
git=lambda *a:subprocess.run(['git','-C',repo,*a],capture_output=True,check=True).stdout
for zid,base in Z.items():
    done=False
    for folder in (base+'_C60',base):
        names=git('ls-tree','--name-only',REF,f'WorldMap/{folder}/').decode().split()
        tiles={}
        for p in names:
            m=re.fullmatch(re.escape(folder)+r'_?(\d+)\.png',os.path.basename(p),re.I)
            if m:tiles[int(m.group(1))]=p
        if all(i in tiles for i in range(1,13)):
            im=Image.new('RGB',(1024,768))
            for i in range(1,13):
                t=Image.open(io.BytesIO(git('show',f'{REF}:{tiles[i]}'))).convert('RGB')
                im.paste(t,(((i-1)%4)*256,((i-1)//4)*256))
            im.crop((0,0,1002,668)).save(f'{out}/{zid}.jpg',quality=82)
            print(zid,folder);done=True;break
    if not done:print(zid,base,'MISSING')
