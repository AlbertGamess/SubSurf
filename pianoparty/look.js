'use strict';
const SAVE='pianoparty-',PFLOOR=-.6,GY=-.6,PLACES=[
 {k:'hall',top:'#2a0614',mid:'#5a1028',hor:'#8a2a3a',sun:'#ffe4b8',si:1.5,az:.3,el:1.0,cloud:0,cC:'#5a1028',cD:'#2a0614',fog:'#4a0c22',fd:.012,deep:'#2a0614',shal:'#8a2a3a',hs:'#ffd0b0',hg:'#7a2a3a',hi:.7,wave:0,snow:.12,ex:.85,glow:2.6},
 {k:'beach',top:'#2a80d8',mid:'#7cd0f0',hor:'#e0f6f0',sun:'#fff0c8',si:2.1,az:.6,el:.8,cloud:.5,cC:'#ffffff',cD:'#a8cede',fog:'#c0ecf0',fd:.007,deep:'#0a6a9a',shal:'#3ae0d0',hs:'#d8f4ff',hg:'#e0c890',hi:.5,wave:.5,snow:.06,ex:.7,glow:1.6},
 {k:'city',top:'#070a2c',mid:'#2a1660',hor:'#c03a8a',sun:'#b8c0ff',si:1.1,az:.4,el:.8,cloud:.2,cC:'#5a2a80',cD:'#140a38',fog:'#3a1a60',fd:.011,deep:'#0a0a30',shal:'#8a2a90',hs:'#a090ff',hg:'#6a2a80',hi:.75,star:1,wave:0,snow:.15,ex:1,glow:3.4},
 {k:'space',top:'#03020f',mid:'#120a38',hor:'#3a1a7a',sun:'#f0e8ff',si:1.5,az:.5,el:.7,cloud:0,cC:'#2a1a60',cD:'#0a0628',fog:'#1a0e44',fd:.006,deep:'#05041c',shal:'#4a2ab0',hs:'#b0b0ff',hg:'#5a3aa8',hi:.75,star:1.3,aur:.6,wave:0,snow:.2,ex:.98,glow:3.4}],
 SONG={n:8,s:'pluck',bpm:[112,112,112],key:[0,2,-3,5],p:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],m:[[12,16,19,16,24,,19,16],[21,,16,,12,16,21,],[17,21,24,21,29,,24,21],[19,,23,,26,23,19,]]},
 CFG={worlds:['Concert hall','Beach party','City lights','Space concert'],oldBest:'',keepCombo:0,comboTime:6,final:'The best pianist in the world!',bossWin:'You beat the robot pianist!',
 shop:[{n:'Grand piano',p:0,d:'The classic sound'},{n:'Music box',p:120,d:'More time to hit every note'},{n:'Toy xylophone',p:300,d:'It forgives your first 4 mistakes'},{n:'Golden piano',p:700,d:'Two times more coins'},{n:'Space piano',p:1400,d:'Laser sound and bigger points'}]};
