'use strict';
const SAVE='yutis-',PFLOOR=-99,GY=0,PLACES=[
 {k:'day',top:'#1f8ad8',mid:'#6ad0e8',hor:'#ffe4b8',sun:'#ffe8c0',si:1.7,az:-.7,el:.7,cloud:.45,cC:'#fff8ee',cD:'#e8b8a8',fog:'#c8ecf0',fd:.006,deep:'#0a6aa8',shal:'#2ad0c8',hs:'#e8f8ff',hg:'#8ae0e0',hi:.6,wave:1,snow:.05,ex:.72,glow:1.2},
 {k:'rain',top:'#2c3a5c',mid:'#5a7090',hor:'#9ab0c0',sun:'#d0e0ff',si:1.1,az:-.7,el:.8,cloud:.95,cC:'#8a9ab4',cD:'#3a4662',fog:'#7a90a8',fd:.012,deep:'#1a3a5a',shal:'#3a7a90',hs:'#b0c8e8',hg:'#4a6a88',hi:.7,wave:2,snow:.05,ex:.85,glow:1.6},
 {k:'night',top:'#050a28',mid:'#16245a',hor:'#4a3a90',sun:'#c0d0ff',si:1.2,az:-.6,el:.7,cloud:.2,cC:'#3a4a88',cD:'#141c48',fog:'#1e2860',fd:.009,deep:'#08102e',shal:'#1a3a80',hs:'#8aa0e8',hg:'#3a4a90',hi:.85,star:1,aur:.5,wave:1,snow:.3,ex:1,glow:3}];
const SONG={n:8,s:'pluck',bpm:[92,92,92],key:[0,-3,2,5],p:[[0,4,7],[5,9,12],[2,5,9],[7,11,14]],m:[[12,,16,19,,16,,],[17,,,21,,17,,],[14,,17,21,,17,,],[19,,,14,,11,,]]};
