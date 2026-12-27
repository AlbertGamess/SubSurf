'use strict';
const SAVE='pokethebum-',PFLOOR=-.2,PLACES=[
 {k:'day',top:'#2f86d8',mid:'#8accf4',hor:'#e2f5fb',sun:'#fff0d8',si:1.9,az:2.5,el:.95,cloud:.55,cC:'#ffffff',cD:'#b4cde4',fog:'#d8eef6',fd:.004,deep:'#0a4a6a',shal:'#4ab8cc',hs:'#eaf6ff',hg:'#c8b8a0',hi:.6,wave:0,snow:0,ex:.7,glow:1.2},
 {k:'jungle',top:'#3a9a8a',mid:'#a4d88a',hor:'#f4f0b0',sun:'#ffe8a8',si:1.9,az:2.4,el:.9,cloud:.4,cC:'#fffbe0',cD:'#a8c890',fog:'#d8ecb0',fd:.012,deep:'#0a4a3a',shal:'#4ab88c',hs:'#f4ffe0',hg:'#a89860',hi:.55,wave:0,snow:0,ex:.7,glow:1.2},
 {k:'ice',top:'#040c2a',mid:'#0c2a58',hor:'#2a6a88',sun:'#cfe4ff',si:1.5,az:2.4,el:.9,cloud:.1,cC:'#4a6a9a',cD:'#101c3a',fog:'#1c4a68',fd:.01,deep:'#03142c',shal:'#17907e',hs:'#a8d0f0',hg:'#6a8aa8',hi:.7,star:1,aur:1,wave:0,snow:0,ex:.82,glow:2.2},
 {k:'space',top:'#02020c',mid:'#140a30',hor:'#3a1a68',sun:'#f0e8ff',si:1.6,az:2.6,el:.9,cloud:0,cC:'#000000',cD:'#000000',fog:'#1a0e38',fd:.004,deep:'#000000',shal:'#000000',hs:'#c0b8ff',hg:'#7a6aa8',hi:.7,star:1.6,aur:.2,wave:0,snow:0,ex:.8,glow:2.4}],
 SONG={n:8,s:'pluck',bpm:[96,124,146],key:[0,3,-2,5],p:[[0,4,7],[0,4,7],[5,9,12],[7,11,14],[0,4,7],[9,12,16],[2,5,9],[7,11,14]],m:[[12,,16,12,,16,19,],[18,19,,16,,12,,],[17,,21,17,,21,24,],[23,21,19,17,14,,11,],[12,,16,12,,16,19,],[21,,20,21,,16,,],[14,17,,14,21,,17,],[19,,17,,14,,11,]]},
 CFG={worlds:['The hospital','The jungle clinic','The ice clinic','The space clinic'],oldBest:'pokethebum-record',keepCombo:1,final:'You cured everybody!',bossWin:'Giant patient cured!',
 shop:[{n:'Syringe',p:0,d:'The normal one'},{n:'Laser aim',p:120,d:'A red light shows where it goes'},{n:'Slow hand',p:350,d:'It moves more slowly'},{n:'Golden poker',p:800,d:'Two times more coins'},{n:'Rocket poker',p:1500,d:'It is easier to hit the target'}]};
