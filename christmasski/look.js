'use strict';
const SAVE='christmasski-',PFLOOR=-.3,GY=0,PLACES=[
 {k:'day',top:'#2f74cc',mid:'#86bff0',hor:'#e2f0fa',sun:'#fff0d8',si:2.1,az:.55,el:.62,cloud:.5,cC:'#ffffff',cD:'#b4c8de',fog:'#bcd8f2',fd:.0062,deep:'#0a4a6a',shal:'#4ab8cc',hs:'#cfe6ff',hg:'#9ab8dc',hi:.36,wave:0,snow:.3,ex:.72,glow:1.6},
 {k:'sunset',top:'#4a4aa8',mid:'#e088a8',hor:'#ffc48a',sun:'#ffb878',si:2.2,az:-.5,el:.3,cloud:.6,cC:'#ffd8b8',cD:'#9a6aa0',fog:'#eab4a4',fd:.0072,deep:'#152c58',shal:'#c8708a',hs:'#e0b8e8',hg:'#8a88c0',hi:.5,wave:0,snow:.35,ex:.74,glow:2},
 {k:'night',top:'#050a28',mid:'#122458',hor:'#3a3a88',sun:'#a8c4ff',si:1.1,az:.5,el:.7,cloud:.2,cC:'#2a3a70',cD:'#0e1638',fog:'#1a2450',fd:.008,deep:'#0a1030',shal:'#4a3a90',hs:'#6a88d8',hg:'#3a4a88',hi:.75,star:1,wave:0,snow:.5,ex:1,glow:3.4},
 {k:'aurora',top:'#030a22',mid:'#0a2c50',hor:'#1c6474',sun:'#b0e0ff',si:1.2,az:.45,el:.6,cloud:.1,cC:'#28486a',cD:'#0a1830',fog:'#124458',fd:.008,deep:'#03142c',shal:'#17907e',hs:'#5ab8c0',hg:'#2a6a80',hi:.8,star:1,aur:1,wave:0,snow:.7,ex:1,glow:3}],
 SONG={n:8,s:'bell',bpm:[108,138,170],key:[0,-3,2,5],p:[[0,4,7],[5,9,12],[7,11,14],[0,4,7],[9,12,16],[5,9,12],[7,11,14],[0,4,7]],m:[[19,,16,19,,,24,],[21,,17,21,,,24,],[23,21,19,17,16,14,,],[16,,19,,12,,,],[21,,24,,21,,16,],[17,,21,,24,,21,],[19,17,16,14,11,,14,],[12,,16,,12,,,]]},
 CFG={worlds:['Pine forest','Sunset village','Night of lights','Northern lights'],oldBest:'',keepCombo:0,comboTime:3,final:'King of the mountain!',bossWin:'Giant snowman beaten!',
 shop:[{n:'Wooden skis',p:0,d:'Good old skis'},{n:'Present magnet',p:120,d:'Presents fly to you'},{n:'Helmet',p:300,d:'It saves you once in every run'},{n:'Golden skis',p:700,d:'Two times more coins'},{n:'Rocket skis',p:1400,d:'You jump much higher'}]};
