'use strict';
const SAVE='crazyschool-',PFLOOR=-.1,GY=0,PLACES=[
 {k:'day',top:'#2f86dc',mid:'#7cc8f4',hor:'#d8f0ff',sun:'#fff0d0',si:1.5,az:.9,el:1.0,cloud:.4,cC:'#ffffff',cD:'#b4cce4',fog:'#ffe6a8',fd:.016,deep:'#0a5a7a',shal:'#3ac8c0',hs:'#fff6e0',hg:'#e0a860',hi:.8,wave:0,snow:.02,ex:.66,glow:1.6},
 {k:'canteen',top:'#2f86dc',mid:'#7cc8f4',hor:'#d8f0ff',sun:'#ffe8c8',si:1.4,az:-.8,el:1.0,cloud:.4,cC:'#ffffff',cD:'#b4cce4',fog:'#c8f0d8',fd:.016,deep:'#0a5a7a',shal:'#3ac8c0',hs:'#f0fff4',hg:'#7ac0a0',hi:.8,wave:0,snow:.02,ex:.66,glow:1.6},
 {k:'nap',top:'#04061c',mid:'#0c1238',hor:'#1c2058',sun:'#8aa0ff',si:.35,az:.7,el:1,cloud:.1,cC:'#1a2450',cD:'#0a1030',fog:'#100c34',fd:.036,deep:'#04061c',shal:'#2a2a80',hs:'#5a6ad0',hg:'#2a1a5a',hi:.42,star:1,wave:0,snow:.1,ex:1.05,glow:3.6},
 {k:'moon',top:'#02030f',mid:'#0a0c30',hor:'#2a1a5c',sun:'#e8f0ff',si:1.5,az:.6,el:.8,cloud:0,cC:'#1a2450',cD:'#0a1030',fog:'#140e3c',fd:.011,deep:'#04061c',shal:'#4a3ab0',hs:'#aab8ff',hg:'#5a4a9a',hi:.75,star:1.2,aur:.4,wave:0,snow:.1,ex:.95,glow:3.2}],
 SONG={n:8,s:'pluck',bpm:[124,150,184],key:[0,2,-3,4],p:[[0,4,7],[9,12,16],[5,9,12],[7,11,14],[4,7,11],[9,12,16],[2,5,9],[7,11,14]],m:[[19,12,16,19,24,,19,],[21,24,21,19,16,,,],[17,,21,24,26,,24,21],[23,19,23,26,19,,,],[28,,24,28,19,,24,],[21,,24,21,16,16,16,],[17,21,26,24,23,19,21,23],[24,,19,,24,,,]]},
 CFG={worlds:['The corridor','The canteen','Nap time','Moon school'],oldBest:'',keepCombo:0,comboTime:3,final:'Top marks in everything!',bossWin:'The headmaster fell over!',
 shop:[{n:'Red trainers',p:0,d:'Ready to run'},{n:'Sock magnet',p:120,d:'Socks fly to you'},{n:'Dog helmet',p:300,d:'The dog saves you once in every run'},{n:'Golden backpack',p:700,d:'Two times more coins'},{n:'Rocket backpack',p:1400,d:'You flip much faster'}]};
