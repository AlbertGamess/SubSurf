'use strict';
const SAVE='novio-',PFLOOR=-.1,GY=0,PLACES=[
 {k:'snow',top:'#5a6ac0',mid:'#e89ab8',hor:'#ffd8b8',sun:'#ffd8b0',si:2.1,az:2.3,el:.75,cloud:.5,cC:'#fff0f0',cD:'#b48ac0',fog:'#f4c4c8',fd:.012,deep:'#0a4a6a',shal:'#4ab8cc',hs:'#ffe0f0',hg:'#b8a8d0',hi:.55,wave:0,snow:.3,ex:.72,glow:1.6},
 {k:'beach',top:'#1f78d0',mid:'#6cbcf0',hor:'#d6f0fa',sun:'#fff0d4',si:2.4,az:2.3,el:.95,cloud:.4,cC:'#ffffff',cD:'#a9c8e4',fog:'#c8e8f6',fd:.008,deep:'#04527a',shal:'#2cc4cc',hs:'#d4ecff',hg:'#d8c49a',hi:.55,wave:.6,snow:0,ex:.72,glow:1},
 {k:'disco',top:'#060820',mid:'#1a1650',hor:'#5a2c70',sun:'#b8c0ff',si:1.1,az:2.4,el:1,cloud:.2,cC:'#4a3a78',cD:'#120c30',fog:'#2c1c4e',fd:.012,deep:'#0a1030',shal:'#4a3a90',hs:'#a89af0',hg:'#6a4a80',hi:1,star:1,wave:0,snow:0,ex:1.05,glow:2.6},
 {k:'candy',top:'#b06ae0',mid:'#ffa8d8',hor:'#fff0c8',sun:'#fff0dc',si:2.1,az:2.3,el:.9,cloud:.5,cC:'#fff4fa',cD:'#d8a0d8',fog:'#ffd8ec',fd:.009,deep:'#2a3a80',shal:'#6ac8e0',hs:'#ffe8f8',hg:'#e0a8c0',hi:.6,wave:0,snow:0,ex:.7,glow:1.3}],
 SONG={n:8,s:'bell',bpm:[88,120,150],key:[0,5,-3,2],p:[[0,4,7],[9,12,16],[5,9,12],[7,11,14],[0,4,7],[4,7,11],[5,9,12],[7,11,14]],m:[[16,,19,16,,12,14,],[16,,12,,9,,12,],[17,,21,17,,16,12,],[14,11,14,19,,14,,],[24,,23,21,,19,16,],[19,,16,,11,,14,16],[17,,16,14,,12,9,],[11,,14,,19,,,]]},
 CFG={worlds:['Snow village','Penguin beach','Disco night','Candy land'],oldBest:'',keepCombo:1,final:'Love wins!',bossWin:'You caught him!',
 shop:[{n:'Flower',p:0,d:'A pretty flower for your head'},{n:'Ice skates',p:120,d:'You run faster'},{n:'Big watch',p:300,d:'You have more time'},{n:'Heart compass',p:700,d:'An arrow points to him sometimes'},{n:'Rocket love',p:1400,d:'Very fast, and the arrow too'}]};
