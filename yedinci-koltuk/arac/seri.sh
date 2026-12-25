#!/bin/bash
# seri.sh ad sahne boy kare "js1" "js2" ... → .gecici/ad-N.png, hepsi aynı anda
ad=$1; sahne=$2; boy=$3; n=$4; shift 4; i=0; for j in "$@"; do timeout 58 node arac/cek.mjs .gecici/$ad-$i.png "dene.html?s=$sahne" $boy "$j" $n & i=$((i+1)); (( i % 4 == 0 )) && wait; done; wait
python3 - "$ad" $i <<'PY'
import sys; from PIL import Image
ad,n=sys.argv[1],int(sys.argv[2]); im=[Image.open(f'.gecici/{ad}-{i}.png').convert('RGB') for i in range(n)]
w=960; im=[x.resize((w,int(x.height*w/x.width)),Image.LANCZOS) for x in im]; h=im[0].height; k=2 if n>1 else 1; t=Image.new('RGB',(k*w+8*(k-1),((n+k-1)//k)*(h+8)-8),(90,90,90))
for i,x in enumerate(im): t.paste(x,((i%k)*(w+8),(i//k)*(h+8)))
t.save(f'.gecici/{ad}.png')
PY
