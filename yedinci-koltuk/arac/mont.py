import sys; from PIL import Image
cik=sys.argv[1]; k=int(sys.argv[2]); w=int(sys.argv[3]); im=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
im=[x.resize((w,int(x.height*w/x.width)),Image.LANCZOS) for x in im]; h=max(x.height for x in im); n=len(im); t=Image.new('RGB',(k*w+8*(k-1),((n+k-1)//k)*(h+8)-8),(90,90,90))
for i,x in enumerate(im): t.paste(x,((i%k)*(w+8),(i//k)*(h+8)))
t.save(cik)
