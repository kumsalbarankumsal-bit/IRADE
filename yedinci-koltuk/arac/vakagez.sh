#!/bin/bash
# vakagez.sh 1.1 [boy] : vakanın bütün adımlarını çeker → .gecici/vk-1.1.png   (ADIM="3 5" yalnız o adımlar, SUT sütun sayısı, BEK bekleme)
k=$1; boy=${2:-1280x800}; n=$(node -e "import('./src/veri/vakalar.js').then(m=>console.log(m.VAKA['$k'].adimlar.length))"); a=(); l=(${ADIM:-$(seq 0 $((n-1)))})
for i in "${l[@]}"; do a+=("js:depo.yaz({tanitim:'x',kur:{ad:'Baran',not:3},vaka:{'$k':{adim:$i}}});git({ad:'kure'});undefined" "bekle:60" "js:git({ad:'vaka',kod:'$k',z:$i});undefined" "bekle:${BEK:-2600}" "cek"); done
BIT=${BIT:-5000} timeout 100 node arac/gez.mjs "vk-$k" $boy "bekle:300" "${a[@]}"
f=(); for ((i=0;i<${#l[@]};i++)); do f+=(".gecici/vk-$k-$i.png"); done; python3 arac/mont.py ".gecici/vk-$k.png" ${SUT:-2} ${EN:-900} "${f[@]}"
