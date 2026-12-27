'use strict';
const SAVE='abuela3-',PFLOOR=-.2,GY=0,PLACES=[
 {k:'street',top:'#2f7ad0',mid:'#8ac4f0',hor:'#f4ecd8',sun:'#ffeac8',si:2,az:2.4,el:.8,cloud:.5,cC:'#ffffff',cD:'#b4c4dc',fog:'#e4e8e0',fd:.006,deep:'#0a4a6a',shal:'#4ab8cc',hs:'#e0f0ff',hg:'#b0a088',hi:.5,wave:0,snow:0,ex:.76,glow:1.2},
 {k:'castle',top:'#4a5ab0',mid:'#e8a0a0',hor:'#ffd8a0',sun:'#ffc890',si:2,az:2.3,el:.55,cloud:.6,cC:'#ffe4d0',cD:'#a87aa8',fog:'#e8c0a8',fd:.007,deep:'#0a4a6a',shal:'#4ab8cc',hs:'#ffe0e0',hg:'#9a8a78',hi:.5,wave:0,snow:0,ex:.76,glow:1.6},
 {k:'night',top:'#060a24',mid:'#1a1e58',hor:'#4a3080',sun:'#b8c8ff',si:1.1,az:2.4,el:.9,cloud:.3,cC:'#3a3a78',cD:'#101030',fog:'#1e1c48',fd:.007,deep:'#0a1030',shal:'#4a3a90',hs:'#a8b0f0',hg:'#5a4a70',hi:.85,star:1,wave:0,snow:0,ex:.95,glow:2.4},
 {k:'ship',top:'#1f78d0',mid:'#6cbcf0',hor:'#d6f0fa',sun:'#fff0d4',si:2.1,az:2.3,el:.85,cloud:.4,cC:'#ffffff',cD:'#a9c8e4',fog:'#c8e8f6',fd:.004,deep:'#04527a',shal:'#2cc4cc',hs:'#d4ecff',hg:'#a8a898',hi:.5,wave:1.2,snow:0,ex:.74,glow:1.2}],
 SONG={n:8,s:'org',bpm:[100,132,164],key:[-3,0,-5,2],p:[[0,3,7],[0,3,7],[5,8,12],[7,11,14],[0,3,7],[8,12,15],[5,8,12],[7,11,14]],m:[[12,,,12,15,,14,],[12,,7,,,,,],[17,,,17,20,,19,],[14,,11,,,,,],[12,,15,,19,,18,19],[20,,19,,15,,12,],[17,,15,,14,,12,],[11,,14,,7,,,]]},
 CFG={worlds:['Our street','The old castle','The hotel at night','The big ship'],oldBest:'abuela-record',keepCombo:1,final:'No more thieves!',bossWin:'The big boss is caught!',
 shop:[{n:'Cream pie',p:0,d:'The classic one'},{n:'Fast pie',p:120,d:'It flies much faster'},{n:'Good glasses',p:300,d:'The photo is ready sooner'},{n:'Golden pie',p:700,d:'Two times more coins'},{n:'Sorry flowers',p:1400,d:'You can hit one wrong person'}]};
