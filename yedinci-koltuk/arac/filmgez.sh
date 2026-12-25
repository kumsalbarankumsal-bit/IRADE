#!/bin/bash
# filmgez.sh 1.1 [boy] : film karelerini çeker → .gecici/fl-1.1.png
k=$1; boy=${2:-1280x800}; n=$(node -e "import('./src/veri/vakalar.js').then(m=>console.log(m.VAKA['$k'].adimlar[0].kare.length))"); a=("js:depo.yaz({kur:{ad:'Baran',not:3}});git({ad:'vaka',kod:'$k'});undefined")
for ((i=0;i<n;i++)); do a+=("bekle:${3:-3600}" "cek" "tus:ArrowRight"); done
OLCEK=${OLCEK:-.6} timeout 100 node arac/gez.mjs "fl-$k" $boy "bekle:300" "${a[@]}"
f=(); for ((i=0;i<n;i++)); do f+=(".gecici/fl-$k-$i.png"); done; python3 arac/mont.py ".gecici/fl-$k.png" 2 800 "${f[@]}"
