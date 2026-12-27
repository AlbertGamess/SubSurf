'use strict';
const SAVE='frogswing3-',PFLOOR=-.1,GY=0,PLACES=[
 {k:'day',top:'#2a86cc',mid:'#7ecbe8',hor:'#d8f4ea',sun:'#fff2d0',si:2.1,az:.7,el:.7,cloud:.5,cC:'#ffffff',cD:'#a8cede',fog:'#bfe8e0',fd:.0085,deep:'#0a5a5c',shal:'#3ac8a0',hs:'#cfeeff',hg:'#7ab87a',hi:.45,wave:.6,snow:.12,ex:.74,glow:1.6},
 {k:'sunset',top:'#5a4ab0',mid:'#f08a9a',hor:'#ffcc8a',sun:'#ffb468',si:2.3,az:-.5,el:.26,cloud:.6,cC:'#ffd8b0',cD:'#a86a98',fog:'#f0b89a',fd:.0095,deep:'#4a2a5a',shal:'#e88a6a',hs:'#ffc0b0',hg:'#8a6a7a',hi:.5,wave:.5,snow:.15,ex:.74,glow:2},
 {k:'night',top:'#06102e',mid:'#12305c',hor:'#2a6a80',sun:'#b0d0ff',si:1.2,az:.5,el:.7,cloud:.2,cC:'#2a4a70',cD:'#0e1c38',fog:'#143a50',fd:.0115,deep:'#062a3a',shal:'#2ab09a',hs:'#7aa8e8',hg:'#2a6a5a',hi:.85,star:1,wave:.4,snow:.5,ex:1.02,glow:3.6},
 {k:'magic',top:'#1a0a3e',mid:'#5a2a94',hor:'#e078c0',sun:'#ffd0f0',si:1.5,az:.45,el:.5,cloud:.4,cC:'#c06ad0',cD:'#4a1a78',fog:'#8a48a8',fd:.011,deep:'#2a0a58',shal:'#c04ae0',hs:'#e0a8ff',hg:'#6a3a9a',hi:.75,star:.8,aur:.7,wave:.5,snow:.6,ex:.9,glow:3}],
 SONG={n:8,s:'pluck',bpm:[104,126,152],key:[0,3,-2,5],p:[[0,4,7],[0,4,9],[5,9,12],[7,11,14],[0,4,7],[9,12,16],[5,9,12],[7,11,14]],m:[[12,,16,19,,16,12,],[21,,19,16,,12,,],[17,,21,24,,21,17,],[19,,,23,,,26,],[24,,19,16,,19,24,],[21,24,,21,16,,12,],[17,,16,,17,,21,],[19,17,16,14,11,,7,]]},
 CFG={worlds:['Lily pond','Sunset swamp','Firefly night','Magic lagoon'],oldBest:'',keepCombo:1,comboTime:4,final:'King of the pond!',bossWin:'Giant wasp beaten!',
 shop:[{n:'Green frog',p:0,d:'Always happy to swing'},{n:'Blue frog',p:120,d:'Fireflies fly to its mouth'},{n:'Bubble frog',p:300,d:'It bounces on the water once in every run'},{n:'Golden frog',p:700,d:'Two times more coins'},{n:'Space frog',p:1400,d:'Longer tongue and faster swings'}]};
