'use strict';
const SAVE='lighthouse3-',PFLOOR=-.1,GY=0,PLACES=[
 {k:'night',top:'#060f30',mid:'#14376a',hor:'#4a7aa8',sun:'#b8d0ff',si:1.0,az:-.7,el:.75,cloud:.25,cC:'#3a5a88',cD:'#101e40',fog:'#1e4068',fd:.008,deep:'#06223e',shal:'#1c8a90',hs:'#7aa0e0',hg:'#2a5a70',hi:.62,star:1,wave:.4,snow:.06,ex:1.0,glow:3},
 {k:'fog',top:'#1a2c40',mid:'#3c5a70',hor:'#7a9aa8',sun:'#cfe0ee',si:.8,az:-.6,el:.8,cloud:.8,cC:'#6a8494',cD:'#2a3e50',fog:'#4a6a7c',fd:.022,deep:'#123440',shal:'#3a8a88',hs:'#9ab8c8',hg:'#4a6a70',hi:.6,wave:.3,snow:.25,ex:.95,glow:2.6},
 {k:'storm',top:'#060a1e',mid:'#1a2248',hor:'#3c4478',sun:'#a0b0ff',si:.8,az:-.7,el:.7,cloud:1,cC:'#3a406c',cD:'#0c1028',fog:'#1c2450',fd:.012,deep:'#081430',shal:'#2a5a9a',hs:'#7080d8',hg:'#2a3468',hi:.62,wave:.9,snow:.1,ex:1.02,glow:3},
 {k:'aurora',top:'#030a24',mid:'#0a3054',hor:'#2a7a80',sun:'#c0f0ff',si:1.0,az:-.6,el:.7,cloud:.1,cC:'#2a4a6a',cD:'#0a1830',fog:'#124a58',fd:.009,deep:'#04203a',shal:'#1aa090',hs:'#6ac8d0',hg:'#2a6a80',hi:.66,star:1,aur:1.2,wave:.35,snow:.55,ex:1.0,glow:3}],
 SONG={n:6,s:'bell',bpm:[84,98,132],key:[0,-2,3,5],p:[[0,3,7],[8,12,15],[3,7,10],[10,14,17],[0,3,7],[5,8,12],[8,12,15],[7,11,14]],m:[[19,,15,12,,],[20,,19,15,,],[22,,19,15,,],[17,,14,10,,],[19,,24,22,,19],[20,,17,12,,],[24,,20,19,,15],[23,,19,14,,]]},
 CFG={worlds:['Calm night','Fog bank','Big storm','Northern lights'],oldBest:'lighthouse-best',keepCombo:1,comboTime:9,final:'Keeper of all the seas!',bossWin:'The giant kraken swam away!',
 shop:[{n:'Old lamp',p:0,d:'It has worked for 100 years'},{n:'Wide lens',p:120,d:'A wider light'},{n:'Life rings',p:300,d:'They save one lost boat in every run'},{n:'Golden lamp',p:700,d:'Two times more coins'},{n:'Star lamp',p:1400,d:'Boats sail faster and pirates run away sooner'}]};
