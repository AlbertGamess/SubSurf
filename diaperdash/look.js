'use strict';
const SAVE='diaperdash-',PFLOOR=-.2,GY=0,PLACES=[
 {k:'vet',top:'#2f86d8',mid:'#8accf4',hor:'#e2f5fb',sun:'#fff0d8',si:1.8,az:2.5,el:.95,cloud:.5,cC:'#ffffff',cD:'#b4cde4',fog:'#d8eef6',fd:.004,deep:'#0a4a6a',shal:'#4ab8cc',hs:'#eaf6ff',hg:'#c8a888',hi:.55,wave:0,snow:0,ex:0.65,glow:1.2},
 {k:'garden',top:'#2a7ad0',mid:'#7ac4f0',hor:'#eaf8e8',sun:'#fff0c8',si:2.3,az:2.3,el:.85,cloud:.5,cC:'#ffffff',cD:'#a8c8dc',fog:'#dcf0e0',fd:.012,deep:'#0a4a6a',shal:'#4ab8cc',hs:'#dcf4ff',hg:'#a8b078',hi:.5,wave:0,snow:0,ex:0.64,glow:1},
 {k:'beach',top:'#1f78d0',mid:'#6cbcf0',hor:'#d6f0fa',sun:'#fff0d4',si:2.3,az:2.3,el:.9,cloud:.4,cC:'#ffffff',cD:'#a9c8e4',fog:'#c8e8f6',fd:.005,deep:'#04527a',shal:'#2cc4cc',hs:'#d4ecff',hg:'#d8c49a',hi:.5,wave:.9,snow:0,ex:0.62,glow:1},
 {k:'space',top:'#04041a',mid:'#141040',hor:'#3a2a70',sun:'#e8e0ff',si:1.9,az:2.5,el:.8,cloud:.2,cC:'#3a3a6a',cD:'#121238',fog:'#1c1c44',fd:.006,deep:'#0a1030',shal:'#4a3a90',hs:'#ffb888',hg:'#6a3a40',hi:.75,star:1,wave:0,snow:0,ex:0.79,glow:2.4}],
 SONG={n:8,s:'pluck',bpm:[104,136,168],key:[5,0,3,-2],p:[[0,4,7],[5,9,12],[0,4,7],[7,11,14],[0,4,7],[5,9,12],[2,5,9],[7,11,14]],m:[[12,,16,,19,,16,],[17,,21,,17,,14,],[16,16,,19,,16,12,],[14,,11,,7,,,],[12,,16,,19,,24,],[21,,17,,21,,,],[14,17,21,,17,14,,],[11,14,19,,14,11,,]]},
 CFG={worlds:['The nursery','The garden','The beach','The moon'],oldBest:'',keepCombo:1,final:'All the bums are clean!',bossWin:'Giant baby clean!',
 shop:[{n:'Wet wipe',p:0,d:'It cleans the stains'},{n:'Super wipe',p:100,d:'It is much bigger'},{n:'Magic powder',p:280,d:'One tap is enough'},{n:'Rubber duck',p:650,d:'The babies wait longer'},{n:'Golden bin',p:1300,d:'Two times more coins'}]};
