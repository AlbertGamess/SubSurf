'use strict';
const SAVE='evilsister-',PFLOOR=0,GY=0,PLACES=[
 {k:'home',top:'#060a24',mid:'#101a40',hor:'#1c2450',sun:'#8aa8ff',si:.75,az:-.6,el:.95,cloud:0,cC:'#101a40',cD:'#060a24',fog:'#0c0f2a',fd:.012,deep:'#060a24',shal:'#1c2450',hs:'#7088e0',hg:'#4a3a60',hi:.55,wave:0,snow:.06,ex:1.05,glow:3},
 {k:'attic',top:'#0c0a18',mid:'#241828',hor:'#3a2430',sun:'#ffc890',si:.7,az:.6,el:.95,cloud:0,cC:'#241828',cD:'#0c0a18',fog:'#160e16',fd:.012,deep:'#0c0a18',shal:'#3a2430',hs:'#c09880',hg:'#5a3a30',hi:.55,wave:0,snow:.2,ex:1.05,glow:3},
 {k:'manor',top:'#04100e',mid:'#0c2a26',hor:'#184038',sun:'#a0ffd8',si:.65,az:-.5,el:.95,cloud:0,cC:'#0c2a26',cD:'#04100e',fog:'#061614',fd:.014,deep:'#04100e',shal:'#184038',hs:'#60c0a8',hg:'#304a48',hi:.55,wave:0,snow:.12,ex:1.1,glow:3.2},
 {k:'candy',top:'#14041e',mid:'#34104a',hor:'#5a1a6a',sun:'#ffb0f0',si:.8,az:.5,el:.95,cloud:0,cC:'#34104a',cD:'#14041e',fog:'#1e082c',fd:.012,deep:'#14041e',shal:'#5a1a6a',hs:'#d090ff',hg:'#6a3070',hi:.6,wave:0,snow:.15,ex:1.05,glow:3.2}],
 SONG={n:8,s:'pluck',bpm:[92,108,168],key:[0,-2,1,3],p:[[0,3,7],[0,3,8],[2,5,8],[7,11,14],[0,3,7],[5,8,12],[3,7,10],[7,11,14]],m:[[12,,15,,12,11,12,],[15,,,14,12,,,],[14,,17,,14,13,14,],[19,,17,,14,,11,],[12,,15,19,,18,19,],[20,,17,,12,,,],[15,14,15,19,,,,],[14,,11,,7,,,]]},
 CFG={worlds:['Your house','The attic','Spooky manor','Candy castle'],oldBest:'',keepCombo:1,comboTime:9,final:'You escaped forever!',bossWin:'Your sister says sorry!',
 shop:[{n:'Pyjamas',p:0,d:'Soft and quiet'},{n:'Cushion bag',p:120,d:'You start with 5 cushions'},{n:'Teddy bear',p:300,d:'It gets the pan once for you'},{n:'Golden pyjamas',p:700,d:'Two times more coins'},{n:'Rocket slippers',p:1400,d:'You run much faster'}]};
