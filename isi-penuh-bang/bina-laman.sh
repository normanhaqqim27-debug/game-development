#!/bin/sh
# Dijalankan oleh Netlify: salin game dan tambah tag pratonton dengan alamat sebenar laman ($URL).
set -eu
cd "$(dirname "$0")"
rm -rf ../dist && mkdir ../dist
cp laman/* ../dist/
U="${URL:-http://localhost}"
awk -v u="$U" '{print} /<title>/ && !d {d=1
print "<meta name=\"description\" content=\"Jaga stesen minyak 7 hari, jangan sampai jem. Main percuma terus di telefon.\">"
print "<meta property=\"og:type\" content=\"website\">"
print "<meta property=\"og:title\" content=\"Isi Penuh, Bang!\">"
print "<meta property=\"og:description\" content=\"Jaga stesen minyak 7 hari, jangan sampai jem. Main percuma terus di telefon.\">"
print "<meta property=\"og:url\" content=\"" u "/\">"
print "<meta property=\"og:image\" content=\"" u "/pratonton.jpg\">"
print "<meta property=\"og:image:width\" content=\"1200\"><meta property=\"og:image:height\" content=\"630\">"
print "<meta name=\"twitter:card\" content=\"summary_large_image\">"
print "<meta name=\"mobile-web-app-capable\" content=\"yes\"><meta name=\"apple-mobile-web-app-capable\" content=\"yes\">"
print "<meta name=\"theme-color\" content=\"#063f44\">"
print "<link rel=\"icon\" href=\"/ikon.png\"><link rel=\"apple-touch-icon\" href=\"/ikon.png\"><link rel=\"manifest\" href=\"/manifest.webmanifest\">"}' index.html > ../dist/index.html
sed -n 's/^const VER=\([0-9]*\);$/\1/p' index.html > ../dist/versi.txt
grep -q '^[0-9][0-9]*$' ../dist/versi.txt
