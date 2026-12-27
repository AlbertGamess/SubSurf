'use strict';
const SAVE='viraldance3-',PFLOOR=-.6,GY=-.6,PLACES=[
 {k:'beach',top:'#5a5ac8',mid:'#ff8a8a',hor:'#ffd08a',sun:'#ffc080',si:2.0,az:.3,el:.35,cloud:.5,cC:'#ffd8b8',cD:'#b0709a',fog:'#ffb896',fd:.008,deep:'#2a5a8a',shal:'#ff9a7a',hs:'#ffd8c8',hg:'#c88a7a',hi:.6,wave:.5,snow:.06,ex:.76,glow:2},
 {k:'disco',top:'#12041e',mid:'#3a0a5a',hor:'#8a1a8a',sun:'#ffd0ff',si:1.3,az:.3,el:1,cloud:0,cC:'#3a0a5a',cD:'#12041e',fog:'#2a0848',fd:.012,deep:'#12041e',shal:'#8a1a8a',hs:'#e0b0ff',hg:'#6a2a8a',hi:.7,wave:0,snow:.15,ex:.95,glow:3.4},
 {k:'city',top:'#070a2c',mid:'#1a2a70',hor:'#e0508a',sun:'#b8c0ff',si:1.1,az:.4,el:.8,cloud:.2,cC:'#5a2a80',cD:'#140a38',fog:'#2a2060',fd:.010,deep:'#0a0a30',shal:'#8a2a90',hs:'#a090ff',hg:'#6a2a80',hi:.75,star:1,wave:0,snow:.15,ex:1,glow:3.4},
 {k:'space',top:'#03020f',mid:'#0a1a48',hor:'#1a5a9a',sun:'#e0f0ff',si:1.5,az:.5,el:.7,cloud:0,cC:'#1a2a60',cD:'#060a28',fog:'#0e1a44',fd:.006,deep:'#05041c',shal:'#2a6ab0',hs:'#b0d0ff',hg:'#3a5aa8',hi:.75,star:1.3,aur:.9,wave:0,snow:.2,ex:.98,glow:3.4}],
 SONG={n:8,s:'pluck',bpm:[118,118,118],key:[0,3,-2,5],p:[[0,3,7],[8,12,15],[3,7,10],[10,14,17]],m:[[12,,15,12,19,,15,],[20,,19,15,12,,,],[15,,19,15,22,,19,],[17,,14,,10,,14,]]},
 CFG={worlds:['Sunset beach','Disco club','City roof','Space stage'],oldBest:'',keepCombo:0,comboTime:5,final:'The most viral dancer ever!',bossWin:'You won the dance battle!',
 shop:[{n:'Sunny',p:0,d:'Dances all day long'},{n:'DJ Beat',p:120,d:'More time to hit the arrows'},{n:'Robo',p:300,d:'It forgives your first 4 mistakes'},{n:'Golden star',p:700,d:'Two times more coins'},{n:'Alien Zee',p:1400,d:'Every perfect move gets double points'}]};
