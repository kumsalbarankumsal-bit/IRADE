#!/bin/bash
# vakagez.sh 1.1 : vakanın bütün adımlarını çeker → .gecici/vk-1.1.png
k=$1; boy=${2:-1280x800}; n=$(node -e "import('./src/veri/vakalar.js').then(m=>console.log(m.VAKA['$k'].adimlar.length))"); a=()
for ((i=0;i<n;i++)); do a+=("js:depo.yaz({kur:{ad:'Baran',not:3},vaka:{'$k':{adim:$i}}});git({ad:'kure'});undefined" "bekle:60" "js:git({ad:'vaka',kod:'$k',z:$i});undefined" "bekle:2600" "cek"); done
timeout 100 node arac/gez.mjs "vk-$k" $boy "bekle:300" "${a[@]}"
f=(); for ((i=0;i<n;i++)); do f+=(".gecici/vk-$k-$i.png"); done; python3 arac/mont.py ".gecici/vk-$k.png" 2 900 "${f[@]}"
