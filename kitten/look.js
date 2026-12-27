'use strict';
const SAVE='kitten-',PFLOOR=-.2,GY=0,PLACES=[
 {k:'vet',top:'#2f86d8',mid:'#8accf4',hor:'#e2f5fb',sun:'#fff0d8',si:1.8,az:2.5,el:.95,cloud:.5,cC:'#ffffff',cD:'#b4cde4',fog:'#d8eef6',fd:.004,deep:'#0a4a6a',shal:'#4ab8cc',hs:'#eaf6ff',hg:'#c8a888',hi:.55,wave:0,snow:0,ex:.76,glow:1.2},
 {k:'garden',top:'#2a7ad0',mid:'#7ac4f0',hor:'#eaf8e8',sun:'#fff0c8',si:2.3,az:2.3,el:.85,cloud:.5,cC:'#ffffff',cD:'#a8c8dc',fog:'#dcf0e0',fd:.012,deep:'#0a4a6a',shal:'#4ab8cc',hs:'#dcf4ff',hg:'#a8b078',hi:.5,wave:0,snow:0,ex:.74,glow:1},
 {k:'beach',top:'#1f78d0',mid:'#6cbcf0',hor:'#d6f0fa',sun:'#fff0d4',si:2.3,az:2.3,el:.9,cloud:.4,cC:'#ffffff',cD:'#a9c8e4',fog:'#c8e8f6',fd:.005,deep:'#04527a',shal:'#2cc4cc',hs:'#d4ecff',hg:'#d8c49a',hi:.5,wave:.9,snow:0,ex:.72,glow:1},
 {k:'night',top:'#060a28',mid:'#1a2058',hor:'#4a3a78',sun:'#ffd0a0',si:1.5,az:2.5,el:.8,cloud:.2,cC:'#3a3a6a',cD:'#121238',fog:'#1c1c44',fd:.006,deep:'#0a1030',shal:'#4a3a90',hs:'#ffb888',hg:'#6a3a40',hi:.75,star:1,wave:0,snow:.2,ex:.92,glow:2.4}],
 SONG={n:6,s:'soft',bpm:[76,84,92],key:[5,0,3,-2],p:[[0,4,7],[0,4,7],[5,9,12],[0,4,7],[2,5,9],[7,11,14],[0,4,7],[7,11,14]],m:[[16,,19,,16,],[12,,,,14,16],[17,,21,,17,],[16,,,,,],[14,,17,,14,],[11,,14,,19,],[16,,12,,,],[14,,,,,]]},
 CFG={worlds:['The vet','The garden','The beach','The cosy house'],oldBest:'',keepCombo:1,final:'You are the best vet in the world!',bossWin:'Big baby cured!',menuTap:1,
 shop:[{n:'Basket',p:0,d:'A soft basket with a cushion'},{n:'Pink bow',p:60,d:'Kittens love it'},{n:'Party hat',p:150,d:'Every day is a party'},{n:'Wizard hat',p:350,d:'With magic stars'},{n:'Crown',p:700,d:'For kings and queens'}]};
