(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const oc=42,He=33,Ge={EAST:27,FA:32,BAI:33,SPRING:34,SUMMER:35,AUTUMN:36,WINTER:37,PLUM:38,ORCHID:39,BAMBOO:40,CHRYSANTHEMUM:41},yh=["一万","二万","三万","四万","五万","六万","七万","八万","九万","一条","二条","三条","四条","五条","六条","七条","八条","九条","一筒","二筒","三筒","四筒","五筒","六筒","七筒","八筒","九筒","东风","南风","西风","北风","红中","发财","白板","春","夏","秋","冬","梅","兰","竹","菊"];function di(n){return n>=33&&n<=41}function zt(n){return n>=0&&n<=26}function Di(n){return n>=27&&n<=30}function Yt(n){return n===31||n===32}function dr(n){return n>=27&&n<=32}function kn(n){if(n>=0&&n<=8)return"wan";if(n>=9&&n<=17)return"tiao";if(n>=18&&n<=26)return"tong";if(n>=27&&n<=30)return"wind";if(n===31||n===32)return"dragon";if(n>=33&&n<=41)return"flower";throw new Error(`Invalid tile kind: ${n}`)}function ln(n){return zt(n)?n%9+1:0}function eo(n,e){return n<34||n>41?!1:(n-34)%4===e}function Ss(n){return yh[n]??`Unknown(${n})`}function ys(n){return[...n].sort((e,t)=>e-t)}function Zt(n){const e=new Array(He).fill(0);for(const t of n)t>=0&&t<He&&(e[t]=(e[t]??0)+1);return e}function lc(n,e){if(e!==0||n.length!==14)return!1;const t=Zt(n);let i=0;for(let s=0;s<He;s++){const r=t[s];if(r!==0){if(r%2!==0)return!1;i+=r/2}}return i===7}function aa(n,e,t,i){if(e===0){i.push([...t]);return}let s=-1;for(let r=0;r<He;r++)if(n[r]>0){s=r;break}s!==-1&&(n[s]>=3&&(n[s]-=3,t.push({type:"TRIPLET",tiles:[s,s,s]}),aa(n,e-1,t,i),t.pop(),n[s]+=3),zt(s)&&ln(s)<=7&&n[s+1]>=1&&n[s+2]>=1&&(n[s]-=1,n[s+1]-=1,n[s+2]-=1,t.push({type:"SEQUENCE",tiles:[s,s+1,s+2]}),aa(n,e-1,t,i),t.pop(),n[s]+=1,n[s+1]+=1,n[s+2]+=1))}function oa(n,e){if(e===0)return!0;let t=-1;for(let i=0;i<He;i++)if(n[i]>0){t=i;break}if(t===-1)return!1;if(n[t]>=3){if(n[t]-=3,oa(n,e-1))return n[t]+=3,!0;n[t]+=3}if(zt(t)&&ln(t)<=7&&n[t+1]>=1&&n[t+2]>=1){if(n[t]-=1,n[t+1]-=1,n[t+2]-=1,oa(n,e-1))return n[t]+=1,n[t+1]+=1,n[t+2]+=1,!0;n[t]+=1,n[t+1]+=1,n[t+2]+=1}return!1}function Ys(n,e,t=!1){const i=(4-e)*3+2;if(n.length!==i)return!1;if(t&&lc(n,e))return!0;const s=Zt(n),r=4-e;for(let a=0;a<He;a++)if(s[a]>=2){s[a]-=2;const o=oa(s,r);if(s[a]+=2,o)return!0}return!1}function Mh(n,e,t=!1){const i=(4-e)*3+2;if(n.length!==i)return[];const s=[],r=Zt(n);if(t&&lc(n,e)){const o=[];for(let l=0;l<He;l++){const c=r[l];for(let h=0;h<c/2;h++)o.push(l)}s.push({kind:"SEVEN_PAIRS",pairs:o})}const a=4-e;for(let o=0;o<He;o++)if(r[o]>=2){r[o]-=2;const l=[];aa(r,a,[],l);for(const c of l)s.push({kind:"STANDARD",pair:o,sets:c});r[o]+=2}return s}function cc(n,e,t=!1){const i=[],s=[...n,0];for(let r=0;r<He;r++)s[s.length-1]=r,Ys(s,e,t)&&i.push(r);return i}function Ho(n,e,t,i){if(!Di(n))return!1;if(!i)return!0;const s=n-Ge.EAST;return s===e||s===t}function xh(n,e){const{melds:t,flowers:i,winningTile:s,winType:r,seatWind:a,roundWind:o,isAfterKong:l,isLastTile:c,scoring:h}=e,u=[],d=[];h.baseFlower>0&&u.push({code:"BASE",name:"底花",flowers:h.baseFlower});let f=0,g=0;for(const E of i)h.enableSeatFlower&&eo(E,a)?(f+=h.seatFlowerValue,g++):f+=h.flowerTileValue;if(f>0){const E=h.enableSeatFlower&&g>0?`花牌(${i.length}张,含正花${g}张)`:`花牌(${i.length}张)`;u.push({code:"FLOWER_TILES",name:E,flowers:f})}if(h.fourFlowerSetBonus>0&&i.length>=4){const E=new Set(i);E.has(Ge.SPRING)&&E.has(Ge.SUMMER)&&E.has(Ge.AUTUMN)&&E.has(Ge.WINTER)&&u.push({code:"FOUR_SEASONS",name:"四季齐",flowers:h.fourFlowerSetBonus}),E.has(Ge.PLUM)&&E.has(Ge.ORCHID)&&E.has(Ge.BAMBOO)&&E.has(Ge.CHRYSANTHEMUM)&&u.push({code:"FOUR_PLANTS",name:"四君子齐",flowers:h.fourFlowerSetBonus}),i.filter(C=>C===Ge.BAI).length===4&&u.push({code:"FOUR_BAI",name:"四白板齐",flowers:h.fourFlowerSetBonus})}const _=t.every(E=>E.type==="AN_GANG");_&&h.menQingFlower>0&&u.push({code:"MEN_QING",name:"门清",flowers:h.menQingFlower}),r==="ZIMO"&&h.ziMoFlower>0&&u.push({code:"ZI_MO",name:"自摸",flowers:h.ziMoFlower});for(const E of t){const b=E.tiles[0];Yt(b)?E.type==="PENG"&&h.dragonMingKe>0?u.push({code:"DRAGON_MING_KE",name:"箭牌明刻",flowers:h.dragonMingKe}):(E.type==="MING_GANG"||E.type==="BU_GANG")&&h.dragonMingGang>0?u.push({code:"DRAGON_MING_GANG",name:"箭牌明杠",flowers:h.dragonMingGang}):E.type==="AN_GANG"&&h.dragonAnGang>0&&u.push({code:"DRAGON_AN_GANG",name:"箭牌暗杠",flowers:h.dragonAnGang}):Ho(b,a,o,h.onlySeatOrRoundWind)?E.type==="PENG"&&h.windMingKe>0?u.push({code:"WIND_MING_KE",name:"风牌明刻",flowers:h.windMingKe}):(E.type==="MING_GANG"||E.type==="BU_GANG")&&h.windMingGang>0?u.push({code:"WIND_MING_GANG",name:"风牌明杠",flowers:h.windMingGang}):E.type==="AN_GANG"&&h.windAnGang>0&&u.push({code:"WIND_AN_GANG",name:"风牌暗杠",flowers:h.windAnGang}):zt(b)&&((E.type==="MING_GANG"||E.type==="BU_GANG")&&h.normalMingGang>0?u.push({code:"NORMAL_MING_GANG",name:"普通牌明杠",flowers:h.normalMingGang}):E.type==="AN_GANG"&&h.normalAnGang>0&&u.push({code:"NORMAL_AN_GANG",name:"普通牌暗杠",flowers:h.normalAnGang}))}if(n.kind==="STANDARD"){let E=!1;const b=e.concealedTiles.filter(C=>C===s).length-1;for(const C of n.sets){if(C.type!=="TRIPLET")continue;const T=C.tiles[0],y=r!=="ZIMO"&&T===s&&!E&&b<3;y&&(E=!0),Yt(T)?y?h.dragonMingKe>0&&u.push({code:"DRAGON_MING_KE",name:"箭牌明刻",flowers:h.dragonMingKe}):h.dragonAnKe>0&&u.push({code:"DRAGON_AN_KE",name:"箭牌暗刻",flowers:h.dragonAnKe}):Ho(T,a,o,h.onlySeatOrRoundWind)&&(y?h.windMingKe>0&&u.push({code:"WIND_MING_KE",name:"风牌明刻",flowers:h.windMingKe}):h.windAnKe>0&&u.push({code:"WIND_AN_KE",name:"风牌暗刻",flowers:h.windAnKe}))}}const m=[...e.concealedTiles];for(const E of t)for(const b of E.tiles)m.push(b);const p=new Set;let x=!1;for(const E of m)dr(E)?x=!0:zt(E)&&p.add(kn(E));if(p.size===1&&!x||p.size===0&&x?(d.push("QING_YI_SE"),h.qingYiSeFlower>0&&u.push({code:"QING_YI_SE",name:"清一色",flowers:h.qingYiSeFlower})):p.size===1&&x&&(d.push("HUN_YI_SE"),h.hunYiSeFlower>0&&u.push({code:"HUN_YI_SE",name:"混一色",flowers:h.hunYiSeFlower})),n.kind==="SEVEN_PAIRS"&&(d.push("QI_DUI"),h.qiDuiFlower>0&&u.push({code:"QI_DUI",name:"七对",flowers:h.qiDuiFlower})),n.kind==="STANDARD"){const E=t.every(C=>C.type!=="CHI"),b=n.sets.every(C=>C.type==="TRIPLET");E&&b&&(d.push("DUI_DUI_HU"),h.duiDuiHuFlower>0&&u.push({code:"DUI_DUI_HU",name:"对对胡",flowers:h.duiDuiHuFlower}))}if(t.length===4&&(d.push("DA_DIAO_CHE"),h.daDiaoCheFlower>0&&u.push({code:"DA_DIAO_CHE",name:"大吊车",flowers:h.daDiaoCheFlower})),r==="ZIMO"&&(l||e.isAfterFlowerDraw)&&(d.push("GANG_SHANG_KAI_HUA"),h.gangShangKaiHuaFlower>0&&u.push({code:"GANG_SHANG_KAI_HUA",name:e.isAfterFlowerDraw&&!l?"杠上开花(补花)":"杠上开花",flowers:h.gangShangKaiHuaFlower})),c&&(d.push("HAI_DI_LAO_YUE"),h.haiDiLaoYueFlower>0&&u.push({code:"HAI_DI_LAO_YUE",name:"海底捞月",flowers:h.haiDiLaoYueFlower})),e.isTianHu?(d.push("TIAN_HU"),h.tianHuFlower>0&&u.push({code:"TIAN_HU",name:"天胡",flowers:h.tianHuFlower})):e.isDiHu&&(d.push("DI_HU"),h.diHuFlower>0&&u.push({code:"DI_HU",name:"地胡",flowers:h.diHuFlower})),h.duTingFlower>0&&n.kind==="STANDARD"&&t.length<4){const E=[...e.concealedTiles],b=E.indexOf(s);if(b!==-1){E.splice(b,1);const C=cc(E,t.length);if(C.length===1&&C[0]===s){let T=null;if(n.pair===s)T="单吊";else for(const y of n.sets){if(y.type!=="SEQUENCE")continue;if(y.tiles[1]===s){T="嵌张";break}const R=ln(y.tiles[0]),B=ln(y.tiles[2]);if(R===1&&y.tiles[2]===s||B===9&&y.tiles[0]===s){T="边张";break}}T&&u.push({code:"DU_TING",name:`独听(${T})`,flowers:h.duTingFlower})}}}d.length===0&&d.push("PING_HU");const M=u.reduce((E,b)=>E+b.flowers,0),v=u.reduce((E,b)=>b.code==="BASE"||b.code==="ZI_MO"?E:E+b.flowers,0),P=h.maxFlowers>0?Math.min(M,h.maxFlowers):M;return{items:u,thresholdFlowers:v,rawTotal:M,cappedTotal:P,isMenQing:_,patterns:d}}function Bn(n){const e=Mh(n.concealedTiles,n.melds.length,n.allowSevenPairs??!1);if(e.length===0)return null;let t=null;for(const i of e){const s=xh(i,n);(!t||s.rawTotal>t.rawTotal)&&(t=s)}return t}function oi(n,e,t){return n.isMenQing?!0:e==="ZIMO"?n.thresholdFlowers>=t.minZiMoFlowers:n.thresholdFlowers>=t.minDianPaoFlowers}const Eh=5e4,vr=new Map;function Th(n,e){let t=0;for(let i=0;i<9;i++)t=t*5+n[e+i];return t}function Qn(n,e,t,i,s){for(;e<9&&n[e]===0;)e++;if(e>=9){t<=4&&i>s[t]&&(s[t]=i);return}n[e]>=3&&(n[e]-=3,Qn(n,e,t+1,i,s),n[e]+=3),e<=6&&n[e]>=1&&n[e+1]>=1&&n[e+2]>=1&&(n[e]-=1,n[e+1]-=1,n[e+2]-=1,Qn(n,e,t+1,i,s),n[e]+=1,n[e+1]+=1,n[e+2]+=1),n[e]>=2&&(n[e]-=2,Qn(n,e,t,i+1,s),n[e]+=2),e<=7&&n[e]>=1&&n[e+1]>=1&&(n[e]-=1,n[e+1]-=1,Qn(n,e,t,i+1,s),n[e]+=1,n[e+1]+=1),e<=6&&n[e]>=1&&n[e+2]>=1&&(n[e]-=1,n[e+2]-=1,Qn(n,e,t,i+1,s),n[e]+=1,n[e+2]+=1),Qn(n,e+1,t,i,s)}function Sr(n,e){const t=Th(n,e),i=vr.get(t);if(i)return i;const s=new Int8Array(5);s.fill(-1);const r=[n[e],n[e+1],n[e+2],n[e+3],n[e+4],n[e+5],n[e+6],n[e+7],n[e+8]];return Qn(r,0,0,0,s),vr.size<Eh&&vr.set(t,s),s}function zo(n,e){const t=Sr(n,0),i=Sr(n,9),s=Sr(n,18);let r=0,a=0;for(let l=27;l<He;l++){const c=n[l];c>=3?r+=1:c===2&&(a+=1)}let o=0;for(let l=0;l<=4;l++){const c=t[l];if(!(c<0))for(let h=0;h<=4-l;h++){const u=i[h];if(!(u<0))for(let d=0;d<=4-l-h;d++){const f=s[d];if(f<0)continue;const g=r+l+h+d,_=g>e?e:g,m=a+c+u+f,p=e-_,x=m>p?p:m,M=2*_+x;M>o&&(o=M)}}}return o}function wh(n,e){const t=4-e;let i=zo(n,t);for(let s=0;s<He;s++)if(n[s]>=2){n[s]-=2;const r=1+zo(n,t);n[s]+=2,r>i&&(i=r)}return 8-2*e-i}function Ah(n,e){if(e>0)return 1/0;let t=0;for(let i=0;i<He;i++)t+=Math.floor(n[i]/2);return 6-t}function Rt(n,e,t=!1){const i=wh(n,e),s=t?Ah(n,e):1/0;return{shanten:Math.min(i,s),standardShanten:i,sevenPairsShanten:s}}function sr(n,e,t,i=!1){const s=Rt(n,e,i).shanten;let r=0;const a=[];for(let o=0;o<He;o++){const l=4-t[o];if(l<=0)continue;n[o]+=1;const c=Rt(n,e,i).shanten;n[o]-=1,c<s&&(r+=l,a.push(o))}return{shanten:s,ukeire:r,effectiveTiles:a}}function us(n){const e=new Array(He).fill(0);for(const t of n.myHand)t>=0&&t<He&&(e[t]+=1);for(const t of n.players){for(const i of t.discards)i>=0&&i<He&&(e[i]+=1);for(const i of t.melds)for(const s of i.tiles)s>=0&&s<He&&(e[s]+=1)}return e}function Ni(n,e){if(!Di(n))return!1;if(!e.config.scoring.onlySeatOrRoundWind)return!0;const i=e.players[e.observerId],s=n-Ge.EAST;return s===i.seatWind||s===e.roundWind}function ns(n){const e=n.players[n.observerId],t=n.config.scoring;let i=0;for(const o of e.flowers)t.enableSeatFlower&&eo(o,e.seatWind)?i+=t.seatFlowerValue:i+=t.flowerTileValue;if(t.fourFlowerSetBonus>0&&e.flowers.length>=4){const o=new Set(e.flowers);o.has(Ge.SPRING)&&o.has(Ge.SUMMER)&&o.has(Ge.AUTUMN)&&o.has(Ge.WINTER)&&(i+=t.fourFlowerSetBonus),o.has(Ge.PLUM)&&o.has(Ge.ORCHID)&&o.has(Ge.BAMBOO)&&o.has(Ge.CHRYSANTHEMUM)&&(i+=t.fourFlowerSetBonus),e.flowers.filter(l=>l===Ge.BAI).length===4&&(i+=t.fourFlowerSetBonus)}const s=e.melds.every(o=>o.type==="AN_GANG");for(const o of e.melds){const l=o.tiles[0];l<0||(Yt(l)?o.type==="PENG"?i+=t.dragonMingKe:o.type==="AN_GANG"?i+=t.dragonAnGang:i+=t.dragonMingGang:Ni(l,n)?o.type==="PENG"?i+=t.windMingKe:o.type==="AN_GANG"?i+=t.windAnGang:i+=t.windMingGang:zt(l)&&(o.type==="AN_GANG"?i+=t.normalAnGang:(o.type==="MING_GANG"||o.type==="BU_GANG")&&(i+=t.normalMingGang)))}const r=Zt(n.myHand);for(let o=Ge.EAST;o<=Ge.FA;o++)r[o]>=3&&(Yt(o)?i+=t.dragonAnKe:Ni(o,n)&&(i+=t.windAnKe));const a=i;return s&&(i+=t.menQingFlower),{total:i,isMenQing:s,withoutMenQing:a}}function hc(n,e){const t=e.players[e.observerId];let i=0,s=0,r=0,a=0;for(let u=0;u<9;u++)i+=n[u];for(let u=9;u<18;u++)s+=n[u];for(let u=18;u<27;u++)r+=n[u];for(let u=27;u<He;u++)a+=n[u];for(const u of t.melds){const d=u.tiles[0];if(d<0)continue;const f=kn(d);f==="wan"?i+=3:f==="tiao"?s+=3:f==="tong"?r+=3:(f==="wind"||f==="dragon")&&(a+=3)}let o="wan",l=i;s>l&&(o="tiao",l=s),r>l&&(o="tong",l=r);const c=i+s+r+a,h=c-l-a;return{dominantSuit:o,dominantSuitCount:l,honorCount:a,offSuitCount:h,totalTiles:c}}function uc(n,e,t){const i=n.observerId,s=n.config.chengBaoThreshold;if(s<=0)return 0;const r=(i+1)%4,a=Math.max(0,4-t[e]);let o=0;for(let l=0;l<4;l++){if(l===i)continue;const c=n.feedMatrix[i][l];if(c<s-2)continue;const u=n.players[l].discards.includes(e),d=a>=2;let f=0;if(n.config.allowChi&&l===r&&zt(e)){const g=ln(e),_=m=>4-t[m]>=1;g>=3&&_(e-2)&&_(e-1)&&f++,g>=2&&g<=8&&_(e-1)&&_(e+1)&&f++,g<=7&&_(e+1)&&_(e+2)&&f++}c>=s-1?(d&&(o+=u?350:2800),f>0&&(o+=Math.min(3200,f*1250))):c===s-2&&(d&&!u&&(o+=55),f>0&&(o+=f*25))}return o}function bh(n,e,t){let i=0;for(const l of n.players)for(const c of l.discards)c===e&&i++;const s=n.remainingWallCount<35?1.8:1,r=Math.max(...n.players.filter(l=>l.id!==n.observerId).map(l=>l.melds.length)),a=s*(r>=2?1.5:1);let o=0;if(i>=3)o+=38*a;else if(i===2)o+=24*a;else if(i===1)o+=10*a;else if(zt(e)){const l=ln(e);l>=4&&l<=6?o-=12*a:(l===3||l===7)&&(o-=6*a)}else t[e]>=2&&(o+=8*a);return o}function to(n,e,t){const i=n.players[n.observerId],s=i.melds.length,r=Zt(n.myHand);r[e]-=1;const a=Rt(r,s),o=sr(r,s,t),{shanten:l,ukeire:c}=o;let h=-l*1e3;l===0?h+=c*36:h+=c*18;const u=hc(r,n),d=u.dominantSuitCount>=8&&u.honorCount<=1?26:u.dominantSuitCount>=7||u.dominantSuitCount+u.honorCount>=10&&u.offSuitCount<=3?18:0;d>0&&(h+=u.dominantSuitCount*d,h-=u.offSuitCount*(d*2.2),u.dominantSuitCount>=8&&u.honorCount<=1&&(h-=u.honorCount*14));let f=0,g=0;for(let E=0;E<He;E++){const b=r[E];b>=3?g++:b===2&&f++}const _=i.melds.some(E=>E.type==="CHI"),m=i.melds.filter(E=>E.type!=="CHI").length;!_&&g+m+f>=4&&(h+=g*24+f*12),n.config.allowSevenPairs&&s===0&&a.sevenPairsShanten<=a.standardShanten&&(h+=f*16);const p=ns(n),x=p.total<n.config.scoring.minDianPaoFlowers,M=p.isMenQing&&p.withoutMenQing<n.config.scoring.minDianPaoFlowers;if(x||M)for(let E=Ge.EAST;E<=Ge.FA;E++){if(!(Yt(E)||Ni(E,n)))continue;const C=r[E];C>=3?h+=x?120:45:C===2&&(h+=x?55:22)}if(dr(e))h+=4;else{const E=ln(e);(E===1||E===9)&&(h+=2)}const v=bh(n,e,t),P=uc(n,e,t);return h+=v-P,{tile:e,score:h,shanten:l,ukeire:c,chengBaoPenalty:P,safetyBonus:v}}function no(n,e,t){const s=n.players[n.observerId].melds.length,r=Zt(n.myHand),a=Rt(r,s).shanten,o=[...r];if(e.type==="PENG")o[e.tile]-=2;else if(e.type==="MING_GANG")o[e.tile]-=3;else{let x=!1;for(const M of e.meldTiles){if(M===e.tile&&!x){x=!0;continue}o[M]-=1}}const l=s+1;let c;if(e.type==="MING_GANG")c=Rt(o,l).shanten;else{c=99;for(let x=0;x<He;x++){if(o[x]<=0)continue;o[x]-=1;const M=Rt(o,l).shanten;o[x]+=1,M<c&&(c=M)}}const h=a-c,u=ns(n),d=e.type!=="CHI"&&(Yt(e.tile)||Ni(e.tile,n)),f=d||e.type==="MING_GANG",g=hc(o,n),_=g.dominantSuitCount>=7&&(dr(e.tile)||kn(e.tile)===g.dominantSuit);if(u.isMenQing&&!f&&!_&&u.withoutMenQing<n.config.scoring.minZiMoFlowers)return-500;if(d)return c<=a?350+h*250:-100;if(e.type==="MING_GANG")return c<=a&&n.remainingWallCount>6?160+h*200:-150;if(h<=0)return _&&h===0&&e.type==="PENG"?60:-200;let p=h*300;if(u.isMenQing&&c>0&&!_&&n.remainingWallCount>45&&(p-=e.type==="CHI"?320:120),c===0&&(p+=220),_&&(p+=180),e.type==="CHI"){p-=20;const x=e.meldTiles.reduce((M,v)=>M+Math.abs(ln(v)-5),0)/3;p+=x*5,p+=Math.max(0,t[e.tile]-1)*3}return p}function io(n,e){if(n.remainingWallCount<=4)return!1;const t=n.players[n.observerId],i=Zt(n.myHand),s=Rt(i,t.melds.length).shanten;if(e.type==="AN_GANG"){const l=[...i];l[e.tile]-=4;const c=Rt(l,t.melds.length+1).shanten;return Yt(e.tile)||Ni(e.tile,n)?c<=s+1:c<=s}const r=[...i];return r[e.tile]-=1,Rt(r,t.melds.length).shanten>s?!1:Yt(e.tile)||Ni(e.tile,n)?!0:n.remainingWallCount>12}const Pi=106,cn={DISCARD:0,AN_GANG:33,BU_GANG:66,CHI_LOW:99,CHI_MID:100,CHI_HIGH:101,PENG:102,MING_GANG:103,HU:104,PASS:105},dc=495;function Dt(n){return n<=0?0:n>=1?1:n}function ni(n){switch(n.type){case"DISCARD":return cn.DISCARD+n.tile;case"AN_GANG":return cn.AN_GANG+n.tile;case"BU_GANG":return cn.BU_GANG+n.tile;case"CHI":{const[e,t,i]=n.meldTiles;if(n.tile===i)return cn.CHI_LOW;if(n.tile===t)return cn.CHI_MID;if(n.tile===e)return cn.CHI_HIGH;throw new Error(`Invalid CHI meldTiles ${JSON.stringify(n.meldTiles)} for tile ${n.tile}`)}case"PENG":return cn.PENG;case"MING_GANG":return cn.MING_GANG;case"HU":return cn.HU;case"PASS":return cn.PASS}}function fc(n){const e=new Float32Array(Pi);for(const t of n){const i=ni(t);e[i]=1}return e}function pc(n){const e=new Float32Array(dc),t=n.observerId,i=Zt(n.myHand),s=us(n);let r=0;for(let d=0;d<He;d++){const f=i[d];e[r+d]=f>=1?1:0,e[r+He+d]=f>=2?1:0,e[r+He*2+d]=f>=3?1:0,e[r+He*3+d]=f>=4?1:0}r+=He*4;const a=(d,f)=>{const g=n.players[d];for(const _ of g.melds)for(const m of _.tiles)m>=0&&m<He&&(e[f+m]=Dt((e[f+m]??0)+.25))};a(t,r),r+=He;for(let d=1;d<=3;d++){const f=(t+d)%4;a(f,r),r+=He}for(let d=0;d<4;d++){const f=(t+d)%4;for(const g of n.players[f].discards)g>=0&&g<He&&(e[r+g]=Dt((e[r+g]??0)+.25));r+=He}for(let d=0;d<He;d++)e[r+d]=Dt(s[d]/4);r+=He;const o=n.phase==="WAITING_RESPONSE"?n.pendingTile:n.myLastDrawnTile;o!==null&&o>=0&&o<He&&(e[r+o]=1),r+=He;for(let d=0;d<4;d++){const f=(t+d)%4;e[r+d]=Dt(n.players[f].flowers.length/8)}r+=4;for(let d=0;d<4;d++){const f=(t+d)%4;e[r+d]=Dt(n.players[f].melds.length/4)}r+=4;for(let d=0;d<4;d++){const f=(t+d)%4;e[r+d]=Dt(n.players[f].handCount/14)}r+=4;const l=Math.max(1,n.config.chengBaoThreshold);for(let d=1;d<=3;d++){const f=(t+d)%4,g=n.feedMatrix[t][f],_=n.feedMatrix[f][t];e[r+(d-1)]=Dt(g/l),e[r+3+(d-1)]=Dt(_/l),e[r+6+(d-1)]=g>=l-1?1:0}r+=9;const c=n.players[t],h=ns(n),u=Rt([...i],c.melds.length).shanten;return e[r++]=Dt(n.remainingWallCount/92),e[r++]=Dt(n.turn/120),e[r++]=n.phase==="WAITING_RESPONSE"?1:0,e[r++]=n.pendingTrigger==="BU_GANG"?1:0,e[r++]=n.dealerId===t?1:0,e[r++]=Dt(c.seatWind/3),e[r++]=Dt(n.roundWind/3),e[r++]=n.config.allowChi?1:0,e[r++]=Dt(h.total/10),e[r++]=h.isMenQing||h.total>=n.config.scoring.minDianPaoFlowers?1:0,e[r++]=h.isMenQing?1:0,e[r++]=Dt((u+1)/9),e}function Ch(n,e){if(e.length===0)throw new Error("selectBestLegalAction received empty legalActions");if(e.length===1)return e[0];let t=e[0],i=-1/0;for(const s of e){const r=ni(s),a=n[r]??-1/0;Number.isFinite(a)&&a>i&&(i=a,t=s)}return t}class la{name;constructor(e="RuleBasedAgent"){this.name=e}chooseAction(e,t){if(t.length===0)throw new Error(`${this.name}: received empty legalActions`);if(t.length===1)return t[0];const i=t.find(l=>l.type==="HU");if(i)return i;const s=us(e),r=t.find(l=>l.type==="PASS");if(r){let l=r,c=0;for(const h of t)if(h.type==="CHI"||h.type==="PENG"||h.type==="MING_GANG"){const u=no(e,h,s);u>c&&(c=u,l=h)}return l}for(const l of t)if((l.type==="AN_GANG"||l.type==="BU_GANG")&&io(e,l))return l;let a=null,o=-1/0;for(const l of t){if(l.type!=="DISCARD")continue;const c=to(e,l.tile,s);c.score>o&&(o=c.score,a=l)}return a??t[0]}}class mc{name;fallback;loadSession;autoHu;session;loadAttempted=!1;loadPromise=null;constructor(e={}){this.name=e.name??"OnnxAgent",this.fallback=e.fallbackAgent??new la(`${this.name}-Fallback`),this.loadSession=e.loadSession,this.session=e.session??null,this.loadAttempted=e.session!==void 0,this.autoHu=e.autoHu??!0}isModelReady(){return this.session!==null}async warmup(){return await this.ensureSession()!==null}async ensureSession(){return this.session?this.session:this.loadAttempted||!this.loadSession?null:(this.loadPromise||(this.loadPromise=this.loadSession().then(e=>(this.session=e,this.loadAttempted=!0,e)).catch(()=>(this.session=null,this.loadAttempted=!0,null))),this.loadPromise)}async chooseAction(e,t){if(t.length===0)throw new Error(`${this.name}: received empty legalActions`);if(t.length===1)return t[0];if(this.autoHu){const s=t.find(r=>r.type==="HU");if(s)return s}const i=await this.ensureSession();if(!i)return this.fallback.chooseAction(e,t);try{const s=pc(e),r=fc(t),a=await i.runPolicy(s,r);return a.length<Pi?this.fallback.chooseAction(e,t):Ch(a,t)}catch{return this.fallback.chooseAction(e,t)}}}const gc={casual:"入门",normal:"普通",hard:"困难",master:"大师"};function Rh(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}class ko{name;difficulty;rng;constructor(e,t,i=20260401){this.difficulty=e,this.name=t??(e==="casual"?"CasualAI":"NormalAI"),this.rng=Rh(i)}chooseAction(e,t){if(t.length===0)throw new Error(`${this.name}: received empty legalActions`);if(t.length===1)return t[0];const i=t.find(c=>c.type==="HU");if(i)return i;const s=us(e),r=this.difficulty==="casual",a=t.find(c=>c.type==="PASS");if(a){if(r){const u=t.filter(d=>d.type==="CHI"||d.type==="PENG"||d.type==="MING_GANG");return u.length>0&&this.rng()<.45?u[Math.floor(this.rng()*u.length)]:a}let c=a,h=0;for(const u of t)if(u.type==="CHI"||u.type==="PENG"||u.type==="MING_GANG"){const f=no(e,u,s)+(this.rng()-.5)*260;f>h&&(h=f,c=u)}return c}for(const c of t)if(c.type==="AN_GANG"||c.type==="BU_GANG"){if(r){if(this.rng()<.7)return c}else if(io(e,c))return c}const o=t.filter(c=>c.type==="DISCARD");if(o.length===0)return t[0];if(r){const c=e.players[e.observerId],h=Zt(e.myHand),u=o.map(d=>{h[d.tile]-=1;const f=Rt(h,c.melds.length,e.config.allowSevenPairs).shanten;h[d.tile]+=1;const g=(this.rng()-.5)*1450;return{action:d,score:-f*1e3+g}});return u.sort((d,f)=>f.score-d.score),u.length>=2&&this.rng()<.22?u[1].action:u[0].action}const l=o.map(c=>{const h=to(e,c.tile,s),u=h.score-h.safetyBonus*.75+h.chengBaoPenalty*.65+(this.rng()-.5)*280;return{action:c,score:u}});return l.sort((c,h)=>h.score-c.score),l[0].action}}function Ph(n,e){const t=[],i=n.remainingWallCount<20?28:n.remainingWallCount<35?16:n.remainingWallCount<50?6:0;for(let s=0;s<4;s++){if(s===n.observerId)continue;const r=n.players[s],a=new Set(r.discards);let o=i;r.melds.length===1?o+=10:r.melds.length===2?o+=34:r.melds.length>=3&&(o+=68),o+=Math.min(24,r.flowers.length*6);let l=null;if(r.melds.length>=2){const c=new Set;for(const h of r.melds){const u=h.tiles[0];if(u<0)continue;const d=kn(u);(d==="wan"||d==="tiao"||d==="tong")&&c.add(d)}if(c.size===1){const h=[...c][0];let u=0,d=0;for(const f of r.discards){const g=kn(f);g===h?u++:(g==="wan"||g==="tiao"||g==="tong")&&d++}d>=3&&u<=1&&(l=h,o+=22)}}n.config.chengBaoThreshold>0&&n.feedMatrix[n.observerId][s]>=n.config.chengBaoThreshold-1&&(o+=25);for(let c=0;c<He;c++)e[c]>=4&&a.add(c);t.push({id:s,threat:o,flushSuit:l,genbutsu:a})}return t}function Vo(n,e,t){let i=0;for(const s of e){if(s.threat<22)continue;const r=s.threat/45;if(s.genbutsu.has(n)){i-=18*r;continue}let a=24;if(dr(n)){const o=t[n];o>=3?a=2:o===2?a=10:a=28}else if(zt(n)){const o=ln(n);o>=4&&o<=6?a=36:o===3||o===7?a=28:o===2||o===8?a=20:a=14,o===1&&s.genbutsu.has(n+3)?a*=.55:o===2&&s.genbutsu.has(n+3)?a*=.65:o===3&&s.genbutsu.has(n+3)||o===7&&s.genbutsu.has(n-3)?a*=.7:o===8&&s.genbutsu.has(n-3)?a*=.65:o===9&&s.genbutsu.has(n-3)?a*=.55:o>=4&&o<=6&&s.genbutsu.has(n-3)&&s.genbutsu.has(n+3)&&(a*=.65),o===1&&t[n+1]>=4||o===9&&t[n-1]>=4?a*=.4:(o===2&&t[n+1]>=4||o===8&&t[n-1]>=4)&&(a*=.5),s.flushSuit!==null&&(kn(n)===s.flushSuit?a*=2.4:a*=.25)}i+=a*r}return i}function Wo(n,e,t){const i=e.players[e.observerId],s=[];for(let h=0;h<He;h++){const u=n[h];for(let d=0;d<u;d++)s.push(h)}let r=0,a=0,o=0,l=0;const c=[...n];for(let h=0;h<He;h++){const u=Math.max(0,4-t[h]);if(u===0)continue;c[h]+=1;const d=Rt(c,i.melds.length,e.config.allowSevenPairs).shanten===-1;if(c[h]-=1,!d)continue;const f=[...s,h],g=Bn({concealedTiles:f,melds:i.melds,flowers:i.flowers,winningTile:h,winType:"DIAN_PAO",seatWind:i.seatWind,roundWind:e.roundWind,isAfterKong:!1,isLastTile:!1,allowSevenPairs:e.config.allowSevenPairs,scoring:e.config.scoring}),_=g!==null&&oi(g,"DIAN_PAO",e.config.scoring),m=Bn({concealedTiles:f,melds:i.melds,flowers:i.flowers,winningTile:h,winType:"ZIMO",seatWind:i.seatWind,roundWind:e.roundWind,isAfterKong:!1,isLastTile:!1,allowSevenPairs:e.config.allowSevenPairs,scoring:e.config.scoring}),p=m!==null&&oi(m,"ZIMO",e.config.scoring);if(a+=u,_){o+=u;const x=g.cappedTotal;x>l&&(l=x);const M=m?.cappedTotal??x+1;r+=u*(x*1.15+M*.75)}else if(p){const x=m.cappedTotal;x>l&&(l=x),r+=u*(x*.55)}else r+=u*.4}return{ev:r,liveWaits:a,canDianPaoWaits:o,bestFlowers:l}}function Ih(n,e,t,i){const s=sr(n,e,t,i);if(s.shanten!==1||s.effectiveTiles.length===0)return 0;let r=0;const a=[...n],o=s.effectiveTiles.slice(0,10);for(const l of o){const c=Math.max(0,4-t[l]);if(c===0)continue;a[l]+=1;let h=0;for(let u=0;u<He;u++){if(a[u]<=0||u===l)continue;if(a[u]-=1,Rt(a,e,i).shanten===0){const f=sr(a,e,t,i).ukeire;f>h&&(h=f)}a[u]+=1}a[l]-=1,r+=c*Math.min(10,h)}return r}class _c{name;loadSession;onnxPriorWeight;session;loadAttempted=!1;loadPromise=null;constructor(e={}){this.name=e.name??"MasterAI",this.loadSession=e.loadSession,this.session=e.session??null,this.loadAttempted=e.session!==void 0,this.onnxPriorWeight=e.onnxPriorWeight??140}isModelReady(){return this.session!==null}async warmup(){return await this.ensureSession()!==null}async ensureSession(){return this.session?this.session:this.loadAttempted||!this.loadSession?null:(this.loadPromise||(this.loadPromise=this.loadSession().then(e=>(this.session=e,this.loadAttempted=!0,e)).catch(()=>(this.session=null,this.loadAttempted=!0,null))),this.loadPromise)}async getOnnxProbs(e,t){const i=await this.ensureSession();if(!i)return null;try{const s=pc(e),r=fc(t),a=await i.runPolicy(s,r);if(a.length<Pi)return null;let o=-1/0;for(const h of t){const u=ni(h);u>=0&&a[u]>o&&(o=a[u])}const l=new Float32Array(Pi);let c=0;for(const h of t){const u=ni(h);if(u>=0){const d=Math.exp(Math.max(-20,a[u]-o));l[u]=d,c+=d}}if(c>0)for(let h=0;h<Pi;h++)l[h]/=c;return l}catch{return null}}async chooseAction(e,t){if(t.length===0)throw new Error(`${this.name}: received empty legalActions`);if(t.length===1)return t[0];const i=t.find(c=>c.type==="HU");if(i)return i;const s=us(e),r=Ph(e,s),a=r.reduce((c,h)=>Math.max(c,h.threat),0),o=await this.getOnnxProbs(e,t),l=t.find(c=>c.type==="PASS");if(l)return this.chooseResponseAction(e,t,l,s,r,o);for(const c of t)if((c.type==="AN_GANG"||c.type==="BU_GANG")&&this.shouldMasterSelfKong(e,c,a))return c;return this.chooseMasterDiscard(e,t,s,r,a,o)}shouldMasterSelfKong(e,t,i){return!(!io(e,t)||t.type==="BU_GANG"&&i>=52&&e.remainingWallCount<42)}chooseResponseAction(e,t,i,s,r,a){const o=e.players[e.observerId],l=Zt(e.myHand),c=Rt(l,o.melds.length,e.config.allowSevenPairs).shanten,h=ni(i),u=a&&h>=0?a[h]*this.onnxPriorWeight:0;let d=i,f=u;const g=ns(e);for(const _ of t){if(_.type!=="CHI"&&_.type!=="PENG"&&_.type!=="MING_GANG")continue;let m=no(e,_,s);if(_.type==="CHI"||_.type==="PENG"){const x=[...l];if(_.type==="PENG")x[_.tile]-=2;else{let b=!1;for(const C of _.meldTiles){if(C===_.tile&&!b){b=!0;continue}x[C]-=1}}let M=99,v=0,P=-1,E=1/0;for(let b=0;b<He;b++){if(x[b]<=0)continue;x[b]-=1;const C=Rt(x,o.melds.length+1,e.config.allowSevenPairs).shanten;if(C<M&&(M=C,v=0),C===0){const T=Wo(x,e,s);T.ev>P&&(P=T.ev);const y=Vo(b,r,s)+uc(e,b,s);y<E&&(E=y)}else if(C===M){const T=sr(x,o.melds.length+1,s,e.config.allowSevenPairs).ukeire;T>v&&(v=T)}x[b]+=1}g.withoutMenQing>=e.config.scoring.minDianPaoFlowers&&M<c&&(M===0&&P>=4?m+=240:M===1&&v>=12?m+=260:M<=2&&_.type==="PENG"&&v>=14&&(m+=120)),P>=0&&(P<1.5?m-=260:m+=Math.min(340,P*12),E>500&&(m-=400))}c===0&&_.type!=="MING_GANG"&&(m-=260);const p=ni(_);a&&p>=0&&(m+=a[p]*this.onnxPriorWeight),m>f&&(f=m,d=_)}return d}chooseMasterDiscard(e,t,i,s,r,a){const o=e.players[e.observerId],l=Zt(e.myHand),c=ns(e);let h=99;const u=[];for(const m of t){if(m.type!=="DISCARD")continue;const p=to(e,m.tile,i),x=[...l];x[m.tile]-=1,p.shanten<h&&(h=p.shanten),u.push({action:m,baseEval:p,countsAfter:x})}if(u.length===0)return t[0];const d=h>=2&&r>=64&&e.remainingWallCount<20||h>=3&&r>=48&&e.remainingWallCount<26,f=d?16:h===0?.35:h===1?.55:.85;let g=u[0].action,_=-1/0;for(const m of u){const{action:p,baseEval:x,countsAfter:M}=m;let v=x.score-x.safetyBonus;if(x.shanten===0){const E=Wo(M,e,i);v-=x.ukeire*36;const b=Math.min(650,E.ev*14+E.canDianPaoWaits*32+E.liveWaits*12);v+=b,E.liveWaits===0&&(v-=420)}else if(x.shanten===1&&!d){const E=Ih(M,o.melds.length,i,e.config.allowSevenPairs);v+=Math.min(220,E*1.4)}!c.isMenQing&&c.withoutMenQing<e.config.scoring.minDianPaoFlowers&&(Yt(p.tile)||Di(p.tile))&&l[p.tile]>=2&&(v-=75);const P=Vo(p.tile,s,i);if(v-=P*f,a&&!d){const E=ni(p);E>=0&&(v+=a[E]*this.onnxPriorWeight)}v>_&&(_=v,g=p)}return g}}function yr(n,e={}){const t=e.name??`${gc[n]}-AI`;switch(n){case"casual":return new ko("casual",t,e.seed??1001);case"normal":return new ko("normal",t,e.seed??2002);case"hard":return e.useOnnx&&(e.loadSession||e.session!==void 0)?new mc({name:t,loadSession:e.loadSession,session:e.session,fallbackAgent:new la(`${t}-Rule`)}):new la(t);case"master":return new _c({name:t,loadSession:e.useOnnx?e.loadSession:void 0,session:e.useOnnx?e.session:void 0})}}const vc={baseFlower:1,flowerTileValue:1,enableSeatFlower:!1,seatFlowerValue:2,dragonMingKe:1,dragonAnKe:2,dragonMingGang:3,dragonAnGang:4,windMingKe:1,windAnKe:2,windMingGang:3,windAnGang:4,onlySeatOrRoundWind:!1,normalMingGang:1,normalAnGang:2,menQingFlower:1,ziMoFlower:1,duiDuiHuFlower:5,hunYiSeFlower:5,qingYiSeFlower:10,qiDuiFlower:5,daDiaoCheFlower:5,gangShangKaiHuaFlower:5,haiDiLaoYueFlower:5,flowerDrawWinFlower:1,duTingFlower:1,fourFlowerSetBonus:2,tianHuFlower:10,diHuFlower:10,maxFlowers:30,minDianPaoFlowers:3,minZiMoFlowers:2,dianPaoMultiplier:1},Zs={enabled:!0,playerScores:[0,0,0,0],noWinStreaks:[0,0,0,0],streakThreshold:4,baseBoostProb:.05,expGrowthRate:1.28,lossThreshold:20,maxBoostProb:.14,lookaheadDepth:4},Lh={seed:42,dealerId:0,roundWind:0,allowChi:!0,allowMultiHu:!0,allowSevenPairs:!1,enableMissedHu:!1,chengBaoThreshold:0,deadWallReserve:0,scoring:vc,eloAssist:Zs};function Dh(n){let e=n>>>0;const t=()=>{e=e+1831565813>>>0;let s=Math.imul(e^e>>>15,1|e);return s=s+Math.imul(s^s>>>7,61|s)^s,((s^s>>>14)>>>0)/4294967296};return{next:t,nextInt:s=>{if(s<=0)throw new Error(`nextInt requires max > 0, got ${s}`);return Math.floor(t()*s)}}}function Nh(){const n=[];for(let e=0;e<He;e++)for(let t=0;t<4;t++)n.push(e);for(let e=0;e<4;e++)n.push(Ge.BAI);for(let e=34;e<oc;e++)n.push(e);return n}function Uh(n){const e=Nh(),t=Dh(n);for(let i=e.length-1;i>0;i--){const s=t.nextInt(i+1),r=e[i];e[i]=e[s],e[s]=r}return e}const Ms=[0,1,2,3];function Xo(n){return(n+1)%4}function Ks(n,e){const t=n.indexOf(e);if(t===-1)throw new Error(`Tile ${e} not found in hand`);n.splice(t,1)}function Mr(n,e,t){for(let i=0;i<t;i++)Ks(n,e)}function Fh(n,e){if(n.type!==e.type||n.playerId!==e.playerId)return!1;switch(n.type){case"PASS":return!0;case"DISCARD":case"PENG":case"MING_GANG":case"AN_GANG":case"BU_GANG":return n.tile===e.tile;case"HU":return n.tile===e.tile&&n.winType===e.winType;case"CHI":{const t=e;return n.tile===t.tile&&n.meldTiles[0]===t.meldTiles[0]&&n.meldTiles[1]===t.meldTiles[1]&&n.meldTiles[2]===t.meldTiles[2]}}}function gn(n){return JSON.parse(JSON.stringify(n))}class En{state;constructor(e){this.state=e}static createGame(e={}){const t={...Lh,...e,scoring:{...vc,...e.scoring??{}},eloAssist:{...Zs,...e.eloAssist??{},playerScores:e.eloAssist?.playerScores?[...e.eloAssist.playerScores]:[...Zs.playerScores],noWinStreaks:e.eloAssist?.noWinStreaks?[...e.eloAssist.noWinStreaks]:[...Zs.noWinStreaks]}},i=t.initialWall?[...t.initialWall]:Uh(t.seed),s=[En.createEmptyPlayer(0,t.dealerId),En.createEmptyPlayer(1,t.dealerId),En.createEmptyPlayer(2,t.dealerId),En.createEmptyPlayer(3,t.dealerId)],r={config:t,phase:"PLAYING",turn:0,currentPlayer:t.dealerId,wall:i,players:s,feedMatrix:[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],afterKongDraw:!1,afterFlowerDraw:!1,isFirstRoundIntact:!0,isLastTileTurn:!1,lastDrawnTile:null,lastAction:null,pendingResponse:null,result:null,actionHistory:[]},a=new En(r);return a.dealInitialHands(),a}static fromState(e){return new En(gn(e))}static createEmptyPlayer(e,t){const i=(e-t+4)%4;return{id:e,seatWind:i,hand:[],melds:[],flowers:[],discards:[],missedHuTiles:[]}}getState(){return gn(this.state)}isFinished(){return this.state.phase==="FINISHED"}getResult(){return this.state.result?gn(this.state.result):null}drawableCount(){return Math.max(0,this.state.wall.length-this.state.config.deadWallReserve)}dealInitialHands(){const{wall:e,players:t,config:i}=this.state;for(const a of Ms)for(let o=0;o<13;o++){const l=e.shift();if(l===void 0){this.finishAsDraw();return}t[a].hand.push(l)}const s=e.shift();if(s===void 0){this.finishAsDraw();return}t[i.dealerId].hand.push(s);let r=s;for(let a=0;a<4;a++){const o=(i.dealerId+a)%4,l=t[o];let c=l.hand.findIndex(h=>di(h));for(;c!==-1;){const h=l.hand.splice(c,1)[0];if(l.flowers.push(h),this.drawableCount()<=0){this.finishAsDraw();return}let u=e.pop();for(;di(u);){if(l.flowers.push(u),this.drawableCount()<=0){this.finishAsDraw();return}u=e.pop()}l.hand.push(u),o===i.dealerId&&(r=u),c=l.hand.findIndex(d=>di(d))}l.hand=ys(l.hand)}this.state.lastDrawnTile=r,this.state.isLastTileTurn=this.drawableCount()===0}maybeApplyEloAssist(e){const t=this.state.config.eloAssist;if(!t.enabled||t.maxBoostProb<=0||t.lookaheadDepth<=1)return;const i=t.noWinStreaks[e]??0,s=-(t.playerScores[e]??0);let r=0;if(i>=t.streakThreshold){const _=i-t.streakThreshold;r=t.baseBoostProb*Math.pow(t.expGrowthRate,_)}if(s>=t.lossThreshold){const _=Math.min(1,(s-t.lossThreshold)/Math.max(1,t.lossThreshold*2));r+=t.baseBoostProb*(.4+.6*_)}if(r<=0)return;r=Math.min(t.maxBoostProb,r);const a=Math.min(t.lookaheadDepth,this.drawableCount());if(a<=1)return;let o=(this.state.config.seed^Math.imul(this.state.turn+1,2654435761)^Math.imul(e+1,2246822519)^Math.imul(this.state.wall.length,3266489917))>>>0;if(o=Math.imul(o^o>>>15,2246822507)>>>0,o=(o^o>>>13)>>>0,o/4294967296>=r)return;const c=this.state.players[e],h=this.scoreHelpfulDraw(c,this.state.wall[0]);let u=0,d=h;for(let _=1;_<a;_++){const m=this.scoreHelpfulDraw(c,this.state.wall[_]);m>d&&(d=m,u=_)}const f=h<18,g=d>=h+35;if(u>0&&(f||g)){const _=this.state.wall[0];this.state.wall[0]=this.state.wall[u],this.state.wall[u]=_}}scoreHelpfulDraw(e,t){if(di(t))return 28;const i=e.hand;if(Ys([...i,t],e.melds.length,this.state.config.allowSevenPairs))return 100;let s=0,r=0;const a={wan:0,tiao:0,tong:0};for(const l of i)if(l===t&&r++,zt(l)){const c=kn(l);a[c]=(a[c]??0)+1}const o=Yt(t)||Di(t);if(r>=2?s+=o?65:45:r===1&&(s+=o?24:18),zt(t)){const l=ln(t),c=_=>i.includes(_),h=l>=3&&c(t-2),u=l>=2&&c(t-1),d=l<=8&&c(t+1),f=l<=7&&c(t+2);h&&u||u&&d||d&&f?s+=42:u||d?s+=l>=2&&l<=8?24:16:(h||f)&&(s+=12);const g=kn(t);(a[g]??0)>=6&&(s+=10)}return s}drawFromHead(e){if(this.drawableCount()<=0)return this.finishAsDraw(),!1;this.maybeApplyEloAssist(e);const t=this.state.players[e];let i=this.state.wall.shift(),s=!1;for(;di(i);){if(s=!0,t.flowers.push(i),this.drawableCount()<=0)return this.finishAsDraw(),!1;i=this.state.wall.pop()}return t.hand.push(i),t.hand=ys(t.hand),t.missedHuTiles=[],this.state.lastDrawnTile=i,this.state.afterKongDraw=!1,this.state.afterFlowerDraw=s,this.state.isLastTileTurn=this.drawableCount()===0,!0}drawReplacementFromTail(e){if(this.drawableCount()<=0)return this.finishAsDraw(),!1;const t=this.state.players[e];let i=this.state.wall.pop();for(;di(i);){if(t.flowers.push(i),this.drawableCount()<=0)return this.finishAsDraw(),!1;i=this.state.wall.pop()}return t.hand.push(i),t.hand=ys(t.hand),t.missedHuTiles=[],this.state.lastDrawnTile=i,this.state.afterKongDraw=!0,this.state.afterFlowerDraw=!1,this.state.isLastTileTurn=this.drawableCount()===0,!0}isTianHu(e,t){return t!=="ZIMO"||e!==this.state.config.dealerId||!this.state.isFirstRoundIntact?!1:this.state.players.every(i=>i.discards.length===0&&i.melds.length===0)}isDiHu(e,t){if(t!=="ZIMO"||e===this.state.config.dealerId||!this.state.isFirstRoundIntact)return!1;const i=this.state.players[e];return i.discards.length===0&&i.melds.length===0}getLegalActions(e){if(this.state.phase==="FINISHED")return[];if(this.state.phase==="WAITING_RESPONSE"){const r=this.state.pendingResponse;if(!r||!r.pendingPlayers.includes(e))return[];const a=r.legalByPlayer[e];return a?gn(a):[]}if(e!==this.state.currentPlayer)return[];const t=this.state.players[e],i=[];if(this.state.lastDrawnTile!==null){const r=Bn({concealedTiles:t.hand,melds:t.melds,flowers:t.flowers,winningTile:this.state.lastDrawnTile,winType:"ZIMO",seatWind:t.seatWind,roundWind:this.state.config.roundWind,isAfterKong:this.state.afterKongDraw,isAfterFlowerDraw:this.state.afterFlowerDraw,isLastTile:this.state.isLastTileTurn,isTianHu:this.isTianHu(e,"ZIMO"),isDiHu:this.isDiHu(e,"ZIMO"),allowSevenPairs:this.state.config.allowSevenPairs,scoring:this.state.config.scoring});r&&oi(r,"ZIMO",this.state.config.scoring)&&i.push({type:"HU",playerId:e,tile:this.state.lastDrawnTile,winType:"ZIMO"})}if(this.drawableCount()>0){const r=new Map;for(const a of t.hand)r.set(a,(r.get(a)??0)+1);for(const[a,o]of r.entries())o===4&&i.push({type:"AN_GANG",playerId:e,tile:a});for(const a of t.melds)if(a.type==="PENG"){const o=a.tiles[0];(r.get(o)??0)>=1&&i.push({type:"BU_GANG",playerId:e,tile:o})}}const s=new Set;for(const r of t.hand)s.has(r)||(s.add(r),i.push({type:"DISCARD",playerId:e,tile:r}));return i}getActivePlayers(){return this.state.phase==="FINISHED"?[]:this.state.phase==="WAITING_RESPONSE"?[...this.state.pendingResponse?.pendingPlayers??[]]:[this.state.currentPlayer]}step(e){if(this.state.phase==="FINISHED")throw new Error("Cannot step a finished game");const t=this.getLegalActions(e.playerId),i=t.find(s=>Fh(s,e));if(!i)throw new Error(`Illegal action for player ${e.playerId}: ${JSON.stringify(e)}. Legal: ${JSON.stringify(t)}`);return this.state.actionHistory.push(gn(i)),this.state.lastAction=gn(i),this.state.phase==="WAITING_RESPONSE"?this.handleResponseStep(i):this.handlePlayingStep(i),this.getState()}handlePlayingStep(e){const t=this.state.players[e.playerId];switch(this.state.turn+=1,e.type){case"HU":{this.settleWinners([{winnerId:e.playerId,winType:"ZIMO",winningTile:e.tile,fromPlayer:e.playerId}]);return}case"AN_GANG":{Mr(t.hand,e.tile,4),t.melds.push({type:"AN_GANG",tiles:[e.tile,e.tile,e.tile,e.tile],claimedTile:e.tile,fromPlayer:e.playerId}),t.missedHuTiles=[],this.state.isFirstRoundIntact=!1,this.drawReplacementFromTail(e.playerId);return}case"BU_GANG":{Ks(t.hand,e.tile);const i=t.melds.find(r=>r.type==="PENG"&&r.tiles[0]===e.tile);if(!i)throw new Error(`PENG meld for tile ${e.tile} not found for BU_GANG`);i.type="BU_GANG",i.tiles.push(e.tile),t.missedHuTiles=[],this.state.isFirstRoundIntact=!1;const s=this.buildQiangGangResponses(e.playerId,e.tile);s?(this.state.phase="WAITING_RESPONSE",this.state.pendingResponse=s):this.drawReplacementFromTail(e.playerId);return}case"DISCARD":{Ks(t.hand,e.tile),t.discards.push(e.tile),this.state.lastDrawnTile=null,this.state.afterKongDraw=!1,this.state.afterFlowerDraw=!1;const i=this.buildDiscardResponses(e.playerId,e.tile);if(i)this.state.phase="WAITING_RESPONSE",this.state.pendingResponse=i;else{const s=Xo(e.playerId);this.state.currentPlayer=s,this.drawFromHead(s)}return}default:throw new Error(`Unexpected action in PLAYING phase: ${e.type}`)}}buildQiangGangResponses(e,t){const i=[],s={};for(let r=1;r<=3;r++){const a=(e+r)%4,o=this.state.players[a];if(this.state.config.enableMissedHu&&o.missedHuTiles.includes(t))continue;const l=[...o.hand,t];if(!Ys(l,o.melds.length,this.state.config.allowSevenPairs))continue;const c=Bn({concealedTiles:l,melds:o.melds,flowers:o.flowers,winningTile:t,winType:"QIANG_GANG",seatWind:o.seatWind,roundWind:this.state.config.roundWind,isAfterKong:!1,isLastTile:this.state.isLastTileTurn,allowSevenPairs:this.state.config.allowSevenPairs,scoring:this.state.config.scoring});c&&oi(c,"QIANG_GANG",this.state.config.scoring)&&(i.push(a),s[a]=[{type:"HU",playerId:a,tile:t,winType:"QIANG_GANG"},{type:"PASS",playerId:a}])}return i.length===0?null:{trigger:"BU_GANG",tile:t,fromPlayer:e,pendingPlayers:i,legalByPlayer:s,submitted:{}}}buildDiscardResponses(e,t){const i=[],s={},r=this.drawableCount()>0;for(let a=1;a<=3;a++){const o=(e+a)%4,l=this.state.players[o],c=[];if(!this.state.config.enableMissedHu||!l.missedHuTiles.includes(t)){const u=[...l.hand,t];if(Ys(u,l.melds.length,this.state.config.allowSevenPairs)){const d=Bn({concealedTiles:u,melds:l.melds,flowers:l.flowers,winningTile:t,winType:"DIAN_PAO",seatWind:l.seatWind,roundWind:this.state.config.roundWind,isAfterKong:!1,isLastTile:this.state.isLastTileTurn,allowSevenPairs:this.state.config.allowSevenPairs,scoring:this.state.config.scoring});d&&oi(d,"DIAN_PAO",this.state.config.scoring)&&c.push({type:"HU",playerId:o,tile:t,winType:"DIAN_PAO"})}}const h=l.hand.filter(u=>u===t).length;if(r&&h>=3&&c.push({type:"MING_GANG",playerId:o,tile:t}),h>=2&&c.push({type:"PENG",playerId:o,tile:t}),this.state.config.allowChi&&a===1&&zt(t)){const u=ln(t),d=f=>l.hand.includes(f);u>=3&&d(t-2)&&d(t-1)&&c.push({type:"CHI",playerId:o,tile:t,meldTiles:[t-2,t-1,t]}),u>=2&&u<=8&&d(t-1)&&d(t+1)&&c.push({type:"CHI",playerId:o,tile:t,meldTiles:[t-1,t,t+1]}),u<=7&&d(t+1)&&d(t+2)&&c.push({type:"CHI",playerId:o,tile:t,meldTiles:[t,t+1,t+2]})}c.length>0&&(c.push({type:"PASS",playerId:o}),i.push(o),s[o]=c)}return i.length===0?null:{trigger:"DISCARD",tile:t,fromPlayer:e,pendingPlayers:i,legalByPlayer:s,submitted:{}}}handleResponseStep(e){const t=this.state.pendingResponse;if(!t)throw new Error("No pending response state");t.submitted[e.playerId]=e,t.pendingPlayers=t.pendingPlayers.filter(i=>i!==e.playerId),!(t.pendingPlayers.length>0)&&this.resolvePendingResponses(t)}resolvePendingResponses(e){const{trigger:t,tile:i,fromPlayer:s,legalByPlayer:r,submitted:a}=e;if(this.state.config.enableMissedHu)for(const u of Object.keys(r)){const d=Number(u),f=r[d],g=a[d];if(f.some(m=>m.type==="HU")&&g?.type!=="HU"){const m=this.state.players[d].missedHuTiles;m.includes(i)||m.push(i)}}const o=[];for(let u=1;u<=3;u++){const d=(s+u)%4;a[d]&&o.push(d)}const l=[];for(const u of o){const d=a[u];d.type==="HU"&&l.push(d)}if(l.length>0){const u=this.state.config.allowMultiHu?l:[l[0]];this.state.pendingResponse=null,this.settleWinners(u.map(d=>({winnerId:d.playerId,winType:d.winType,winningTile:d.tile,fromPlayer:s})));return}const c=o.map(u=>a[u]).find(u=>u.type==="MING_GANG"||u.type==="PENG");if(c){this.state.pendingResponse=null,this.state.phase="PLAYING";const u=this.state.players[c.playerId];this.state.players[s].discards.pop(),this.state.feedMatrix[s][u.id]+=1,u.missedHuTiles=[],this.state.isFirstRoundIntact=!1,this.state.afterFlowerDraw=!1,c.type==="MING_GANG"?(Mr(u.hand,i,3),u.melds.push({type:"MING_GANG",tiles:[i,i,i,i],claimedTile:i,fromPlayer:s}),this.state.currentPlayer=u.id,this.drawReplacementFromTail(u.id)):(Mr(u.hand,i,2),u.melds.push({type:"PENG",tiles:[i,i,i],claimedTile:i,fromPlayer:s}),this.state.currentPlayer=u.id,this.state.afterKongDraw=!1,this.state.lastDrawnTile=null,this.state.isLastTileTurn=!1);return}const h=o.map(u=>a[u]).find(u=>u.type==="CHI");if(h){this.state.pendingResponse=null,this.state.phase="PLAYING";const u=this.state.players[h.playerId];this.state.players[s].discards.pop(),this.state.feedMatrix[s][u.id]+=1,u.missedHuTiles=[],this.state.isFirstRoundIntact=!1,this.state.afterFlowerDraw=!1;let d=!1;for(const f of h.meldTiles){if(f===i&&!d){d=!0;continue}Ks(u.hand,f)}u.melds.push({type:"CHI",tiles:[...h.meldTiles],claimedTile:i,fromPlayer:s}),this.state.currentPlayer=u.id,this.state.afterKongDraw=!1,this.state.lastDrawnTile=null,this.state.isLastTileTurn=!1;return}if(this.state.pendingResponse=null,this.state.phase="PLAYING",t==="BU_GANG")this.state.currentPlayer=s,this.drawReplacementFromTail(s);else{const u=Xo(s);this.state.currentPlayer=u,this.drawFromHead(u)}}settleWinners(e){const t=[0,0,0,0],i=[];for(const s of e){const{winnerId:r,winType:a,winningTile:o,fromPlayer:l}=s,c=this.state.players[r],h=a==="ZIMO"?[...c.hand]:ys([...c.hand,o]),u=Bn({concealedTiles:h,melds:c.melds,flowers:c.flowers,winningTile:o,winType:a,seatWind:c.seatWind,roundWind:this.state.config.roundWind,isAfterKong:a==="ZIMO"&&this.state.afterKongDraw,isAfterFlowerDraw:a==="ZIMO"&&this.state.afterFlowerDraw,isLastTile:this.state.isLastTileTurn,isTianHu:this.isTianHu(r,a),isDiHu:this.isDiHu(r,a),allowSevenPairs:this.state.config.allowSevenPairs,scoring:this.state.config.scoring});if(!u)throw new Error(`Invalid winning hand during settlement for player ${r}`);const d=u.cappedTotal,f=[0,0,0,0],g=a==="QIANG_GANG";let _=null;if(this.state.config.chengBaoThreshold>0){for(const m of Ms)if(m!==r&&this.state.feedMatrix[m][r]>=this.state.config.chengBaoThreshold){_=m;break}}if(g)f[r]+=3*d,f[l]-=3*d;else if(_!==null)f[r]+=3*d,f[_]-=3*d;else if(a==="ZIMO")for(const m of Ms)m!==r&&(f[m]-=d,f[r]+=d);else{const m=d*this.state.config.scoring.dianPaoMultiplier;f[r]+=m,f[l]-=m}for(const m of Ms)t[m]+=f[m];i.push({winnerId:r,winType:a,winningTile:o,fromPlayer:l,score:u,chengBaoPayer:_,isQiangGangBaoPei:g,payments:f})}this.state.phase="FINISHED",this.state.pendingResponse=null,this.state.result={isDraw:!1,winners:i,scoreDeltas:t}}finishAsDraw(){this.state.phase="FINISHED",this.state.pendingResponse=null,this.state.result={isDraw:!0,winners:[],scoreDeltas:[0,0,0,0]}}getObservation(e){const t=this.state.players[e],i=this.state.players.map(a=>{const o=a.melds.map(l=>l.type==="AN_GANG"&&a.id!==e?{type:"AN_GANG",tiles:[-1,-1,-1,-1],claimedTile:-1,fromPlayer:l.fromPlayer}:{type:l.type,tiles:[...l.tiles],claimedTile:l.claimedTile,fromPlayer:l.fromPlayer});return{id:a.id,seatWind:a.seatWind,handCount:a.hand.length,melds:o,flowers:[...a.flowers],discards:[...a.discards]}}),{initialWall:s,...r}=this.state.config;return{observerId:e,phase:this.state.phase,turn:this.state.turn,dealerId:this.state.config.dealerId,roundWind:this.state.config.roundWind,currentPlayer:this.state.currentPlayer,remainingWallCount:this.drawableCount(),myHand:[...t.hand],myLastDrawnTile:this.state.currentPlayer===e&&this.state.phase==="PLAYING"?this.state.lastDrawnTile:null,myMissedHuTiles:[...t.missedHuTiles],players:i,feedMatrix:[[...this.state.feedMatrix[0]],[...this.state.feedMatrix[1]],[...this.state.feedMatrix[2]],[...this.state.feedMatrix[3]]],lastAction:this.state.lastAction?gn(this.state.lastAction):null,pendingTile:this.state.pendingResponse?this.state.pendingResponse.tile:null,pendingFromPlayer:this.state.pendingResponse?this.state.pendingResponse.fromPlayer:null,pendingTrigger:this.state.pendingResponse?this.state.pendingResponse.trigger:null,result:this.state.result?gn(this.state.result):null,config:gn(r)}}}const ca="CSMJ888";class Oh{ctx=null;muted=!1;isMuted(){return this.muted}setMuted(e){this.muted=e}toggleMute(){return this.muted=!this.muted,this.muted}getContext(){if(this.muted||typeof window>"u")return null;if(!this.ctx){const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;this.ctx=new e}return this.ctx.state==="suspended"&&this.ctx.resume(),this.ctx}playSelect(){const e=this.getContext();if(!e)return;const t=e.currentTime,i=e.createOscillator(),s=e.createGain();i.type="triangle",i.frequency.setValueAtTime(920,t),i.frequency.exponentialRampToValueAtTime(520,t+.035),s.gain.setValueAtTime(.08,t),s.gain.exponentialRampToValueAtTime(.001,t+.04),i.connect(s),s.connect(e.destination),i.start(t),i.stop(t+.045)}playDiscard(){const e=this.getContext();if(!e)return;const t=e.currentTime,i=Math.floor(e.sampleRate*.055),s=e.createBuffer(1,i,e.sampleRate),r=s.getChannelData(0);for(let u=0;u<i;u++)r[u]=(Math.random()*2-1)*Math.exp(-u/(e.sampleRate*.012));const a=e.createBufferSource();a.buffer=s;const o=e.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(1650,t),o.Q.setValueAtTime(2.4,t);const l=e.createGain();l.gain.setValueAtTime(.45,t),l.gain.exponentialRampToValueAtTime(.001,t+.055),a.connect(o),o.connect(l),l.connect(e.destination),a.start(t);const c=e.createOscillator(),h=e.createGain();c.type="sine",c.frequency.setValueAtTime(210,t),c.frequency.exponentialRampToValueAtTime(75,t+.06),h.gain.setValueAtTime(.18,t),h.gain.exponentialRampToValueAtTime(.001,t+.065),c.connect(h),h.connect(e.destination),c.start(t),c.stop(t+.07)}playChi(){this.playActionChord([392,493.88],.16)}playPeng(){this.playActionChord([329.63,440,659.25],.22)}playGang(){this.playActionChord([293.66,440,587.33,880],.28)}playActionChord(e,t){const i=this.getContext();if(!i)return;const s=i.currentTime;e.forEach((r,a)=>{const o=i.createOscillator(),l=i.createGain();o.type=a===0?"triangle":"sine",o.frequency.setValueAtTime(r,s+a*.02),l.gain.setValueAtTime(.12,s+a*.02),l.gain.exponentialRampToValueAtTime(.001,s+t+a*.02),o.connect(l),l.connect(i.destination),o.start(s+a*.02),o.stop(s+t+a*.02+.02)})}playFlower(){const e=this.getContext();if(!e)return;const t=e.currentTime;[659.25,880,1174.66].forEach((s,r)=>{const a=e.createOscillator(),o=e.createGain();a.type="sine",a.frequency.setValueAtTime(s,t+r*.055),o.gain.setValueAtTime(.1,t+r*.055),o.gain.exponentialRampToValueAtTime(.001,t+r*.055+.2),a.connect(o),o.connect(e.destination),a.start(t+r*.055),a.stop(t+r*.055+.22)})}playHu(){const e=this.getContext();if(!e)return;const t=e.currentTime;[523.25,587.33,659.25,783.99,880,1046.5].forEach((s,r)=>{const a=e.createOscillator(),o=e.createGain();a.type="triangle",a.frequency.setValueAtTime(s,t+r*.07),o.gain.setValueAtTime(.16,t+r*.07),o.gain.exponentialRampToValueAtTime(.001,t+r*.07+.42),a.connect(o),o.connect(e.destination),a.start(t+r*.07),a.stop(t+r*.07+.45)})}playChengBaoWarning(){const e=this.getContext();if(!e)return;const t=e.currentTime;for(let i=0;i<2;i++){const s=e.createOscillator(),r=e.createGain();s.type="sawtooth",s.frequency.setValueAtTime(260,t+i*.14),s.frequency.linearRampToValueAtTime(195,t+i*.14+.1),r.gain.setValueAtTime(.08,t+i*.14),r.gain.exponentialRampToValueAtTime(.001,t+i*.14+.12),s.connect(r),r.connect(e.destination),s.start(t+i*.14),s.stop(t+i*.14+.13)}}}async function Bh(){const n=new AbortController,e=window.setTimeout(()=>n.abort(),1600);try{const t=await fetch("./api/bootstrap",{method:"GET",cache:"no-store",signal:n.signal});if(!t.ok)throw new Error(`HTTP ${t.status}`);if(!(t.headers.get("content-type")??"").includes("application/json"))throw new Error("Not JSON");return await t.json()}catch{return{lanServerOnline:!1,lanAllowed:!1,clientIp:"",serverUrls:[],accessCodeRequired:!0}}finally{window.clearTimeout(e)}}async function Gh(n){return await(await fetch("./api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)})).json()}async function Hh(n){try{const e=await fetch("./api/me",{method:"GET",headers:{Authorization:`Bearer ${n}`},cache:"no-store"});return e.ok?await e.json():{ok:!1}}catch{return{ok:!1}}}async function zh(n){try{await fetch("./api/logout",{method:"POST",headers:{Authorization:`Bearer ${n}`}})}catch{}}class kh{callbacks;ws=null;token=null;shouldReconnect=!1;reconnectTimer=null;pendingQueue=[];authed=!1;constructor(e){this.callbacks=e}connect(e){this.token=e,this.shouldReconnect=!0,this.clearReconnectTimer(),!(this.ws&&(this.ws.readyState===WebSocket.OPEN||this.ws.readyState===WebSocket.CONNECTING)&&this.authed)&&this.openSocket()}openSocket(){if(!this.token)return;const t=`${window.location.protocol==="https:"?"wss:":"ws:"}//${window.location.host}/ws`;this.authed=!1;const i=new WebSocket(t);this.ws=i,i.addEventListener("open",()=>{this.ws===i&&(this.callbacks.onConnectionChange(!0),i.send(JSON.stringify({type:"AUTH",token:this.token})))}),i.addEventListener("message",s=>{if(this.ws!==i)return;let r;try{r=JSON.parse(String(s.data))}catch{return}switch(r.type){case"AUTH_OK":this.authed=!0,this.callbacks.onAuthOk(r.profile,r.activeRoomId),this.flushQueue();break;case"ROOM_STATE":this.callbacks.onRoomState(r.lobby,r.mySeat);break;case"GAME_SNAPSHOT":this.callbacks.onGameSnapshot(r.snapshot);break;case"ROOM_LEFT":this.callbacks.onRoomLeft(r.reason);break;case"ERROR":this.callbacks.onError(r.code,r.message),(r.code==="LAN_ONLY"||r.code==="UNAUTHORIZED")&&(this.shouldReconnect=!1);break}}),i.addEventListener("close",()=>{this.ws===i&&(this.ws=null,this.authed=!1,this.callbacks.onConnectionChange(!1),this.shouldReconnect&&this.token&&(this.clearReconnectTimer(),this.reconnectTimer=window.setTimeout(()=>{this.openSocket()},1500)))})}flushQueue(){if(!(!this.ws||this.ws.readyState!==WebSocket.OPEN||!this.authed))for(;this.pendingQueue.length>0;){const e=this.pendingQueue.shift();this.ws.send(JSON.stringify(e))}}send(e){this.ws&&this.ws.readyState===WebSocket.OPEN&&this.authed?this.ws.send(JSON.stringify(e)):(this.pendingQueue.push(e),this.token&&!this.ws&&this.shouldReconnect&&this.openSocket())}disconnect(){if(this.shouldReconnect=!1,this.clearReconnectTimer(),this.pendingQueue=[],this.authed=!1,this.ws){const e=this.ws;this.ws=null,e.close()}}clearReconnectTimer(){this.reconnectTimer!==null&&(window.clearTimeout(this.reconnectTimer),this.reconnectTimer=null)}}const Vh=["东风圈","南风圈","西风圈","北风圈"];class Ci{totalJiangs;initialDealerId;currentDealerId;lianZhuangCount=0;dealerPassesCompleted=0;handNumber=0;constructor(e,t){this.totalJiangs=Math.max(0,Math.floor(e)),this.initialDealerId=t,this.currentDealerId=t}static pickRandomDealer(e=Math.random){return Math.floor(e()*4)%4}static fromSnapshot(e){const t=new Ci(e.totalJiangs,e.initialDealerId??e.currentDealerId);return t.currentDealerId=e.currentDealerId,t.lianZhuangCount=Math.max(0,Math.floor(e.lianZhuangCount)),t.dealerPassesCompleted=Math.max(0,Math.floor(e.dealerPassesCompleted)),t.handNumber=Math.max(0,Math.floor(e.handNumber)),t}startNextHand(){return this.handNumber+=1,this.getSnapshot()}recordHandResult(e){const t=this.currentDealerId,i=e.winners.some(s=>s.winnerId===this.currentDealerId);return e.isDraw||i?(this.lianZhuangCount+=1,{dealerStayed:!0,previousDealerId:t,nextDealerId:this.currentDealerId,matchFinished:!1}):(this.currentDealerId=(this.currentDealerId+1)%4,this.lianZhuangCount=0,this.dealerPassesCompleted+=1,{dealerStayed:!1,previousDealerId:t,nextDealerId:this.currentDealerId,matchFinished:this.isMatchFinished()})}isMatchFinished(){return this.totalJiangs>0&&this.dealerPassesCompleted>=this.totalJiangs*16}getSnapshot(){const e=this.isMatchFinished(),t=e?Math.max(0,this.totalJiangs*16-1):this.dealerPassesCompleted,i=Math.floor(t/16)+1,s=Math.floor(t%16/4)%4,r=t%4+1;return{totalJiangs:this.totalJiangs,initialDealerId:this.initialDealerId,currentJiang:i,roundWind:s,dealerInRound:r,handNumber:this.handNumber,currentDealerId:this.currentDealerId,lianZhuangCount:this.lianZhuangCount,dealerPassesCompleted:this.dealerPassesCompleted,isMatchFinished:e}}formatHudText(){const e=this.getSnapshot(),t=Vh[e.roundWind],i=e.totalJiangs>0?`第${e.currentJiang}/${e.totalJiangs}将`:`第${e.currentJiang}将`,s=e.lianZhuangCount>0?` · 连${e.lianZhuangCount}庄`:"";return`${i} · ${t}(${e.dealerInRound}/4)${s}`}}const Wh="modulepreload",Xh=function(n,e){return new URL(n,e).href},qo={},qh=function(e,t,i){let s=Promise.resolve();if(t&&t.length>0){let a=function(h){return Promise.all(h.map(u=>Promise.resolve(u).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};const o=document.getElementsByTagName("link"),l=document.querySelector("meta[property=csp-nonce]"),c=l?.nonce||l?.getAttribute("nonce");s=a(t.map(h=>{if(h=Xh(h,i),h in qo)return;qo[h]=!0;const u=h.endsWith(".css"),d=u?'[rel="stylesheet"]':"";if(!!i)for(let _=o.length-1;_>=0;_--){const m=o[_];if(m.href===h&&(!u||m.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${h}"]${d}`))return;const g=document.createElement("link");if(g.rel=u?"stylesheet":Wh,u||(g.as="script"),g.crossOrigin="",g.href=h,c&&g.setAttribute("nonce",c),document.head.appendChild(g),u)return new Promise((_,m)=>{g.addEventListener("load",_),g.addEventListener("error",()=>m(new Error(`Unable to preload CSS for ${h}`)))})}))}function r(a){const o=new Event("vite:preloadError",{cancelable:!0});if(o.payload=a,window.dispatchEvent(o),!o.defaultPrevented)throw a}return s.then(a=>{for(const o of a||[])o.status==="rejected"&&r(o.reason);return e().catch(r)})},$h="./models/changshu_ai.onnx";let xs=null;function xr(n=$h){return xs||(xs=(async()=>{try{if(!(await fetch(n,{method:"HEAD"})).ok)return null;const t=await qh(()=>import("./ort.bundle.min-BCU22iSO.js"),[],import.meta.url);t.env.wasm.numThreads=1;const i=typeof window<"u"&&(window.location.hostname==="localhost"||window.location.hostname==="127.0.0.1"),s=t.env.versions?.web||"1.31.1",r=i?[void 0]:[`https://cdn.jsdmirror.com/npm/onnxruntime-web@${s}/dist/`,`https://cdn.jsdelivr.net/npm/onnxruntime-web@${s}/dist/`];let a=null,o=null;for(const l of r)try{l&&(t.env.wasm.wasmPaths=l),a=await t.InferenceSession.create(n,{executionProviders:["wasm"],graphOptimizationLevel:"all"});break}catch(c){o=c}if(!a)throw o??new Error("Failed to create ONNX session");return{async runPolicy(l,c){const h={features:new t.Tensor("float32",l,[1,dc]),legal_mask:new t.Tensor("float32",c,[1,Pi])},d=(await a.run(h)).policy_logits;if(!d)throw new Error("ONNX model output missing policy_logits");return d.data}}}catch(e){return console.warn("[ONNX] Failed to load browser ONNX session:",e),null}})(),xs)}function Pt(n,e){return((n-e)%4+4)%4}function un(n,e){return(n+e)%4}function rr(n,e){return[n[un(0,e)],n[un(1,e)],n[un(2,e)],n[un(3,e)]]}function Sc(n,e){const t=[];for(let i=0;i<4;i++){const s=un(i,e),r=[];for(let a=0;a<4;a++){const o=un(a,e);r.push(n[s][o])}t.push(r)}return t}function ar(n,e){return{...n,playerId:Pt(n.playerId,e)}}function Yh(n,e){return{...n,playerId:un(n.playerId,e)}}function Zh(n,e){return{...n,id:Pt(n.id,e),melds:n.melds.map(t=>({...t,fromPlayer:Pt(t.fromPlayer,e)}))}}function Kh(n,e){return{...n,id:Pt(n.id,e),melds:n.melds.map(t=>({...t,fromPlayer:Pt(t.fromPlayer,e)}))}}function so(n,e){return e===0?n:{...n,winners:n.winners.map(t=>({...t,winnerId:Pt(t.winnerId,e),fromPlayer:Pt(t.fromPlayer,e),chengBaoPayer:t.chengBaoPayer!==null?Pt(t.chengBaoPayer,e):null,payments:rr(t.payments,e)})),scoreDeltas:rr(n.scoreDeltas,e)}}function Jh(n,e){if(e===0)return n;const t=rr(n.players,e).map(i=>Zh(i,e));return{...n,observerId:0,dealerId:Pt(n.dealerId,e),currentPlayer:Pt(n.currentPlayer,e),players:t,feedMatrix:Sc(n.feedMatrix,e),lastAction:n.lastAction?ar(n.lastAction,e):null,pendingFromPlayer:n.pendingFromPlayer!==null?Pt(n.pendingFromPlayer,e):null,result:n.result?so(n.result,e):null}}function jh(n,e){if(e===0)return n;const t=rr(n.players,e).map(i=>Kh(i,e));return{...n,currentPlayer:Pt(n.currentPlayer,e),players:t,feedMatrix:Sc(n.feedMatrix,e),lastAction:n.lastAction?ar(n.lastAction,e):null,result:n.result?so(n.result,e):null}}const Qh={},ro="csmj_session",ao="csmj_lan_room",Er="csmj_local_accounts_v1",oo="csmj_solo_snapshot_v1",eu=720*60*60;function yc(n,e,t=eu){typeof document>"u"||(document.cookie=`${n}=${encodeURIComponent(e)}; Path=/; Max-Age=${t}; SameSite=Lax`)}function Mc(n){if(typeof document>"u")return null;const e=document.cookie?document.cookie.split(";"):[];for(const t of e){const i=t.trim(),s=i.indexOf("=");if(s===-1)continue;if(i.slice(0,s)===n)try{return decodeURIComponent(i.slice(s+1))}catch{return null}}return null}function xc(n){typeof document>"u"||(document.cookie=`${n}=; Path=/; Max-Age=0; SameSite=Lax`)}function $o(n){yc(ro,JSON.stringify(n))}function tu(){const n=Mc(ro);if(!n)return null;try{const e=JSON.parse(n);return!e||!e.token||!e.profile?.playerId?null:e}catch{return null}}function nu(){xc(ro)}function Yo(n,e){yc(ao,JSON.stringify({roomId:n,playerId:e}),720*60)}function iu(n){const e=Mc(ao);if(!e)return null;try{const t=JSON.parse(e);return t.playerId===n&&typeof t.roomId=="string"&&t.roomId?t.roomId:null}catch{return null}}function Zo(){xc(ao)}function Tr(n){let e=3735928559^n.length,t=1103547991^n.length;for(let i=0;i<n.length;i++){const s=n.charCodeAt(i);e=Math.imul(e^s,2654435761),t=Math.imul(t^s,1597334677)}return e=Math.imul(e^e>>>16,2246822507)^Math.imul(t^t>>>13,3266489909),t=Math.imul(t^t>>>16,2246822507)^Math.imul(e^e>>>13,3266489909),`${(t>>>0).toString(16).padStart(8,"0")}${(e>>>0).toString(16).padStart(8,"0")}`}function su(){const n=Qh?.VITE_ACCESS_CODE;return n&&n.trim()||ca}function ru(n){const e=su();if((n.accessCode??"").trim().toLowerCase()!==e.toLowerCase())return{ok:!1,error:"访问码错误，请联系房主获取正确访问码"};const t=n.authType==="wechat"?"wechat":"phone",i=(n.identifier??"").trim();if(t==="phone"){if(!/^1[3-9]\d{9}$/.test(i))return{ok:!1,error:"请输入有效的 11 位中国大陆手机号"}}else if(i.length<2||i.length>32)return{ok:!1,error:"请输入 2~32 位微信号或微信名"};const s=(n.password??"").trim();if(s.length<4||s.length>32)return{ok:!1,error:"请设置 4~32 位个人密码（用于识别本人身份）"};const r=t==="phone"?i:i.toLowerCase(),a=Tr(`${t}:${r}`),o=Tr(`csmj-salt:${a}:${s}`),l=new Date().toISOString();let c={};try{const p=window.localStorage.getItem(Er);p&&(c=JSON.parse(p))}catch{c={}}const h=c[a],u=(n.nickname??"").trim(),d=`local_${Tr(`${a}:${Date.now()}:${Math.random()}`)}`;if(h){if(h.passwordHash!==o)return{ok:!1,error:"该账号已存在但密码不正确，请重试"};u.length>0&&(h.nickname=u.slice(0,16)),h.lastLoginAt=l;try{window.localStorage.setItem(Er,JSON.stringify(c))}catch{}const{passwordHash:p,...x}=h;return{ok:!0,isNewAccount:!1,token:d,profile:x,lanAllowed:!1}}const f=u.length>0?u.slice(0,16):t==="phone"?`牌友${i.slice(-4)}`:i.slice(0,16),g={playerId:a,authType:t,identifier:i,nickname:f,passwordHash:o,gamesPlayed:0,wins:0,totalScore:0,createdAt:l,lastLoginAt:l};c[a]=g;try{window.localStorage.setItem(Er,JSON.stringify(c))}catch{}const{passwordHash:_,...m}=g;return{ok:!0,isNewAccount:!0,token:d,profile:m,lanAllowed:!1}}function au(n){try{window.localStorage.setItem(oo,JSON.stringify(n))}catch{}}function ou(n){try{const e=window.localStorage.getItem(oo);if(!e)return null;const t=JSON.parse(e);return!t||t.version!==1||t.playerId!==n||!t.engineState||!t.matchProgress?null:Date.now()-t.savedAt>1440*60*1e3?(ha(),null):t}catch{return null}}function ha(){try{window.localStorage.removeItem(oo)}catch{}}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const lo="175",lu=0,Ko=1,cu=2,Ec=1,Tc=2,xn=3,Vn=0,Ft=1,Tn=2,Hn=0,Ii=1,Jo=2,jo=3,Qo=4,hu=5,ii=100,uu=101,du=102,fu=103,pu=104,mu=200,gu=201,_u=202,vu=203,ua=204,da=205,Su=206,yu=207,Mu=208,xu=209,Eu=210,Tu=211,wu=212,Au=213,bu=214,fa=0,pa=1,ma=2,Ui=3,ga=4,_a=5,va=6,Sa=7,wc=0,Cu=1,Ru=2,zn=0,Pu=1,Iu=2,Lu=3,Ac=4,Du=5,Nu=6,Uu=7,bc=300,Fi=301,Oi=302,ya=303,Ma=304,fr=306,is=1e3,ai=1001,xa=1002,on=1003,Fu=1004,Es=1005,rn=1006,wr=1007,Gn=1008,Cn=1009,Cc=1010,Rc=1011,ss=1012,co=1013,li=1014,wn=1015,ds=1016,ho=1017,uo=1018,rs=1020,Pc=35902,Ic=1021,Lc=1022,an=1023,Dc=1024,Nc=1025,as=1026,os=1027,Uc=1028,fo=1029,Fc=1030,po=1031,mo=1033,Js=33776,js=33777,Qs=33778,er=33779,Ea=35840,Ta=35841,wa=35842,Aa=35843,ba=36196,Ca=37492,Ra=37496,Pa=37808,Ia=37809,La=37810,Da=37811,Na=37812,Ua=37813,Fa=37814,Oa=37815,Ba=37816,Ga=37817,Ha=37818,za=37819,ka=37820,Va=37821,tr=36492,Wa=36494,Xa=36495,Oc=36283,qa=36284,$a=36285,Ya=36286,Ou=3200,Bu=3201,Bc=0,Gu=1,On="",Ct="srgb",Bi="srgb-linear",or="linear",nt="srgb",fi=7680,el=519,Hu=512,zu=513,ku=514,Gc=515,Vu=516,Wu=517,Xu=518,qu=519,tl=35044,nl="300 es",An=2e3,lr=2001;class zi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const s=i[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Et=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ar=Math.PI/180,Za=180/Math.PI;function ki(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Et[n&255]+Et[n>>8&255]+Et[n>>16&255]+Et[n>>24&255]+"-"+Et[e&255]+Et[e>>8&255]+"-"+Et[e>>16&15|64]+Et[e>>24&255]+"-"+Et[t&63|128]+Et[t>>8&255]+"-"+Et[t>>16&255]+Et[t>>24&255]+Et[i&255]+Et[i>>8&255]+Et[i>>16&255]+Et[i>>24&255]).toLowerCase()}function ze(n,e,t){return Math.max(e,Math.min(t,n))}function $u(n,e){return(n%e+e)%e}function br(n,e,t){return(1-t)*n+t*e}function Xi(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Nt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}class ae{constructor(e=0,t=0){ae.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ze(this.x,e.x,t.x),this.y=ze(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ze(this.x,e,t),this.y=ze(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(ze(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Fe{constructor(e,t,i,s,r,a,o,l,c){Fe.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],g=i[8],_=s[0],m=s[3],p=s[6],x=s[1],M=s[4],v=s[7],P=s[2],E=s[5],b=s[8];return r[0]=a*_+o*x+l*P,r[3]=a*m+o*M+l*E,r[6]=a*p+o*v+l*b,r[1]=c*_+h*x+u*P,r[4]=c*m+h*M+u*E,r[7]=c*p+h*v+u*b,r[2]=d*_+f*x+g*P,r[5]=d*m+f*M+g*E,r[8]=d*p+f*v+g*b,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,g=t*u+i*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return e[0]=u*_,e[1]=(s*c-h*i)*_,e[2]=(o*i-s*a)*_,e[3]=d*_,e[4]=(h*t-s*l)*_,e[5]=(s*r-o*t)*_,e[6]=f*_,e[7]=(i*l-c*t)*_,e[8]=(a*t-i*r)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Cr.makeScale(e,t)),this}rotate(e){return this.premultiply(Cr.makeRotation(-e)),this}translate(e,t){return this.premultiply(Cr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Cr=new Fe;function Hc(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function cr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Yu(){const n=cr("canvas");return n.style.display="block",n}const il={};function nr(n){n in il||(il[n]=!0,console.warn(n))}function Zu(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}function Ku(n){const e=n.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Ju(n){const e=n.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const sl=new Fe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),rl=new Fe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ju(){const n={enabled:!0,workingColorSpace:Bi,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===nt&&(s.r=bn(s.r),s.g=bn(s.g),s.b=bn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===nt&&(s.r=Li(s.r),s.g=Li(s.g),s.b=Li(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===On?or:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Bi]:{primaries:e,whitePoint:i,transfer:or,toXYZ:sl,fromXYZ:rl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ct},outputColorSpaceConfig:{drawingBufferColorSpace:Ct}},[Ct]:{primaries:e,whitePoint:i,transfer:nt,toXYZ:sl,fromXYZ:rl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ct}}}),n}const Ze=ju();function bn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Li(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let pi;class Qu{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{pi===void 0&&(pi=cr("canvas")),pi.width=e.width,pi.height=e.height;const s=pi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=pi}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=cr("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=bn(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(bn(t[i]/255)*255):t[i]=bn(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let ed=0;class go{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ed++}),this.uuid=ki(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Rr(s[a].image)):r.push(Rr(s[a]))}else r=Rr(s);i.url=r}return t||(e.images[this.uuid]=i),i}}function Rr(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Qu.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let td=0;class It extends zi{constructor(e=It.DEFAULT_IMAGE,t=It.DEFAULT_MAPPING,i=ai,s=ai,r=rn,a=Gn,o=an,l=Cn,c=It.DEFAULT_ANISOTROPY,h=On){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:td++}),this.uuid=ki(),this.name="",this.source=new go(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ae(0,0),this.repeat=new ae(1,1),this.center=new ae(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Fe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==bc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case is:e.x=e.x-Math.floor(e.x);break;case ai:e.x=e.x<0?0:1;break;case xa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case is:e.y=e.y-Math.floor(e.y);break;case ai:e.y=e.y<0?0:1;break;case xa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}It.DEFAULT_IMAGE=null;It.DEFAULT_MAPPING=bc;It.DEFAULT_ANISOTROPY=1;class ft{constructor(e=0,t=0,i=0,s=1){ft.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r;const l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],_=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const M=(c+1)/2,v=(f+1)/2,P=(p+1)/2,E=(h+d)/4,b=(u+_)/4,C=(g+m)/4;return M>v&&M>P?M<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(M),s=E/i,r=b/i):v>P?v<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),i=E/s,r=C/s):P<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(P),i=b/r,s=C/r),this.set(i,s,r,t),this}let x=Math.sqrt((m-g)*(m-g)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(m-g)/x,this.y=(u-_)/x,this.z=(d-h)/x,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ze(this.x,e.x,t.x),this.y=ze(this.y,e.y,t.y),this.z=ze(this.z,e.z,t.z),this.w=ze(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ze(this.x,e,t),this.y=ze(this.y,e,t),this.z=ze(this.z,e,t),this.w=ze(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class nd extends zi{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new ft(0,0,e,t),this.scissorTest=!1,this.viewport=new ft(0,0,e,t);const s={width:e,height:t,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:rn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const r=new It(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];const a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new go(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ci extends nd{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class zc extends It{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=on,this.minFilter=on,this.wrapR=ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class id extends It{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=on,this.minFilter=on,this.wrapR=ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class fs{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3];const d=r[a+0],f=r[a+1],g=r[a+2],_=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=g,e[t+3]=_;return}if(u!==_||l!==d||c!==f||h!==g){let m=1-o;const p=l*d+c*f+h*g+u*_,x=p>=0?1:-1,M=1-p*p;if(M>Number.EPSILON){const P=Math.sqrt(M),E=Math.atan2(P,p*x);m=Math.sin(m*E)/P,o=Math.sin(o*E)/P}const v=o*x;if(l=l*m+d*v,c=c*m+f*v,h=h*m+g*v,u=u*m+_*v,m===1-o){const P=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=P,c*=P,h*=P,u*=P}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,a){const o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return e[t]=o*g+h*u+l*f-c*d,e[t+1]=l*g+h*d+c*u-o*f,e[t+2]=c*g+h*f+o*d-l*u,e[t+3]=h*g-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),d=l(i/2),f=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=i+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(i>o&&i>u){const f=2*Math.sqrt(1+i-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-i-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-i-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ze(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const i=this._x,s=this._y,r=this._z,a=this._w;let o=a*e._w+i*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=i,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const f=1-t;return this._w=f*a+t*this._w,this._x=f*i+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,d=Math.sin(t*h)/c;return this._w=a*u+this._w*d,this._x=i*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class L{constructor(e=0,t=0,i=0){L.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(al.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(al.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*t-r*s),u=2*(r*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ze(this.x,e.x,t.x),this.y=ze(this.y,e.y,t.y),this.z=ze(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ze(this.x,e,t),this.y=ze(this.y,e,t),this.z=ze(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Pr.copy(this).projectOnVector(e),this.sub(Pr)}reflect(e){return this.sub(Pr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(ze(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Pr=new L,al=new fs;class ps{constructor(e=new L(1/0,1/0,1/0),t=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(jt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(jt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=jt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,jt):jt.fromBufferAttribute(r,a),jt.applyMatrix4(e.matrixWorld),this.expandByPoint(jt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ts.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ts.copy(i.boundingBox)),Ts.applyMatrix4(e.matrixWorld),this.union(Ts)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,jt),jt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(qi),ws.subVectors(this.max,qi),mi.subVectors(e.a,qi),gi.subVectors(e.b,qi),_i.subVectors(e.c,qi),Rn.subVectors(gi,mi),Pn.subVectors(_i,gi),$n.subVectors(mi,_i);let t=[0,-Rn.z,Rn.y,0,-Pn.z,Pn.y,0,-$n.z,$n.y,Rn.z,0,-Rn.x,Pn.z,0,-Pn.x,$n.z,0,-$n.x,-Rn.y,Rn.x,0,-Pn.y,Pn.x,0,-$n.y,$n.x,0];return!Ir(t,mi,gi,_i,ws)||(t=[1,0,0,0,1,0,0,0,1],!Ir(t,mi,gi,_i,ws))?!1:(As.crossVectors(Rn,Pn),t=[As.x,As.y,As.z],Ir(t,mi,gi,_i,ws))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,jt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(jt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(_n[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),_n[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),_n[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),_n[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),_n[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),_n[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),_n[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),_n[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(_n),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const _n=[new L,new L,new L,new L,new L,new L,new L,new L],jt=new L,Ts=new ps,mi=new L,gi=new L,_i=new L,Rn=new L,Pn=new L,$n=new L,qi=new L,ws=new L,As=new L,Yn=new L;function Ir(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Yn.fromArray(n,r);const o=s.x*Math.abs(Yn.x)+s.y*Math.abs(Yn.y)+s.z*Math.abs(Yn.z),l=e.dot(Yn),c=t.dot(Yn),h=i.dot(Yn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const sd=new ps,$i=new L,Lr=new L;class _o{constructor(e=new L,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):sd.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;$i.subVectors(e,this.center);const t=$i.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector($i,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Lr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint($i.copy(e.center).add(Lr)),this.expandByPoint($i.copy(e.center).sub(Lr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const vn=new L,Dr=new L,bs=new L,In=new L,Nr=new L,Cs=new L,Ur=new L;class kc{constructor(e=new L,t=new L(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,vn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=vn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(vn.copy(this.origin).addScaledVector(this.direction,t),vn.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Dr.copy(e).add(t).multiplyScalar(.5),bs.copy(t).sub(e).normalize(),In.copy(this.origin).sub(Dr);const r=e.distanceTo(t)*.5,a=-this.direction.dot(bs),o=In.dot(this.direction),l=-In.dot(bs),c=In.lengthSq(),h=Math.abs(1-a*a);let u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){const _=1/h;u*=_,d*=_,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Dr).addScaledVector(bs,d),f}intersectSphere(e,t){vn.subVectors(e.center,this.origin);const i=vn.dot(this.direction),s=vn.dot(vn)-i*i,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,vn)!==null}intersectTriangle(e,t,i,s,r){Nr.subVectors(t,e),Cs.subVectors(i,e),Ur.crossVectors(Nr,Cs);let a=this.direction.dot(Ur),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;In.subVectors(this.origin,e);const l=o*this.direction.dot(Cs.crossVectors(In,Cs));if(l<0)return null;const c=o*this.direction.dot(Nr.cross(In));if(c<0||l+c>a)return null;const h=-o*In.dot(Ur);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class at{constructor(e,t,i,s,r,a,o,l,c,h,u,d,f,g,_,m){at.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,h,u,d,f,g,_,m)}set(e,t,i,s,r,a,o,l,c,h,u,d,f,g,_,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new at().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,i=e.elements,s=1/vi.setFromMatrixColumn(e,0).length(),r=1/vi.setFromMatrixColumn(e,1).length(),a=1/vi.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){const d=a*h,f=a*u,g=o*h,_=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+g*c,t[5]=d-_*c,t[9]=-o*l,t[2]=_-d*c,t[6]=g+f*c,t[10]=a*l}else if(e.order==="YXZ"){const d=l*h,f=l*u,g=c*h,_=c*u;t[0]=d+_*o,t[4]=g*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-g,t[6]=_+d*o,t[10]=a*l}else if(e.order==="ZXY"){const d=l*h,f=l*u,g=c*h,_=c*u;t[0]=d-_*o,t[4]=-a*u,t[8]=g+f*o,t[1]=f+g*o,t[5]=a*h,t[9]=_-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const d=a*h,f=a*u,g=o*h,_=o*u;t[0]=l*h,t[4]=g*c-f,t[8]=d*c+_,t[1]=l*u,t[5]=_*c+d,t[9]=f*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const d=a*l,f=a*c,g=o*l,_=o*c;t[0]=l*h,t[4]=_-d*u,t[8]=g*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+g,t[10]=d-_*u}else if(e.order==="XZY"){const d=a*l,f=a*c,g=o*l,_=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+_,t[5]=a*h,t[9]=f*u-g,t[2]=g*u-f,t[6]=o*h,t[10]=_*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(rd,e,ad)}lookAt(e,t,i){const s=this.elements;return Bt.subVectors(e,t),Bt.lengthSq()===0&&(Bt.z=1),Bt.normalize(),Ln.crossVectors(i,Bt),Ln.lengthSq()===0&&(Math.abs(i.z)===1?Bt.x+=1e-4:Bt.z+=1e-4,Bt.normalize(),Ln.crossVectors(i,Bt)),Ln.normalize(),Rs.crossVectors(Bt,Ln),s[0]=Ln.x,s[4]=Rs.x,s[8]=Bt.x,s[1]=Ln.y,s[5]=Rs.y,s[9]=Bt.y,s[2]=Ln.z,s[6]=Rs.z,s[10]=Bt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],g=i[2],_=i[6],m=i[10],p=i[14],x=i[3],M=i[7],v=i[11],P=i[15],E=s[0],b=s[4],C=s[8],T=s[12],y=s[1],R=s[5],B=s[9],O=s[13],z=s[2],$=s[6],k=s[10],te=s[14],V=s[3],oe=s[7],me=s[11],xe=s[15];return r[0]=a*E+o*y+l*z+c*V,r[4]=a*b+o*R+l*$+c*oe,r[8]=a*C+o*B+l*k+c*me,r[12]=a*T+o*O+l*te+c*xe,r[1]=h*E+u*y+d*z+f*V,r[5]=h*b+u*R+d*$+f*oe,r[9]=h*C+u*B+d*k+f*me,r[13]=h*T+u*O+d*te+f*xe,r[2]=g*E+_*y+m*z+p*V,r[6]=g*b+_*R+m*$+p*oe,r[10]=g*C+_*B+m*k+p*me,r[14]=g*T+_*O+m*te+p*xe,r[3]=x*E+M*y+v*z+P*V,r[7]=x*b+M*R+v*$+P*oe,r[11]=x*C+M*B+v*k+P*me,r[15]=x*T+M*O+v*te+P*xe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],g=e[3],_=e[7],m=e[11],p=e[15];return g*(+r*l*u-s*c*u-r*o*d+i*c*d+s*o*f-i*l*f)+_*(+t*l*f-t*c*d+r*a*d-s*a*f+s*c*h-r*l*h)+m*(+t*c*u-t*o*f-r*a*u+i*a*f+r*o*h-i*c*h)+p*(-s*o*h-t*l*u+t*o*d+s*a*u-i*a*d+i*l*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],g=e[12],_=e[13],m=e[14],p=e[15],x=u*m*c-_*d*c+_*l*f-o*m*f-u*l*p+o*d*p,M=g*d*c-h*m*c-g*l*f+a*m*f+h*l*p-a*d*p,v=h*_*c-g*u*c+g*o*f-a*_*f-h*o*p+a*u*p,P=g*u*l-h*_*l-g*o*d+a*_*d+h*o*m-a*u*m,E=t*x+i*M+s*v+r*P;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const b=1/E;return e[0]=x*b,e[1]=(_*d*r-u*m*r-_*s*f+i*m*f+u*s*p-i*d*p)*b,e[2]=(o*m*r-_*l*r+_*s*c-i*m*c-o*s*p+i*l*p)*b,e[3]=(u*l*r-o*d*r-u*s*c+i*d*c+o*s*f-i*l*f)*b,e[4]=M*b,e[5]=(h*m*r-g*d*r+g*s*f-t*m*f-h*s*p+t*d*p)*b,e[6]=(g*l*r-a*m*r-g*s*c+t*m*c+a*s*p-t*l*p)*b,e[7]=(a*d*r-h*l*r+h*s*c-t*d*c-a*s*f+t*l*f)*b,e[8]=v*b,e[9]=(g*u*r-h*_*r-g*i*f+t*_*f+h*i*p-t*u*p)*b,e[10]=(a*_*r-g*o*r+g*i*c-t*_*c-a*i*p+t*o*p)*b,e[11]=(h*o*r-a*u*r-h*i*c+t*u*c+a*i*f-t*o*f)*b,e[12]=P*b,e[13]=(h*_*s-g*u*s+g*i*d-t*_*d-h*i*m+t*u*m)*b,e[14]=(g*o*s-a*_*s-g*i*l+t*_*l+a*i*m-t*o*m)*b,e[15]=(a*u*s-h*o*s+h*i*l-t*u*l-a*i*d+t*o*d)*b,this}scale(e){const t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,g=r*u,_=a*h,m=a*u,p=o*u,x=l*c,M=l*h,v=l*u,P=i.x,E=i.y,b=i.z;return s[0]=(1-(_+p))*P,s[1]=(f+v)*P,s[2]=(g-M)*P,s[3]=0,s[4]=(f-v)*E,s[5]=(1-(d+p))*E,s[6]=(m+x)*E,s[7]=0,s[8]=(g+M)*b,s[9]=(m-x)*b,s[10]=(1-(d+_))*b,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;let r=vi.set(s[0],s[1],s[2]).length();const a=vi.set(s[4],s[5],s[6]).length(),o=vi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Qt.copy(this);const c=1/r,h=1/a,u=1/o;return Qt.elements[0]*=c,Qt.elements[1]*=c,Qt.elements[2]*=c,Qt.elements[4]*=h,Qt.elements[5]*=h,Qt.elements[6]*=h,Qt.elements[8]*=u,Qt.elements[9]*=u,Qt.elements[10]*=u,t.setFromRotationMatrix(Qt),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=An){const l=this.elements,c=2*r/(t-e),h=2*r/(i-s),u=(t+e)/(t-e),d=(i+s)/(i-s);let f,g;if(o===An)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===lr)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=An){const l=this.elements,c=1/(t-e),h=1/(i-s),u=1/(a-r),d=(t+e)*c,f=(i+s)*h;let g,_;if(o===An)g=(a+r)*u,_=-2*u;else if(o===lr)g=r*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=_,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const vi=new L,Qt=new at,rd=new L(0,0,0),ad=new L(1,1,1),Ln=new L,Rs=new L,Bt=new L,ol=new at,ll=new fs;class fn{constructor(e=0,t=0,i=0,s=fn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(ze(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ze(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ze(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ze(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ze(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-ze(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return ol.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ol,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ll.setFromEuler(this),this.setFromQuaternion(ll,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}fn.DEFAULT_ORDER="XYZ";class vo{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let od=0;const cl=new L,Si=new fs,Sn=new at,Ps=new L,Yi=new L,ld=new L,cd=new fs,hl=new L(1,0,0),ul=new L(0,1,0),dl=new L(0,0,1),fl={type:"added"},hd={type:"removed"},yi={type:"childadded",child:null},Fr={type:"childremoved",child:null};class Mt extends zi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:od++}),this.uuid=ki(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Mt.DEFAULT_UP.clone();const e=new L,t=new fn,i=new fs,s=new L(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new at},normalMatrix:{value:new Fe}}),this.matrix=new at,this.matrixWorld=new at,this.matrixAutoUpdate=Mt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new vo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Si.setFromAxisAngle(e,t),this.quaternion.multiply(Si),this}rotateOnWorldAxis(e,t){return Si.setFromAxisAngle(e,t),this.quaternion.premultiply(Si),this}rotateX(e){return this.rotateOnAxis(hl,e)}rotateY(e){return this.rotateOnAxis(ul,e)}rotateZ(e){return this.rotateOnAxis(dl,e)}translateOnAxis(e,t){return cl.copy(e).applyQuaternion(this.quaternion),this.position.add(cl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(hl,e)}translateY(e){return this.translateOnAxis(ul,e)}translateZ(e){return this.translateOnAxis(dl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Sn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Ps.copy(e):Ps.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Yi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Sn.lookAt(Yi,Ps,this.up):Sn.lookAt(Ps,Yi,this.up),this.quaternion.setFromRotationMatrix(Sn),s&&(Sn.extractRotation(s.matrixWorld),Si.setFromRotationMatrix(Sn),this.quaternion.premultiply(Si.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(fl),yi.child=e,this.dispatchEvent(yi),yi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(hd),Fr.child=e,this.dispatchEvent(Fr),Fr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Sn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Sn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Sn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(fl),yi.child=e,this.dispatchEvent(yi),yi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yi,e,ld),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yi,cd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){const i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}}Mt.DEFAULT_UP=new L(0,1,0);Mt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const en=new L,yn=new L,Or=new L,Mn=new L,Mi=new L,xi=new L,pl=new L,Br=new L,Gr=new L,Hr=new L,zr=new ft,kr=new ft,Vr=new ft;class sn{constructor(e=new L,t=new L,i=new L){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),en.subVectors(e,t),s.cross(en);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){en.subVectors(s,t),yn.subVectors(i,t),Or.subVectors(e,t);const a=en.dot(en),o=en.dot(yn),l=en.dot(Or),c=yn.dot(yn),h=yn.dot(Or),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-f-g,g,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Mn)===null?!1:Mn.x>=0&&Mn.y>=0&&Mn.x+Mn.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,Mn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Mn.x),l.addScaledVector(a,Mn.y),l.addScaledVector(o,Mn.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return zr.setScalar(0),kr.setScalar(0),Vr.setScalar(0),zr.fromBufferAttribute(e,t),kr.fromBufferAttribute(e,i),Vr.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(zr,r.x),a.addScaledVector(kr,r.y),a.addScaledVector(Vr,r.z),a}static isFrontFacing(e,t,i,s){return en.subVectors(i,t),yn.subVectors(e,t),en.cross(yn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return en.subVectors(this.c,this.b),yn.subVectors(this.a,this.b),en.cross(yn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return sn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return sn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return sn.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return sn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return sn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,r=this.c;let a,o;Mi.subVectors(s,i),xi.subVectors(r,i),Br.subVectors(e,i);const l=Mi.dot(Br),c=xi.dot(Br);if(l<=0&&c<=0)return t.copy(i);Gr.subVectors(e,s);const h=Mi.dot(Gr),u=xi.dot(Gr);if(h>=0&&u<=h)return t.copy(s);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(i).addScaledVector(Mi,a);Hr.subVectors(e,r);const f=Mi.dot(Hr),g=xi.dot(Hr);if(g>=0&&f<=g)return t.copy(r);const _=f*c-l*g;if(_<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(i).addScaledVector(xi,o);const m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return pl.subVectors(r,s),o=(u-h)/(u-h+(f-g)),t.copy(s).addScaledVector(pl,o);const p=1/(m+_+d);return a=_*p,o=d*p,t.copy(i).addScaledVector(Mi,a).addScaledVector(xi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Vc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Dn={h:0,s:0,l:0},Is={h:0,s:0,l:0};function Wr(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class $e{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ct){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ze.toWorkingColorSpace(this,t),this}setRGB(e,t,i,s=Ze.workingColorSpace){return this.r=e,this.g=t,this.b=i,Ze.toWorkingColorSpace(this,s),this}setHSL(e,t,i,s=Ze.workingColorSpace){if(e=$u(e,1),t=ze(t,0,1),i=ze(i,0,1),t===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=Wr(a,r,e+1/3),this.g=Wr(a,r,e),this.b=Wr(a,r,e-1/3)}return Ze.toWorkingColorSpace(this,s),this}setStyle(e,t=Ct){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ct){const i=Vc[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=bn(e.r),this.g=bn(e.g),this.b=bn(e.b),this}copyLinearToSRGB(e){return this.r=Li(e.r),this.g=Li(e.g),this.b=Li(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ct){return Ze.fromWorkingColorSpace(Tt.copy(this),e),Math.round(ze(Tt.r*255,0,255))*65536+Math.round(ze(Tt.g*255,0,255))*256+Math.round(ze(Tt.b*255,0,255))}getHexString(e=Ct){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ze.workingColorSpace){Ze.fromWorkingColorSpace(Tt.copy(this),t);const i=Tt.r,s=Tt.g,r=Tt.b,a=Math.max(i,s,r),o=Math.min(i,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Ze.workingColorSpace){return Ze.fromWorkingColorSpace(Tt.copy(this),t),e.r=Tt.r,e.g=Tt.g,e.b=Tt.b,e}getStyle(e=Ct){Ze.fromWorkingColorSpace(Tt.copy(this),e);const t=Tt.r,i=Tt.g,s=Tt.b;return e!==Ct?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Dn),this.setHSL(Dn.h+e,Dn.s+t,Dn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Dn),e.getHSL(Is);const i=br(Dn.h,Is.h,t),s=br(Dn.s,Is.s,t),r=br(Dn.l,Is.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Tt=new $e;$e.NAMES=Vc;let ud=0;class ms extends zi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ud++}),this.uuid=ki(),this.name="",this.type="Material",this.blending=Ii,this.side=Vn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ua,this.blendDst=da,this.blendEquation=ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $e(0,0,0),this.blendAlpha=0,this.depthFunc=Ui,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=el,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=fi,this.stencilZFail=fi,this.stencilZPass=fi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Ii&&(i.blending=this.blending),this.side!==Vn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==ua&&(i.blendSrc=this.blendSrc),this.blendDst!==da&&(i.blendDst=this.blendDst),this.blendEquation!==ii&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Ui&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==el&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==fi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==fi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==fi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class si extends ms{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fn,this.combine=wc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const mt=new L,Ls=new ae;let dd=0;class dn{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:dd++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=tl,this.updateRanges=[],this.gpuType=wn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Ls.fromBufferAttribute(this,t),Ls.applyMatrix3(e),this.setXY(t,Ls.x,Ls.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)mt.fromBufferAttribute(this,t),mt.applyMatrix3(e),this.setXYZ(t,mt.x,mt.y,mt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)mt.fromBufferAttribute(this,t),mt.applyMatrix4(e),this.setXYZ(t,mt.x,mt.y,mt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)mt.fromBufferAttribute(this,t),mt.applyNormalMatrix(e),this.setXYZ(t,mt.x,mt.y,mt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)mt.fromBufferAttribute(this,t),mt.transformDirection(e),this.setXYZ(t,mt.x,mt.y,mt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Xi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Nt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Xi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Xi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Xi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Xi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array),s=Nt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array),s=Nt(s,this.array),r=Nt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==tl&&(e.usage=this.usage),e}}class Wc extends dn{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Xc extends dn{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class ot extends dn{constructor(e,t,i){super(new Float32Array(e),t,i)}}let fd=0;const Xt=new at,Xr=new Mt,Ei=new L,Gt=new ps,Zi=new ps,St=new L;class kt extends zi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:fd++}),this.uuid=ki(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Hc(e)?Xc:Wc)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Fe().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Xt.makeRotationFromQuaternion(e),this.applyMatrix4(Xt),this}rotateX(e){return Xt.makeRotationX(e),this.applyMatrix4(Xt),this}rotateY(e){return Xt.makeRotationY(e),this.applyMatrix4(Xt),this}rotateZ(e){return Xt.makeRotationZ(e),this.applyMatrix4(Xt),this}translate(e,t,i){return Xt.makeTranslation(e,t,i),this.applyMatrix4(Xt),this}scale(e,t,i){return Xt.makeScale(e,t,i),this.applyMatrix4(Xt),this}lookAt(e){return Xr.lookAt(e),Xr.updateMatrix(),this.applyMatrix4(Xr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ei).negate(),this.translate(Ei.x,Ei.y,Ei.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ot(i,3))}else{const i=Math.min(e.length,t.count);for(let s=0;s<i;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ps);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const r=t[i];Gt.setFromBufferAttribute(r),this.morphTargetsRelative?(St.addVectors(this.boundingBox.min,Gt.min),this.boundingBox.expandByPoint(St),St.addVectors(this.boundingBox.max,Gt.max),this.boundingBox.expandByPoint(St)):(this.boundingBox.expandByPoint(Gt.min),this.boundingBox.expandByPoint(Gt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _o);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(e){const i=this.boundingSphere.center;if(Gt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];Zi.setFromBufferAttribute(o),this.morphTargetsRelative?(St.addVectors(Gt.min,Zi.min),Gt.expandByPoint(St),St.addVectors(Gt.max,Zi.max),Gt.expandByPoint(St)):(Gt.expandByPoint(Zi.min),Gt.expandByPoint(Zi.max))}Gt.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)St.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(St));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)St.fromBufferAttribute(o,c),l&&(Ei.fromBufferAttribute(e,c),St.add(Ei)),s=Math.max(s,i.distanceToSquared(St))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new dn(new Float32Array(4*i.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let C=0;C<i.count;C++)o[C]=new L,l[C]=new L;const c=new L,h=new L,u=new L,d=new ae,f=new ae,g=new ae,_=new L,m=new L;function p(C,T,y){c.fromBufferAttribute(i,C),h.fromBufferAttribute(i,T),u.fromBufferAttribute(i,y),d.fromBufferAttribute(r,C),f.fromBufferAttribute(r,T),g.fromBufferAttribute(r,y),h.sub(c),u.sub(c),f.sub(d),g.sub(d);const R=1/(f.x*g.y-g.x*f.y);isFinite(R)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(R),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(R),o[C].add(_),o[T].add(_),o[y].add(_),l[C].add(m),l[T].add(m),l[y].add(m))}let x=this.groups;x.length===0&&(x=[{start:0,count:e.count}]);for(let C=0,T=x.length;C<T;++C){const y=x[C],R=y.start,B=y.count;for(let O=R,z=R+B;O<z;O+=3)p(e.getX(O+0),e.getX(O+1),e.getX(O+2))}const M=new L,v=new L,P=new L,E=new L;function b(C){P.fromBufferAttribute(s,C),E.copy(P);const T=o[C];M.copy(T),M.sub(P.multiplyScalar(P.dot(T))).normalize(),v.crossVectors(E,T);const R=v.dot(l[C])<0?-1:1;a.setXYZW(C,M.x,M.y,M.z,R)}for(let C=0,T=x.length;C<T;++C){const y=x[C],R=y.start,B=y.count;for(let O=R,z=R+B;O<z;O+=3)b(e.getX(O+0)),b(e.getX(O+1)),b(e.getX(O+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new dn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const s=new L,r=new L,a=new L,o=new L,l=new L,c=new L,h=new L,u=new L;if(e)for(let d=0,f=e.count;d<f;d+=3){const g=e.getX(d+0),_=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,_),a.fromBufferAttribute(t,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,m),o.add(h),l.add(h),c.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)St.fromBufferAttribute(e,t),St.normalize(),e.setXYZ(t,St.x,St.y,St.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,g=0;for(let _=0,m=l.length;_<m;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*h;for(let p=0;p<h;p++)d[g++]=c[f++]}return new dn(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new kt,i=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,i);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=e(d,i);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const c=i[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ml=new at,Zn=new kc,Ds=new _o,gl=new L,Ns=new L,Us=new L,Fs=new L,qr=new L,Os=new L,_l=new L,Bs=new L;class st extends Mt{constructor(e=new kt,t=new si){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(r&&o){Os.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(qr.fromBufferAttribute(u,e),a?Os.addScaledVector(qr,h):Os.addScaledVector(qr.sub(t),h))}t.add(Os)}return t}raycast(e,t){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ds.copy(i.boundingSphere),Ds.applyMatrix4(r),Zn.copy(e.ray).recast(e.near),!(Ds.containsPoint(Zn.origin)===!1&&(Zn.intersectSphere(Ds,gl)===null||Zn.origin.distanceToSquared(gl)>(e.far-e.near)**2))&&(ml.copy(r).invert(),Zn.copy(e.ray).applyMatrix4(ml),!(i.boundingBox!==null&&Zn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Zn)))}_computeIntersections(e,t,i){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=a[m.materialIndex],x=Math.max(m.start,f.start),M=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let v=x,P=M;v<P;v+=3){const E=o.getX(v),b=o.getX(v+1),C=o.getX(v+2);s=Gs(this,p,e,i,c,h,u,E,b,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const x=o.getX(m),M=o.getX(m+1),v=o.getX(m+2);s=Gs(this,a,e,i,c,h,u,x,M,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=a[m.materialIndex],x=Math.max(m.start,f.start),M=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let v=x,P=M;v<P;v+=3){const E=v,b=v+1,C=v+2;s=Gs(this,p,e,i,c,h,u,E,b,C),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const x=m,M=m+1,v=m+2;s=Gs(this,a,e,i,c,h,u,x,M,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function pd(n,e,t,i,s,r,a,o){let l;if(e.side===Ft?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===Vn,o),l===null)return null;Bs.copy(o),Bs.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(Bs);return c<t.near||c>t.far?null:{distance:c,point:Bs.clone(),object:n}}function Gs(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,Ns),n.getVertexPosition(l,Us),n.getVertexPosition(c,Fs);const h=pd(n,e,t,i,Ns,Us,Fs,_l);if(h){const u=new L;sn.getBarycoord(_l,Ns,Us,Fs,u),s&&(h.uv=sn.getInterpolatedAttribute(s,o,l,c,u,new ae)),r&&(h.uv1=sn.getInterpolatedAttribute(r,o,l,c,u,new ae)),a&&(h.normal=sn.getInterpolatedAttribute(a,o,l,c,u,new L),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new L,materialIndex:0};sn.getNormal(Ns,Us,Fs,d.normal),h.face=d,h.barycoord=u}return h}class nn extends kt{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,i,t,e,a,r,0),g("z","y","x",1,-1,i,t,-e,a,r,1),g("x","z","y",1,1,e,i,t,s,a,2),g("x","z","y",1,-1,e,i,-t,s,a,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new ot(c,3)),this.setAttribute("normal",new ot(h,3)),this.setAttribute("uv",new ot(u,2));function g(_,m,p,x,M,v,P,E,b,C,T){const y=v/b,R=P/C,B=v/2,O=P/2,z=E/2,$=b+1,k=C+1;let te=0,V=0;const oe=new L;for(let me=0;me<k;me++){const xe=me*R-O;for(let Ne=0;Ne<$;Ne++){const Je=Ne*y-B;oe[_]=Je*x,oe[m]=xe*M,oe[p]=z,c.push(oe.x,oe.y,oe.z),oe[_]=0,oe[m]=0,oe[p]=E>0?1:-1,h.push(oe.x,oe.y,oe.z),u.push(Ne/b),u.push(1-me/C),te+=1}}for(let me=0;me<C;me++)for(let xe=0;xe<b;xe++){const Ne=d+xe+$*me,Je=d+xe+$*(me+1),J=d+(xe+1)+$*(me+1),se=d+(xe+1)+$*me;l.push(Ne,Je,se),l.push(Je,J,se),V+=6}o.addGroup(f,V,T),f+=V,d+=te}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new nn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Gi(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function At(n){const e={};for(let t=0;t<n.length;t++){const i=Gi(n[t]);for(const s in i)e[s]=i[s]}return e}function md(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function qc(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ze.workingColorSpace}const gd={clone:Gi,merge:At};var _d=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Wn extends ms{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_d,this.fragmentShader=vd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Gi(e.uniforms),this.uniformsGroups=md(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}}class $c extends Mt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new at,this.projectionMatrix=new at,this.projectionMatrixInverse=new at,this.coordinateSystem=An}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Nn=new L,vl=new ae,Sl=new ae;class $t extends $c{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Za*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Ar*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Za*2*Math.atan(Math.tan(Ar*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Nn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Nn.x,Nn.y).multiplyScalar(-e/Nn.z),Nn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Nn.x,Nn.y).multiplyScalar(-e/Nn.z)}getViewSize(e,t){return this.getViewBounds(e,vl,Sl),t.subVectors(Sl,vl)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Ar*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Ti=-90,wi=1;class Sd extends Mt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new $t(Ti,wi,e,t);s.layers=this.layers,this.add(s);const r=new $t(Ti,wi,e,t);r.layers=this.layers,this.add(r);const a=new $t(Ti,wi,e,t);a.layers=this.layers,this.add(a);const o=new $t(Ti,wi,e,t);o.layers=this.layers,this.add(o);const l=new $t(Ti,wi,e,t);l.layers=this.layers,this.add(l);const c=new $t(Ti,wi,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===An)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===lr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=_,e.setRenderTarget(i,5,s),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Yc extends It{constructor(e=[],t=Fi,i,s,r,a,o,l,c,h){super(e,t,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class yd extends ci{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Yc(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:rn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new nn(5,5,5),r=new Wn({name:"CubemapFromEquirect",uniforms:Gi(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ft,blending:Hn});r.uniforms.tEquirect.value=t;const a=new st(s,r),o=t.minFilter;return t.minFilter===Gn&&(t.minFilter=rn),new Sd(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}}class Ut extends Mt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Md={type:"move"};class $r{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ut,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ut,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ut,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const _ of e.hand.values()){const m=t.getJointPose(_,i),p=this._getHandJoint(c,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Md)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new Ut;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}class xd extends Mt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new fn,this.environmentIntensity=1,this.environmentRotation=new fn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Yr=new L,Ed=new L,Td=new Fe;class ei{constructor(e=new L(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=Yr.subVectors(i,t).cross(Ed.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const i=e.delta(Yr),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||Td.getNormalMatrix(e),s=this.coplanarPoint(Yr).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Kn=new _o,Hs=new L;class So{constructor(e=new ei,t=new ei,i=new ei,s=new ei,r=new ei,a=new ei){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=An){const i=this.planes,s=e.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],g=s[9],_=s[10],m=s[11],p=s[12],x=s[13],M=s[14],v=s[15];if(i[0].setComponents(l-r,d-c,m-f,v-p).normalize(),i[1].setComponents(l+r,d+c,m+f,v+p).normalize(),i[2].setComponents(l+a,d+h,m+g,v+x).normalize(),i[3].setComponents(l-a,d-h,m-g,v-x).normalize(),i[4].setComponents(l-o,d-u,m-_,v-M).normalize(),t===An)i[5].setComponents(l+o,d+u,m+_,v+M).normalize();else if(t===lr)i[5].setComponents(o,u,_,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Kn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Kn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Kn)}intersectsSprite(e){return Kn.center.set(0,0,0),Kn.radius=.7071067811865476,Kn.applyMatrix4(e.matrixWorld),this.intersectsSphere(Kn)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(Hs.x=s.normal.x>0?e.max.x:e.min.x,Hs.y=s.normal.y>0?e.max.y:e.min.y,Hs.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Hs)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class yo extends It{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Zc extends It{constructor(e,t,i=li,s,r,a,o=on,l=on,c,h=as){if(h!==as&&h!==os)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super(null,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new go(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class pn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){const i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let i,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const i=this.getLengths();let s=0;const r=i.length;let a;t?a=t:a=e*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);const h=i[s],d=i[s+1]-h,f=(a-h)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new ae:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){const i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){const i=new L,s=[],r=[],a=[],o=new L,l=new at;for(let f=0;f<=e;f++){const g=f/e;s[f]=this.getTangentAt(g,new L)}r[0]=new L,a[0]=new L;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(ze(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,g))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(ze(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],f*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class Mo extends pn{constructor(e=0,t=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new ae){const i=t,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+e*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class wd extends Mo{constructor(e,t,i,s,r,a){super(e,t,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function xo(){let n=0,e=0,t=0,i=0;function s(r,a,o,l){n=r,e=o,t=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){const a=r*r,o=a*r;return n+e*r+t*a+i*o}}}const zs=new L,Zr=new xo,Kr=new xo,Jr=new xo;class Ad extends pn{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new L){const i=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(zs.subVectors(s[0],s[1]).add(s[0]),c=zs);const u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(zs.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=zs),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),f),_=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),Zr.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,_,m),Kr.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,_,m),Jr.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,_,m)}else this.curveType==="catmullrom"&&(Zr.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Kr.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Jr.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set(Zr.calc(l),Kr.calc(l),Jr.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(new L().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function yl(n,e,t,i,s){const r=(i-e)*.5,a=(s-t)*.5,o=n*n,l=n*o;return(2*t-2*i+r+a)*l+(-3*t+3*i-2*r-a)*o+r*n+t}function bd(n,e){const t=1-n;return t*t*e}function Cd(n,e){return 2*(1-n)*n*e}function Rd(n,e){return n*n*e}function Qi(n,e,t,i){return bd(n,e)+Cd(n,t)+Rd(n,i)}function Pd(n,e){const t=1-n;return t*t*t*e}function Id(n,e){const t=1-n;return 3*t*t*n*e}function Ld(n,e){return 3*(1-n)*n*n*e}function Dd(n,e){return n*n*n*e}function es(n,e,t,i,s){return Pd(n,e)+Id(n,t)+Ld(n,i)+Dd(n,s)}class Kc extends pn{constructor(e=new ae,t=new ae,i=new ae,s=new ae){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new ae){const i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(es(e,s.x,r.x,a.x,o.x),es(e,s.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Nd extends pn{constructor(e=new L,t=new L,i=new L,s=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new L){const i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(es(e,s.x,r.x,a.x,o.x),es(e,s.y,r.y,a.y,o.y),es(e,s.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Jc extends pn{constructor(e=new ae,t=new ae){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ae){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ae){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Ud extends pn{constructor(e=new L,t=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new L){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new L){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class jc extends pn{constructor(e=new ae,t=new ae,i=new ae){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new ae){const i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Qi(e,s.x,r.x,a.x),Qi(e,s.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Eo extends pn{constructor(e=new L,t=new L,i=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new L){const i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Qi(e,s.x,r.x,a.x),Qi(e,s.y,r.y,a.y),Qi(e,s.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Qc extends pn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ae){const i=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return i.set(yl(o,l.x,c.x,h.x,u.x),yl(o,l.y,c.y,h.y,u.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(new ae().fromArray(s))}return this}}var hr=Object.freeze({__proto__:null,ArcCurve:wd,CatmullRomCurve3:Ad,CubicBezierCurve:Kc,CubicBezierCurve3:Nd,EllipseCurve:Mo,LineCurve:Jc,LineCurve3:Ud,QuadraticBezierCurve:jc,QuadraticBezierCurve3:Eo,SplineCurve:Qc});class Fd extends pn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new hr[i](t,e))}return this}getPoint(e,t){const i=e*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=i){const a=s[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let i;for(let s=0,r=this.curves;s<r.length;s++){const a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];i&&i.equals(h)||(t.push(h),i=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){const s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const s=e.curves[t];this.curves.push(new hr[s.type]().fromJSON(s))}return this}}class Ml extends Fd{constructor(e){super(),this.type="Path",this.currentPoint=new ae,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const i=new Jc(this.currentPoint.clone(),new ae(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){const r=new jc(this.currentPoint.clone(),new ae(e,t),new ae(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,a){const o=new Kc(this.currentPoint.clone(),new ae(e,t),new ae(i,s),new ae(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),i=new Qc(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,s,r,a),this}absarc(e,t,i,s,r,a){return this.absellipse(e,t,i,i,s,r,a),this}ellipse(e,t,i,s,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,i,s,r,a,o,l),this}absellipse(e,t,i,s,r,a,o,l){const c=new Mo(e,t,i,s,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class pr extends kt{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],d=[],f=[];let g=0;const _=[],m=i/2;let p=0;x(),a===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new ot(u,3)),this.setAttribute("normal",new ot(d,3)),this.setAttribute("uv",new ot(f,2));function x(){const v=new L,P=new L;let E=0;const b=(t-e)/i;for(let C=0;C<=r;C++){const T=[],y=C/r,R=y*(t-e)+e;for(let B=0;B<=s;B++){const O=B/s,z=O*l+o,$=Math.sin(z),k=Math.cos(z);P.x=R*$,P.y=-y*i+m,P.z=R*k,u.push(P.x,P.y,P.z),v.set($,b,k).normalize(),d.push(v.x,v.y,v.z),f.push(O,1-y),T.push(g++)}_.push(T)}for(let C=0;C<s;C++)for(let T=0;T<r;T++){const y=_[T][C],R=_[T+1][C],B=_[T+1][C+1],O=_[T][C+1];(e>0||T!==0)&&(h.push(y,R,O),E+=3),(t>0||T!==r-1)&&(h.push(R,B,O),E+=3)}c.addGroup(p,E,0),p+=E}function M(v){const P=g,E=new ae,b=new L;let C=0;const T=v===!0?e:t,y=v===!0?1:-1;for(let B=1;B<=s;B++)u.push(0,m*y,0),d.push(0,y,0),f.push(.5,.5),g++;const R=g;for(let B=0;B<=s;B++){const z=B/s*l+o,$=Math.cos(z),k=Math.sin(z);b.x=T*k,b.y=m*y,b.z=T*$,u.push(b.x,b.y,b.z),d.push(0,y,0),E.x=$*.5+.5,E.y=k*.5*y+.5,f.push(E.x,E.y),g++}for(let B=0;B<s;B++){const O=P+B,z=R+B;v===!0?h.push(z,z+1,O):h.push(z+1,z,O),C+=3}c.addGroup(p,C,v===!0?1:2),p+=C}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new pr(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class To extends pr{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new To(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class wo extends kt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};const r=[],a=[];o(s),c(i),h(),this.setAttribute("position",new ot(r,3)),this.setAttribute("normal",new ot(r.slice(),3)),this.setAttribute("uv",new ot(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(x){const M=new L,v=new L,P=new L;for(let E=0;E<t.length;E+=3)f(t[E+0],M),f(t[E+1],v),f(t[E+2],P),l(M,v,P,x)}function l(x,M,v,P){const E=P+1,b=[];for(let C=0;C<=E;C++){b[C]=[];const T=x.clone().lerp(v,C/E),y=M.clone().lerp(v,C/E),R=E-C;for(let B=0;B<=R;B++)B===0&&C===E?b[C][B]=T:b[C][B]=T.clone().lerp(y,B/R)}for(let C=0;C<E;C++)for(let T=0;T<2*(E-C)-1;T++){const y=Math.floor(T/2);T%2===0?(d(b[C][y+1]),d(b[C+1][y]),d(b[C][y])):(d(b[C][y+1]),d(b[C+1][y+1]),d(b[C+1][y]))}}function c(x){const M=new L;for(let v=0;v<r.length;v+=3)M.x=r[v+0],M.y=r[v+1],M.z=r[v+2],M.normalize().multiplyScalar(x),r[v+0]=M.x,r[v+1]=M.y,r[v+2]=M.z}function h(){const x=new L;for(let M=0;M<r.length;M+=3){x.x=r[M+0],x.y=r[M+1],x.z=r[M+2];const v=m(x)/2/Math.PI+.5,P=p(x)/Math.PI+.5;a.push(v,1-P)}g(),u()}function u(){for(let x=0;x<a.length;x+=6){const M=a[x+0],v=a[x+2],P=a[x+4],E=Math.max(M,v,P),b=Math.min(M,v,P);E>.9&&b<.1&&(M<.2&&(a[x+0]+=1),v<.2&&(a[x+2]+=1),P<.2&&(a[x+4]+=1))}}function d(x){r.push(x.x,x.y,x.z)}function f(x,M){const v=x*3;M.x=e[v+0],M.y=e[v+1],M.z=e[v+2]}function g(){const x=new L,M=new L,v=new L,P=new L,E=new ae,b=new ae,C=new ae;for(let T=0,y=0;T<r.length;T+=9,y+=6){x.set(r[T+0],r[T+1],r[T+2]),M.set(r[T+3],r[T+4],r[T+5]),v.set(r[T+6],r[T+7],r[T+8]),E.set(a[y+0],a[y+1]),b.set(a[y+2],a[y+3]),C.set(a[y+4],a[y+5]),P.copy(x).add(M).add(v).divideScalar(3);const R=m(P);_(E,y+0,x,R),_(b,y+2,M,R),_(C,y+4,v,R)}}function _(x,M,v,P){P<0&&x.x===1&&(a[M]=x.x-1),v.x===0&&v.z===0&&(a[M]=P/2/Math.PI+.5)}function m(x){return Math.atan2(x.z,-x.x)}function p(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new wo(e.vertices,e.indices,e.radius,e.details)}}class eh extends Ml{constructor(e){super(e),this.uuid=ki(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){const s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const s=e.holes[t];this.holes.push(new Ml().fromJSON(s))}return this}}function Od(n,e,t=2){const i=e&&e.length,s=i?e[0]*t:n.length;let r=th(n,0,s,t,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=kd(n,e,r,t)),n.length>80*t){o=1/0,l=1/0;let h=-1/0,u=-1/0;for(let d=t;d<s;d+=t){const f=n[d],g=n[d+1];f<o&&(o=f),g<l&&(l=g),f>h&&(h=f),g>u&&(u=g)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return ls(r,a,t,o,l,c,0),a}function th(n,e,t,i,s){let r;if(s===Qd(n,e,t,i)>0)for(let a=e;a<t;a+=i)r=xl(a/i|0,n[a],n[a+1],r);else for(let a=t-i;a>=e;a-=i)r=xl(a/i|0,n[a],n[a+1],r);return r&&Hi(r,r.next)&&(hs(r),r=r.next),r}function hi(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Hi(t,t.next)||ct(t.prev,t,t.next)===0)){if(hs(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function ls(n,e,t,i,s,r,a){if(!n)return;!a&&r&&$d(n,i,s,r);let o=n;for(;n.prev!==n.next;){const l=n.prev,c=n.next;if(r?Gd(n,i,s,r):Bd(n)){e.push(l.i,n.i,c.i),hs(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=Hd(hi(n),e),ls(n,e,t,i,s,r,2)):a===2&&zd(n,e,t,i,s,r):ls(hi(n),e,t,i,s,r,1);break}}}function Bd(n){const e=n.prev,t=n,i=n.next;if(ct(e,t,i)>=0)return!1;const s=e.x,r=t.x,a=i.x,o=e.y,l=t.y,c=i.y,h=Math.min(s,r,a),u=Math.min(o,l,c),d=Math.max(s,r,a),f=Math.max(o,l,c);let g=i.next;for(;g!==e;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&Ji(s,o,r,l,a,c,g.x,g.y)&&ct(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Gd(n,e,t,i){const s=n.prev,r=n,a=n.next;if(ct(s,r,a)>=0)return!1;const o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,d=a.y,f=Math.min(o,l,c),g=Math.min(h,u,d),_=Math.max(o,l,c),m=Math.max(h,u,d),p=Ka(f,g,e,t,i),x=Ka(_,m,e,t,i);let M=n.prevZ,v=n.nextZ;for(;M&&M.z>=p&&v&&v.z<=x;){if(M.x>=f&&M.x<=_&&M.y>=g&&M.y<=m&&M!==s&&M!==a&&Ji(o,h,l,u,c,d,M.x,M.y)&&ct(M.prev,M,M.next)>=0||(M=M.prevZ,v.x>=f&&v.x<=_&&v.y>=g&&v.y<=m&&v!==s&&v!==a&&Ji(o,h,l,u,c,d,v.x,v.y)&&ct(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;M&&M.z>=p;){if(M.x>=f&&M.x<=_&&M.y>=g&&M.y<=m&&M!==s&&M!==a&&Ji(o,h,l,u,c,d,M.x,M.y)&&ct(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;v&&v.z<=x;){if(v.x>=f&&v.x<=_&&v.y>=g&&v.y<=m&&v!==s&&v!==a&&Ji(o,h,l,u,c,d,v.x,v.y)&&ct(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function Hd(n,e){let t=n;do{const i=t.prev,s=t.next.next;!Hi(i,s)&&ih(i,t,t.next,s)&&cs(i,s)&&cs(s,i)&&(e.push(i.i,t.i,s.i),hs(t),hs(t.next),t=n=s),t=t.next}while(t!==n);return hi(t)}function zd(n,e,t,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Kd(a,o)){let l=sh(a,o);a=hi(a,a.next),l=hi(l,l.next),ls(a,e,t,i,s,r,0),ls(l,e,t,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function kd(n,e,t,i){const s=[];for(let r=0,a=e.length;r<a;r++){const o=e[r]*i,l=r<a-1?e[r+1]*i:n.length,c=th(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(Zd(c))}s.sort(Vd);for(let r=0;r<s.length;r++)t=Wd(s[r],t);return t}function Vd(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){const i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function Wd(n,e){const t=Xd(n,e);if(!t)return e;const i=sh(t,n);return hi(i,i.next),hi(t,t.next)}function Xd(n,e){let t=e;const i=n.x,s=n.y;let r=-1/0,a;if(Hi(n,t))return t;do{if(Hi(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){const u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=i&&u>r&&(r=u,a=t.x<t.next.x?t:t.next,u===i))return a}t=t.next}while(t!==e);if(!a)return null;const o=a,l=a.x,c=a.y;let h=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&nh(s<c?i:r,s,l,c,s<c?r:i,s,t.x,t.y)){const u=Math.abs(s-t.y)/(i-t.x);cs(t,n)&&(u<h||u===h&&(t.x>a.x||t.x===a.x&&qd(a,t)))&&(a=t,h=u)}t=t.next}while(t!==o);return a}function qd(n,e){return ct(n.prev,n,e.prev)<0&&ct(e.next,n,n.next)<0}function $d(n,e,t,i){let s=n;do s.z===0&&(s.z=Ka(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Yd(s)}function Yd(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,t*=2}while(e>1);return n}function Ka(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function Zd(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function nh(n,e,t,i,s,r,a,o){return(s-a)*(e-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(i-o)}function Ji(n,e,t,i,s,r,a,o){return!(n===a&&e===o)&&nh(n,e,t,i,s,r,a,o)}function Kd(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!Jd(n,e)&&(cs(n,e)&&cs(e,n)&&jd(n,e)&&(ct(n.prev,n,e.prev)||ct(n,e.prev,e))||Hi(n,e)&&ct(n.prev,n,n.next)>0&&ct(e.prev,e,e.next)>0)}function ct(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Hi(n,e){return n.x===e.x&&n.y===e.y}function ih(n,e,t,i){const s=Vs(ct(n,e,t)),r=Vs(ct(n,e,i)),a=Vs(ct(t,i,n)),o=Vs(ct(t,i,e));return!!(s!==r&&a!==o||s===0&&ks(n,t,e)||r===0&&ks(n,i,e)||a===0&&ks(t,n,i)||o===0&&ks(t,e,i))}function ks(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function Vs(n){return n>0?1:n<0?-1:0}function Jd(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&ih(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function cs(n,e){return ct(n.prev,n,n.next)<0?ct(n,e,n.next)>=0&&ct(n,n.prev,e)>=0:ct(n,e,n.prev)<0||ct(n,n.next,e)<0}function jd(n,e){let t=n,i=!1;const s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function sh(n,e){const t=Ja(n.i,n.x,n.y),i=Ja(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function xl(n,e,t,i){const s=Ja(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function hs(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Ja(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Qd(n,e,t,i){let s=0;for(let r=e,a=t-i;r<t;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}class ef{static triangulate(e,t,i=2){return Od(e,t,i)}}class ts{static area(e){const t=e.length;let i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return ts.area(e)<0}static triangulateShape(e,t){const i=[],s=[],r=[];El(e),Tl(i,e);let a=e.length;t.forEach(El);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,Tl(i,t[l]);const o=ef.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function El(n){const e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Tl(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}class Ao extends kt{constructor(e=new eh([new ae(.5,.5),new ae(-.5,.5),new ae(-.5,-.5),new ae(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const i=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){const c=e[o];a(c)}this.setAttribute("position",new ot(s,3)),this.setAttribute("uv",new ot(r,2)),this.computeVertexNormals();function a(o){const l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1;let d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:f-.1,_=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3;const p=t.extrudePath,x=t.UVGenerator!==void 0?t.UVGenerator:tf;let M,v=!1,P,E,b,C;p&&(M=p.getSpacedPoints(h),v=!0,d=!1,P=p.computeFrenetFrames(h,!1),E=new L,b=new L,C=new L),d||(m=0,f=0,g=0,_=0);const T=o.extractPoints(c);let y=T.shape;const R=T.holes;if(!ts.isClockWise(y)){y=y.reverse();for(let j=0,ee=R.length;j<ee;j++){const Y=R[j];ts.isClockWise(Y)&&(R[j]=Y.reverse())}}function O(j){const Y=10000000000000001e-36;let le=j[0];for(let Z=1;Z<=j.length;Z++){const A=Z%j.length,S=j[A],U=S.x-le.x,W=S.y-le.y,K=U*U+W*W,q=Math.max(Math.abs(S.x),Math.abs(S.y),Math.abs(le.x),Math.abs(le.y)),Ee=Y*q*q;if(K<=Ee){j.splice(A,1),Z--;continue}le=S}}O(y),R.forEach(O);const z=R.length,$=y;for(let j=0;j<z;j++){const ee=R[j];y=y.concat(ee)}function k(j,ee,Y){return ee||console.error("THREE.ExtrudeGeometry: vec does not exist"),j.clone().addScaledVector(ee,Y)}const te=y.length;function V(j,ee,Y){let le,Z,A;const S=j.x-ee.x,U=j.y-ee.y,W=Y.x-j.x,K=Y.y-j.y,q=S*S+U*U,Ee=S*K-U*W;if(Math.abs(Ee)>Number.EPSILON){const re=Math.sqrt(q),ge=Math.sqrt(W*W+K*K),Ve=ee.x-U/re,ie=ee.y+S/re,ve=Y.x-K/ge,Re=Y.y+W/ge,Ie=((ve-Ve)*K-(Re-ie)*W)/(S*K-U*W);le=Ve+S*Ie-j.x,Z=ie+U*Ie-j.y;const _e=le*le+Z*Z;if(_e<=2)return new ae(le,Z);A=Math.sqrt(_e/2)}else{let re=!1;S>Number.EPSILON?W>Number.EPSILON&&(re=!0):S<-Number.EPSILON?W<-Number.EPSILON&&(re=!0):Math.sign(U)===Math.sign(K)&&(re=!0),re?(le=-U,Z=S,A=Math.sqrt(q)):(le=S,Z=U,A=Math.sqrt(q/2))}return new ae(le/A,Z/A)}const oe=[];for(let j=0,ee=$.length,Y=ee-1,le=j+1;j<ee;j++,Y++,le++)Y===ee&&(Y=0),le===ee&&(le=0),oe[j]=V($[j],$[Y],$[le]);const me=[];let xe,Ne=oe.concat();for(let j=0,ee=z;j<ee;j++){const Y=R[j];xe=[];for(let le=0,Z=Y.length,A=Z-1,S=le+1;le<Z;le++,A++,S++)A===Z&&(A=0),S===Z&&(S=0),xe[le]=V(Y[le],Y[A],Y[S]);me.push(xe),Ne=Ne.concat(xe)}const Je=[],J=[];for(let j=0;j<m;j++){const ee=j/m,Y=f*Math.cos(ee*Math.PI/2),le=g*Math.sin(ee*Math.PI/2)+_;for(let Z=0,A=$.length;Z<A;Z++){const S=k($[Z],oe[Z],le);Ke(S.x,S.y,-Y),ee==0&&Je.push(S)}for(let Z=0,A=z;Z<A;Z++){const S=R[Z];xe=me[Z];const U=[];for(let W=0,K=S.length;W<K;W++){const q=k(S[W],xe[W],le);Ke(q.x,q.y,-Y),ee==0&&U.push(q)}ee==0&&J.push(U)}}const se=ts.triangulateShape(Je,J),ye=se.length,he=g+_;for(let j=0;j<te;j++){const ee=d?k(y[j],Ne[j],he):y[j];v?(b.copy(P.normals[0]).multiplyScalar(ee.x),E.copy(P.binormals[0]).multiplyScalar(ee.y),C.copy(M[0]).add(b).add(E),Ke(C.x,C.y,C.z)):Ke(ee.x,ee.y,0)}for(let j=1;j<=h;j++)for(let ee=0;ee<te;ee++){const Y=d?k(y[ee],Ne[ee],he):y[ee];v?(b.copy(P.normals[j]).multiplyScalar(Y.x),E.copy(P.binormals[j]).multiplyScalar(Y.y),C.copy(M[j]).add(b).add(E),Ke(C.x,C.y,C.z)):Ke(Y.x,Y.y,u/h*j)}for(let j=m-1;j>=0;j--){const ee=j/m,Y=f*Math.cos(ee*Math.PI/2),le=g*Math.sin(ee*Math.PI/2)+_;for(let Z=0,A=$.length;Z<A;Z++){const S=k($[Z],oe[Z],le);Ke(S.x,S.y,u+Y)}for(let Z=0,A=R.length;Z<A;Z++){const S=R[Z];xe=me[Z];for(let U=0,W=S.length;U<W;U++){const K=k(S[U],xe[U],le);v?Ke(K.x,K.y+M[h-1].y,M[h-1].x+Y):Ke(K.x,K.y,u+Y)}}}be(),Xe();function be(){const j=s.length/3;if(d){let ee=0,Y=te*ee;for(let le=0;le<ye;le++){const Z=se[le];tt(Z[2]+Y,Z[1]+Y,Z[0]+Y)}ee=h+m*2,Y=te*ee;for(let le=0;le<ye;le++){const Z=se[le];tt(Z[0]+Y,Z[1]+Y,Z[2]+Y)}}else{for(let ee=0;ee<ye;ee++){const Y=se[ee];tt(Y[2],Y[1],Y[0])}for(let ee=0;ee<ye;ee++){const Y=se[ee];tt(Y[0]+te*h,Y[1]+te*h,Y[2]+te*h)}}i.addGroup(j,s.length/3-j,0)}function Xe(){const j=s.length/3;let ee=0;Ce($,ee),ee+=$.length;for(let Y=0,le=R.length;Y<le;Y++){const Z=R[Y];Ce(Z,ee),ee+=Z.length}i.addGroup(j,s.length/3-j,1)}function Ce(j,ee){let Y=j.length;for(;--Y>=0;){const le=Y;let Z=Y-1;Z<0&&(Z=j.length-1);for(let A=0,S=h+m*2;A<S;A++){const U=te*A,W=te*(A+1),K=ee+le+U,q=ee+Z+U,Ee=ee+Z+W,re=ee+le+W;ke(K,q,Ee,re)}}}function Ke(j,ee,Y){l.push(j),l.push(ee),l.push(Y)}function tt(j,ee,Y){I(j),I(ee),I(Y);const le=s.length/3,Z=x.generateTopUV(i,s,le-3,le-2,le-1);ht(Z[0]),ht(Z[1]),ht(Z[2])}function ke(j,ee,Y,le){I(j),I(ee),I(le),I(ee),I(Y),I(le);const Z=s.length/3,A=x.generateSideWallUV(i,s,Z-6,Z-3,Z-2,Z-1);ht(A[0]),ht(A[1]),ht(A[3]),ht(A[1]),ht(A[2]),ht(A[3])}function I(j){s.push(l[j*3+0]),s.push(l[j*3+1]),s.push(l[j*3+2])}function ht(j){r.push(j.x),r.push(j.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return nf(t,i,e)}static fromJSON(e,t){const i=[];for(let r=0,a=e.shapes.length;r<a;r++){const o=t[e.shapes[r]];i.push(o)}const s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new hr[s.type]().fromJSON(s)),new Ao(i,e.options)}}const tf={generateTopUV:function(n,e,t,i,s){const r=e[t*3],a=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[s*3],h=e[s*3+1];return[new ae(r,a),new ae(o,l),new ae(c,h)]},generateSideWallUV:function(n,e,t,i,s,r){const a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],h=e[i*3+1],u=e[i*3+2],d=e[s*3],f=e[s*3+1],g=e[s*3+2],_=e[r*3],m=e[r*3+1],p=e[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new ae(a,1-l),new ae(c,1-u),new ae(d,1-g),new ae(_,1-p)]:[new ae(o,1-l),new ae(h,1-u),new ae(f,1-g),new ae(m,1-p)]}};function nf(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){const r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class bo extends wo{constructor(e=1,t=0){const i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new bo(e.radius,e.detail)}}class gs extends kt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=e/o,d=t/l,f=[],g=[],_=[],m=[];for(let p=0;p<h;p++){const x=p*d-a;for(let M=0;M<c;M++){const v=M*u-r;g.push(v,-x,0),_.push(0,0,1),m.push(M/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let x=0;x<o;x++){const M=x+c*p,v=x+c*(p+1),P=x+1+c*(p+1),E=x+1+c*p;f.push(M,v,E),f.push(v,P,E)}this.setIndex(f),this.setAttribute("position",new ot(g,3)),this.setAttribute("normal",new ot(_,3)),this.setAttribute("uv",new ot(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new gs(e.width,e.height,e.widthSegments,e.heightSegments)}}class Co extends kt{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);const o=[],l=[],c=[],h=[];let u=e;const d=(t-e)/s,f=new L,g=new ae;for(let _=0;_<=s;_++){for(let m=0;m<=i;m++){const p=r+m/i*a;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),g.x=(f.x/t+1)/2,g.y=(f.y/t+1)/2,h.push(g.x,g.y)}u+=d}for(let _=0;_<s;_++){const m=_*(i+1);for(let p=0;p<i;p++){const x=p+m,M=x,v=x+i+1,P=x+i+2,E=x+1;o.push(M,v,E),o.push(v,P,E)}}this.setIndex(o),this.setAttribute("position",new ot(l,3)),this.setAttribute("normal",new ot(c,3)),this.setAttribute("uv",new ot(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Co(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Ro extends kt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new L,d=new L,f=[],g=[],_=[],m=[];for(let p=0;p<=i;p++){const x=[],M=p/i;let v=0;p===0&&a===0?v=.5/t:p===i&&l===Math.PI&&(v=-.5/t);for(let P=0;P<=t;P++){const E=P/t;u.x=-e*Math.cos(s+E*r)*Math.sin(a+M*o),u.y=e*Math.cos(a+M*o),u.z=e*Math.sin(s+E*r)*Math.sin(a+M*o),g.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),m.push(E+v,1-M),x.push(c++)}h.push(x)}for(let p=0;p<i;p++)for(let x=0;x<t;x++){const M=h[p][x+1],v=h[p][x],P=h[p+1][x],E=h[p+1][x+1];(p!==0||a>0)&&f.push(M,v,E),(p!==i-1||l<Math.PI)&&f.push(v,P,E)}this.setIndex(f),this.setAttribute("position",new ot(g,3)),this.setAttribute("normal",new ot(_,3)),this.setAttribute("uv",new ot(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ro(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Po extends kt{constructor(e=new Eo(new L(-1,-1,0),new L(-1,1,0),new L(1,1,0)),t=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:i,radialSegments:s,closed:r};const a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new L,l=new L,c=new ae;let h=new L;const u=[],d=[],f=[],g=[];_(),this.setIndex(g),this.setAttribute("position",new ot(u,3)),this.setAttribute("normal",new ot(d,3)),this.setAttribute("uv",new ot(f,2));function _(){for(let M=0;M<t;M++)m(M);m(r===!1?t:0),x(),p()}function m(M){h=e.getPointAt(M/t,h);const v=a.normals[M],P=a.binormals[M];for(let E=0;E<=s;E++){const b=E/s*Math.PI*2,C=Math.sin(b),T=-Math.cos(b);l.x=T*v.x+C*P.x,l.y=T*v.y+C*P.y,l.z=T*v.z+C*P.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+i*l.x,o.y=h.y+i*l.y,o.z=h.z+i*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let M=1;M<=t;M++)for(let v=1;v<=s;v++){const P=(s+1)*(M-1)+(v-1),E=(s+1)*M+(v-1),b=(s+1)*M+v,C=(s+1)*(M-1)+v;g.push(P,E,C),g.push(E,b,C)}}function x(){for(let M=0;M<=t;M++)for(let v=0;v<=s;v++)c.x=M/t,c.y=v/s,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new Po(new hr[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class Un extends ms{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new $e(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $e(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Bc,this.normalScale=new ae(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class sf extends ms{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ou,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class rf extends ms{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class rh extends Mt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new $e(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class af extends rh{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new $e(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const jr=new at,wl=new L,Al=new L;class of{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ae(512,512),this.map=null,this.mapPass=null,this.matrix=new at,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new So,this._frameExtents=new ae(1,1),this._viewportCount=1,this._viewports=[new ft(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,i=this.matrix;wl.setFromMatrixPosition(e.matrixWorld),t.position.copy(wl),Al.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Al),t.updateMatrixWorld(),jr.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(jr),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(jr)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class ah extends $c{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class lf extends of{constructor(){super(new ah(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class bl extends rh{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.target=new Mt,this.shadow=new lf}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class cf extends $t{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e,this.index=0}}class hf{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Cl(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const t=Cl();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}}function Cl(){return performance.now()}const Rl=new at;class uf{constructor(e,t,i=0,s=1/0){this.ray=new kc(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new vo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Rl.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Rl),this}intersectObject(e,t=!0,i=[]){return ja(e,this,i,t),i.sort(Pl),i}intersectObjects(e,t=!0,i=[]){for(let s=0,r=e.length;s<r;s++)ja(e[s],this,i,t);return i.sort(Pl),i}}function Pl(n,e){return n.distance-e.distance}function ja(n,e,t,i){let s=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(s=!1),s===!0&&i===!0){const r=n.children;for(let a=0,o=r.length;a<o;a++)ja(r[a],e,t,!0)}}function Il(n,e,t,i){const s=df(i);switch(t){case Ic:return n*e;case Dc:return n*e;case Nc:return n*e*2;case Uc:return n*e/s.components*s.byteLength;case fo:return n*e/s.components*s.byteLength;case Fc:return n*e*2/s.components*s.byteLength;case po:return n*e*2/s.components*s.byteLength;case Lc:return n*e*3/s.components*s.byteLength;case an:return n*e*4/s.components*s.byteLength;case mo:return n*e*4/s.components*s.byteLength;case Js:case js:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Qs:case er:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ta:case Aa:return Math.max(n,16)*Math.max(e,8)/4;case Ea:case wa:return Math.max(n,8)*Math.max(e,8)/2;case ba:case Ca:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Ra:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Pa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ia:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case La:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Da:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Na:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Ua:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Fa:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Oa:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Ba:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Ga:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Ha:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case za:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case ka:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Va:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case tr:case Wa:case Xa:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Oc:case qa:return Math.ceil(n/4)*Math.ceil(e/4)*8;case $a:case Ya:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function df(n){switch(n){case Cn:case Cc:return{byteLength:1,components:1};case ss:case Rc:case ds:return{byteLength:2,components:1};case ho:case uo:return{byteLength:2,components:4};case li:case co:case wn:return{byteLength:4,components:1};case Pc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:lo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=lo);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function oh(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function ff(n){const e=new WeakMap;function t(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=n.createBuffer();n.bindBuffer(l,d),n.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){const h=l.array,u=l.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){const g=u[d],_=u[f];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++d,u[d]=_)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){const _=u[f];n.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var pf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,mf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,gf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,_f=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,vf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Sf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,yf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Mf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,xf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Ef=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Tf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,wf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Af=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,bf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Cf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Rf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Pf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,If=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Lf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Df=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Nf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Uf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ff=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Of=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Bf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Gf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Hf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,zf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,kf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Vf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Wf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Xf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,qf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,$f=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Yf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Zf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Kf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Jf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,jf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Qf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ep=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,tp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,np=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ip=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,sp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,rp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,ap=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,op=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,cp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,hp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,up=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,dp=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,fp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,pp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,mp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,gp=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,_p=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vp=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Sp=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,yp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Mp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,xp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Ep=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Tp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,wp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ap=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,bp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Cp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Pp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ip=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Lp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Dp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Np=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Up=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Fp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Op=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Bp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Gp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Hp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,zp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,kp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Vp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Wp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Xp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,qp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,$p=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Yp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Zp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Kp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Jp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,jp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Qp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,em=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,tm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,nm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,im=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,sm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,rm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,am=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,om=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,lm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,cm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,hm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,um=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,dm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const fm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,pm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gm=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_m=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,vm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,ym=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Mm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,xm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Em=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Tm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Am=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,bm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Cm=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Pm=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Im=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Lm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Dm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Nm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Um=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Fm=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Om=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Bm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,km=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Vm=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wm=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,qm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Be={alphahash_fragment:pf,alphahash_pars_fragment:mf,alphamap_fragment:gf,alphamap_pars_fragment:_f,alphatest_fragment:vf,alphatest_pars_fragment:Sf,aomap_fragment:yf,aomap_pars_fragment:Mf,batching_pars_vertex:xf,batching_vertex:Ef,begin_vertex:Tf,beginnormal_vertex:wf,bsdfs:Af,iridescence_fragment:bf,bumpmap_pars_fragment:Cf,clipping_planes_fragment:Rf,clipping_planes_pars_fragment:Pf,clipping_planes_pars_vertex:If,clipping_planes_vertex:Lf,color_fragment:Df,color_pars_fragment:Nf,color_pars_vertex:Uf,color_vertex:Ff,common:Of,cube_uv_reflection_fragment:Bf,defaultnormal_vertex:Gf,displacementmap_pars_vertex:Hf,displacementmap_vertex:zf,emissivemap_fragment:kf,emissivemap_pars_fragment:Vf,colorspace_fragment:Wf,colorspace_pars_fragment:Xf,envmap_fragment:qf,envmap_common_pars_fragment:$f,envmap_pars_fragment:Yf,envmap_pars_vertex:Zf,envmap_physical_pars_fragment:ap,envmap_vertex:Kf,fog_vertex:Jf,fog_pars_vertex:jf,fog_fragment:Qf,fog_pars_fragment:ep,gradientmap_pars_fragment:tp,lightmap_pars_fragment:np,lights_lambert_fragment:ip,lights_lambert_pars_fragment:sp,lights_pars_begin:rp,lights_toon_fragment:op,lights_toon_pars_fragment:lp,lights_phong_fragment:cp,lights_phong_pars_fragment:hp,lights_physical_fragment:up,lights_physical_pars_fragment:dp,lights_fragment_begin:fp,lights_fragment_maps:pp,lights_fragment_end:mp,logdepthbuf_fragment:gp,logdepthbuf_pars_fragment:_p,logdepthbuf_pars_vertex:vp,logdepthbuf_vertex:Sp,map_fragment:yp,map_pars_fragment:Mp,map_particle_fragment:xp,map_particle_pars_fragment:Ep,metalnessmap_fragment:Tp,metalnessmap_pars_fragment:wp,morphinstance_vertex:Ap,morphcolor_vertex:bp,morphnormal_vertex:Cp,morphtarget_pars_vertex:Rp,morphtarget_vertex:Pp,normal_fragment_begin:Ip,normal_fragment_maps:Lp,normal_pars_fragment:Dp,normal_pars_vertex:Np,normal_vertex:Up,normalmap_pars_fragment:Fp,clearcoat_normal_fragment_begin:Op,clearcoat_normal_fragment_maps:Bp,clearcoat_pars_fragment:Gp,iridescence_pars_fragment:Hp,opaque_fragment:zp,packing:kp,premultiplied_alpha_fragment:Vp,project_vertex:Wp,dithering_fragment:Xp,dithering_pars_fragment:qp,roughnessmap_fragment:$p,roughnessmap_pars_fragment:Yp,shadowmap_pars_fragment:Zp,shadowmap_pars_vertex:Kp,shadowmap_vertex:Jp,shadowmask_pars_fragment:jp,skinbase_vertex:Qp,skinning_pars_vertex:em,skinning_vertex:tm,skinnormal_vertex:nm,specularmap_fragment:im,specularmap_pars_fragment:sm,tonemapping_fragment:rm,tonemapping_pars_fragment:am,transmission_fragment:om,transmission_pars_fragment:lm,uv_pars_fragment:cm,uv_pars_vertex:hm,uv_vertex:um,worldpos_vertex:dm,background_vert:fm,background_frag:pm,backgroundCube_vert:mm,backgroundCube_frag:gm,cube_vert:_m,cube_frag:vm,depth_vert:Sm,depth_frag:ym,distanceRGBA_vert:Mm,distanceRGBA_frag:xm,equirect_vert:Em,equirect_frag:Tm,linedashed_vert:wm,linedashed_frag:Am,meshbasic_vert:bm,meshbasic_frag:Cm,meshlambert_vert:Rm,meshlambert_frag:Pm,meshmatcap_vert:Im,meshmatcap_frag:Lm,meshnormal_vert:Dm,meshnormal_frag:Nm,meshphong_vert:Um,meshphong_frag:Fm,meshphysical_vert:Om,meshphysical_frag:Bm,meshtoon_vert:Gm,meshtoon_frag:Hm,points_vert:zm,points_frag:km,shadow_vert:Vm,shadow_frag:Wm,sprite_vert:Xm,sprite_frag:qm},ce={common:{diffuse:{value:new $e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Fe}},envmap:{envMap:{value:null},envMapRotation:{value:new Fe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Fe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Fe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Fe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Fe},normalScale:{value:new ae(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Fe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Fe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Fe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Fe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $e(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new $e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0},uvTransform:{value:new Fe}},sprite:{diffuse:{value:new $e(16777215)},opacity:{value:1},center:{value:new ae(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}}},hn={basic:{uniforms:At([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.fog]),vertexShader:Be.meshbasic_vert,fragmentShader:Be.meshbasic_frag},lambert:{uniforms:At([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,ce.lights,{emissive:{value:new $e(0)}}]),vertexShader:Be.meshlambert_vert,fragmentShader:Be.meshlambert_frag},phong:{uniforms:At([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,ce.lights,{emissive:{value:new $e(0)},specular:{value:new $e(1118481)},shininess:{value:30}}]),vertexShader:Be.meshphong_vert,fragmentShader:Be.meshphong_frag},standard:{uniforms:At([ce.common,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.roughnessmap,ce.metalnessmap,ce.fog,ce.lights,{emissive:{value:new $e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Be.meshphysical_vert,fragmentShader:Be.meshphysical_frag},toon:{uniforms:At([ce.common,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.gradientmap,ce.fog,ce.lights,{emissive:{value:new $e(0)}}]),vertexShader:Be.meshtoon_vert,fragmentShader:Be.meshtoon_frag},matcap:{uniforms:At([ce.common,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,{matcap:{value:null}}]),vertexShader:Be.meshmatcap_vert,fragmentShader:Be.meshmatcap_frag},points:{uniforms:At([ce.points,ce.fog]),vertexShader:Be.points_vert,fragmentShader:Be.points_frag},dashed:{uniforms:At([ce.common,ce.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Be.linedashed_vert,fragmentShader:Be.linedashed_frag},depth:{uniforms:At([ce.common,ce.displacementmap]),vertexShader:Be.depth_vert,fragmentShader:Be.depth_frag},normal:{uniforms:At([ce.common,ce.bumpmap,ce.normalmap,ce.displacementmap,{opacity:{value:1}}]),vertexShader:Be.meshnormal_vert,fragmentShader:Be.meshnormal_frag},sprite:{uniforms:At([ce.sprite,ce.fog]),vertexShader:Be.sprite_vert,fragmentShader:Be.sprite_frag},background:{uniforms:{uvTransform:{value:new Fe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Be.background_vert,fragmentShader:Be.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Fe}},vertexShader:Be.backgroundCube_vert,fragmentShader:Be.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Be.cube_vert,fragmentShader:Be.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Be.equirect_vert,fragmentShader:Be.equirect_frag},distanceRGBA:{uniforms:At([ce.common,ce.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Be.distanceRGBA_vert,fragmentShader:Be.distanceRGBA_frag},shadow:{uniforms:At([ce.lights,ce.fog,{color:{value:new $e(0)},opacity:{value:1}}]),vertexShader:Be.shadow_vert,fragmentShader:Be.shadow_frag}};hn.physical={uniforms:At([hn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Fe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Fe},clearcoatNormalScale:{value:new ae(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Fe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Fe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Fe},sheen:{value:0},sheenColor:{value:new $e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Fe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Fe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Fe},transmissionSamplerSize:{value:new ae},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Fe},attenuationDistance:{value:0},attenuationColor:{value:new $e(0)},specularColor:{value:new $e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Fe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Fe},anisotropyVector:{value:new ae},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Fe}}]),vertexShader:Be.meshphysical_vert,fragmentShader:Be.meshphysical_frag};const Ws={r:0,b:0,g:0},Jn=new fn,$m=new at;function Ym(n,e,t,i,s,r,a){const o=new $e(0);let l=r===!0?0:1,c,h,u=null,d=0,f=null;function g(M){let v=M.isScene===!0?M.background:null;return v&&v.isTexture&&(v=(M.backgroundBlurriness>0?t:e).get(v)),v}function _(M){let v=!1;const P=g(M);P===null?p(o,l):P&&P.isColor&&(p(P,1),v=!0);const E=n.xr.getEnvironmentBlendMode();E==="additive"?i.buffers.color.setClear(0,0,0,1,a):E==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||v)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(M,v){const P=g(v);P&&(P.isCubeTexture||P.mapping===fr)?(h===void 0&&(h=new st(new nn(1,1,1),new Wn({name:"BackgroundCubeMaterial",uniforms:Gi(hn.backgroundCube.uniforms),vertexShader:hn.backgroundCube.vertexShader,fragmentShader:hn.backgroundCube.fragmentShader,side:Ft,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(E,b,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Jn.copy(v.backgroundRotation),Jn.x*=-1,Jn.y*=-1,Jn.z*=-1,P.isCubeTexture&&P.isRenderTargetTexture===!1&&(Jn.y*=-1,Jn.z*=-1),h.material.uniforms.envMap.value=P,h.material.uniforms.flipEnvMap.value=P.isCubeTexture&&P.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4($m.makeRotationFromEuler(Jn)),h.material.toneMapped=Ze.getTransfer(P.colorSpace)!==nt,(u!==P||d!==P.version||f!==n.toneMapping)&&(h.material.needsUpdate=!0,u=P,d=P.version,f=n.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):P&&P.isTexture&&(c===void 0&&(c=new st(new gs(2,2),new Wn({name:"BackgroundMaterial",uniforms:Gi(hn.background.uniforms),vertexShader:hn.background.vertexShader,fragmentShader:hn.background.fragmentShader,side:Vn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=P,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=Ze.getTransfer(P.colorSpace)!==nt,P.matrixAutoUpdate===!0&&P.updateMatrix(),c.material.uniforms.uvTransform.value.copy(P.matrix),(u!==P||d!==P.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,u=P,d=P.version,f=n.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function p(M,v){M.getRGB(Ws,qc(n)),i.buffers.color.setClear(Ws.r,Ws.g,Ws.b,v,a)}function x(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(M,v=1){o.set(M),l=v,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(M){l=M,p(o,l)},render:_,addToRenderList:m,dispose:x}}function Zm(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null);let r=s,a=!1;function o(y,R,B,O,z){let $=!1;const k=u(O,B,R);r!==k&&(r=k,c(r.object)),$=f(y,O,B,z),$&&g(y,O,B,z),z!==null&&e.update(z,n.ELEMENT_ARRAY_BUFFER),($||a)&&(a=!1,v(y,R,B,O),z!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(z).buffer))}function l(){return n.createVertexArray()}function c(y){return n.bindVertexArray(y)}function h(y){return n.deleteVertexArray(y)}function u(y,R,B){const O=B.wireframe===!0;let z=i[y.id];z===void 0&&(z={},i[y.id]=z);let $=z[R.id];$===void 0&&($={},z[R.id]=$);let k=$[O];return k===void 0&&(k=d(l()),$[O]=k),k}function d(y){const R=[],B=[],O=[];for(let z=0;z<t;z++)R[z]=0,B[z]=0,O[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:B,attributeDivisors:O,object:y,attributes:{},index:null}}function f(y,R,B,O){const z=r.attributes,$=R.attributes;let k=0;const te=B.getAttributes();for(const V in te)if(te[V].location>=0){const me=z[V];let xe=$[V];if(xe===void 0&&(V==="instanceMatrix"&&y.instanceMatrix&&(xe=y.instanceMatrix),V==="instanceColor"&&y.instanceColor&&(xe=y.instanceColor)),me===void 0||me.attribute!==xe||xe&&me.data!==xe.data)return!0;k++}return r.attributesNum!==k||r.index!==O}function g(y,R,B,O){const z={},$=R.attributes;let k=0;const te=B.getAttributes();for(const V in te)if(te[V].location>=0){let me=$[V];me===void 0&&(V==="instanceMatrix"&&y.instanceMatrix&&(me=y.instanceMatrix),V==="instanceColor"&&y.instanceColor&&(me=y.instanceColor));const xe={};xe.attribute=me,me&&me.data&&(xe.data=me.data),z[V]=xe,k++}r.attributes=z,r.attributesNum=k,r.index=O}function _(){const y=r.newAttributes;for(let R=0,B=y.length;R<B;R++)y[R]=0}function m(y){p(y,0)}function p(y,R){const B=r.newAttributes,O=r.enabledAttributes,z=r.attributeDivisors;B[y]=1,O[y]===0&&(n.enableVertexAttribArray(y),O[y]=1),z[y]!==R&&(n.vertexAttribDivisor(y,R),z[y]=R)}function x(){const y=r.newAttributes,R=r.enabledAttributes;for(let B=0,O=R.length;B<O;B++)R[B]!==y[B]&&(n.disableVertexAttribArray(B),R[B]=0)}function M(y,R,B,O,z,$,k){k===!0?n.vertexAttribIPointer(y,R,B,z,$):n.vertexAttribPointer(y,R,B,O,z,$)}function v(y,R,B,O){_();const z=O.attributes,$=B.getAttributes(),k=R.defaultAttributeValues;for(const te in $){const V=$[te];if(V.location>=0){let oe=z[te];if(oe===void 0&&(te==="instanceMatrix"&&y.instanceMatrix&&(oe=y.instanceMatrix),te==="instanceColor"&&y.instanceColor&&(oe=y.instanceColor)),oe!==void 0){const me=oe.normalized,xe=oe.itemSize,Ne=e.get(oe);if(Ne===void 0)continue;const Je=Ne.buffer,J=Ne.type,se=Ne.bytesPerElement,ye=J===n.INT||J===n.UNSIGNED_INT||oe.gpuType===co;if(oe.isInterleavedBufferAttribute){const he=oe.data,be=he.stride,Xe=oe.offset;if(he.isInstancedInterleavedBuffer){for(let Ce=0;Ce<V.locationSize;Ce++)p(V.location+Ce,he.meshPerAttribute);y.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=he.meshPerAttribute*he.count)}else for(let Ce=0;Ce<V.locationSize;Ce++)m(V.location+Ce);n.bindBuffer(n.ARRAY_BUFFER,Je);for(let Ce=0;Ce<V.locationSize;Ce++)M(V.location+Ce,xe/V.locationSize,J,me,be*se,(Xe+xe/V.locationSize*Ce)*se,ye)}else{if(oe.isInstancedBufferAttribute){for(let he=0;he<V.locationSize;he++)p(V.location+he,oe.meshPerAttribute);y.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let he=0;he<V.locationSize;he++)m(V.location+he);n.bindBuffer(n.ARRAY_BUFFER,Je);for(let he=0;he<V.locationSize;he++)M(V.location+he,xe/V.locationSize,J,me,xe*se,xe/V.locationSize*he*se,ye)}}else if(k!==void 0){const me=k[te];if(me!==void 0)switch(me.length){case 2:n.vertexAttrib2fv(V.location,me);break;case 3:n.vertexAttrib3fv(V.location,me);break;case 4:n.vertexAttrib4fv(V.location,me);break;default:n.vertexAttrib1fv(V.location,me)}}}}x()}function P(){C();for(const y in i){const R=i[y];for(const B in R){const O=R[B];for(const z in O)h(O[z].object),delete O[z];delete R[B]}delete i[y]}}function E(y){if(i[y.id]===void 0)return;const R=i[y.id];for(const B in R){const O=R[B];for(const z in O)h(O[z].object),delete O[z];delete R[B]}delete i[y.id]}function b(y){for(const R in i){const B=i[R];if(B[y.id]===void 0)continue;const O=B[y.id];for(const z in O)h(O[z].object),delete O[z];delete B[y.id]}}function C(){T(),a=!0,r!==s&&(r=s,c(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:T,dispose:P,releaseStatesOfGeometry:E,releaseStatesOfProgram:b,initAttributes:_,enableAttribute:m,disableUnusedAttributes:x}}function Km(n,e,t){let i;function s(c){i=c}function r(c,h){n.drawArrays(i,c,h),t.update(h,i,1)}function a(c,h,u){u!==0&&(n.drawArraysInstanced(i,c,h,u),t.update(h,i,u))}function o(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];t.update(f,i,1)}function l(c,h,u,d){if(u===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)a(c[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(i,c,0,h,0,d,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_]*d[_];t.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Jm(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const b=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(b.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(b){return!(b!==an&&i.convert(b)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(b){const C=b===ds&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(b!==Cn&&i.convert(b)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&b!==wn&&!C)}function l(b){if(b==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";b="mediump"}return b==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=t.logarithmicDepthBuffer===!0,d=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),x=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),M=n.getParameter(n.MAX_VARYING_VECTORS),v=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),P=g>0,E=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:x,maxVaryings:M,maxFragmentUniforms:v,vertexTextures:P,maxSamples:E}}function jm(n){const e=this;let t=null,i=0,s=!1,r=!1;const a=new ei,o=new Fe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||i!==0||s;return s=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,_=u.clipIntersection,m=u.clipShadows,p=n.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{const x=r?0:i,M=x*4;let v=p.clippingState||null;l.value=v,v=h(g,d,M,f);for(let P=0;P!==M;++P)v[P]=t[P];p.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,d,f,g){const _=u!==null?u.length:0;let m=null;if(_!==0){if(m=l.value,g!==!0||m===null){const p=f+_*4,x=d.matrixWorldInverse;o.getNormalMatrix(x),(m===null||m.length<p)&&(m=new Float32Array(p));for(let M=0,v=f;M!==_;++M,v+=4)a.copy(u[M]).applyMatrix4(x,o),a.normal.toArray(m,v),m[v+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}function Qm(n){let e=new WeakMap;function t(a,o){return o===ya?a.mapping=Fi:o===Ma&&(a.mapping=Oi),a}function i(a){if(a&&a.isTexture){const o=a.mapping;if(o===ya||o===Ma)if(e.has(a)){const l=e.get(a).texture;return t(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new yd(l.height);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}const Ri=4,Ll=[.125,.215,.35,.446,.526,.582],ri=20,Qr=new ah,Dl=new $e;let ea=null,ta=0,na=0,ia=!1;const ti=(1+Math.sqrt(5))/2,Ai=1/ti,Nl=[new L(-ti,Ai,0),new L(ti,Ai,0),new L(-Ai,0,ti),new L(Ai,0,ti),new L(0,ti,-Ai),new L(0,ti,Ai),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],eg=new L;class Ul{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,s=100,r={}){const{size:a=256,position:o=eg}=r;ea=this._renderer.getRenderTarget(),ta=this._renderer.getActiveCubeFace(),na=this._renderer.getActiveMipmapLevel(),ia=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Bl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ol(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(ea,ta,na),this._renderer.xr.enabled=ia,e.scissorTest=!1,Xs(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Fi||e.mapping===Oi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),ea=this._renderer.getRenderTarget(),ta=this._renderer.getActiveCubeFace(),na=this._renderer.getActiveMipmapLevel(),ia=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:rn,minFilter:rn,generateMipmaps:!1,type:ds,format:an,colorSpace:Bi,depthBuffer:!1},s=Fl(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Fl(e,t,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=tg(r)),this._blurMaterial=ng(r,e,t)}return s}_compileMaterial(e){const t=new st(this._lodPlanes[0],e);this._renderer.compile(t,Qr)}_sceneToCubeUV(e,t,i,s,r){const l=new $t(90,1,t,i),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(Dl),u.toneMapping=zn,u.autoClear=!1;const g=new si({name:"PMREM.Background",side:Ft,depthWrite:!1,depthTest:!1}),_=new st(new nn,g);let m=!1;const p=e.background;p?p.isColor&&(g.color.copy(p),e.background=null,m=!0):(g.color.copy(Dl),m=!0);for(let x=0;x<6;x++){const M=x%3;M===0?(l.up.set(0,c[x],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[x],r.y,r.z)):M===1?(l.up.set(0,0,c[x]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[x],r.z)):(l.up.set(0,c[x],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[x]));const v=this._cubeSize;Xs(s,M*v,x>2?v:0,v,v),u.setRenderTarget(s),m&&u.render(_,l),u.render(e,l)}_.geometry.dispose(),_.material.dispose(),u.toneMapping=f,u.autoClear=d,e.background=p}_textureToCubeUV(e,t){const i=this._renderer,s=e.mapping===Fi||e.mapping===Oi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Bl()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ol());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new st(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;const l=this._cubeSize;Xs(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,Qr)}_applyPMREM(e){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Nl[(s-r-1)%Nl.length];this._blur(e,r-1,r,a,o)}t.autoClear=i}_blur(e,t,i,s,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new st(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*ri-1),_=r/g,m=isFinite(r)?1+Math.floor(h*_):ri;m>ri&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ri}`);const p=[];let x=0;for(let b=0;b<ri;++b){const C=b/_,T=Math.exp(-C*C/2);p.push(T),b===0?x+=T:b<m&&(x+=2*T)}for(let b=0;b<p.length;b++)p[b]=p[b]/x;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:M}=this;d.dTheta.value=g,d.mipInt.value=M-i;const v=this._sizeLods[s],P=3*v*(s>M-Ri?s-M+Ri:0),E=4*(this._cubeSize-v);Xs(t,P,E,3*v,2*v),l.setRenderTarget(t),l.render(u,Qr)}}function tg(n){const e=[],t=[],i=[];let s=n;const r=n-Ri+1+Ll.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);t.push(o);let l=1/o;a>n-Ri?l=Ll[a-n+Ri-1]:a===0&&(l=0),i.push(l);const c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,_=3,m=2,p=1,x=new Float32Array(_*g*f),M=new Float32Array(m*g*f),v=new Float32Array(p*g*f);for(let E=0;E<f;E++){const b=E%3*2/3-1,C=E>2?0:-1,T=[b,C,0,b+2/3,C,0,b+2/3,C+1,0,b,C,0,b+2/3,C+1,0,b,C+1,0];x.set(T,_*g*E),M.set(d,m*g*E);const y=[E,E,E,E,E,E];v.set(y,p*g*E)}const P=new kt;P.setAttribute("position",new dn(x,_)),P.setAttribute("uv",new dn(M,m)),P.setAttribute("faceIndex",new dn(v,p)),e.push(P),s>Ri&&s--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function Fl(n,e,t){const i=new ci(n,e,t);return i.texture.mapping=fr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Xs(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function ng(n,e,t){const i=new Float32Array(ri),s=new L(0,1,0);return new Wn({name:"SphericalGaussianBlur",defines:{n:ri,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Io(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function Ol(){return new Wn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Io(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function Bl(){return new Wn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Io(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function Io(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function ig(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){const l=o.mapping,c=l===ya||l===Ma,h=l===Fi||l===Oi;if(c||h){let u=e.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new Ul(n)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return c&&f&&f.height>0||h&&f&&s(f)?(t===null&&(t=new Ul(n)),u=c?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function sg(n){const e={};function t(i){if(e[i]!==void 0)return e[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const s=t(i);return s===null&&nr("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function rg(n,e,t,i){const s={},r=new WeakMap;function a(u){const d=u.target;d.index!==null&&e.remove(d.index);for(const g in d.attributes)e.remove(d.attributes[g]);d.removeEventListener("dispose",a),delete s[d.id];const f=r.get(d);f&&(e.remove(f),r.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function l(u){const d=u.attributes;for(const f in d)e.update(d[f],n.ARRAY_BUFFER)}function c(u){const d=[],f=u.index,g=u.attributes.position;let _=0;if(f!==null){const x=f.array;_=f.version;for(let M=0,v=x.length;M<v;M+=3){const P=x[M+0],E=x[M+1],b=x[M+2];d.push(P,E,E,b,b,P)}}else if(g!==void 0){const x=g.array;_=g.version;for(let M=0,v=x.length/3-1;M<v;M+=3){const P=M+0,E=M+1,b=M+2;d.push(P,E,E,b,b,P)}}else return;const m=new(Hc(d)?Xc:Wc)(d,1);m.version=_;const p=r.get(u);p&&e.remove(p),r.set(u,m)}function h(u){const d=r.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function ag(n,e,t){let i;function s(d){i=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){n.drawElements(i,f,r,d*a),t.update(f,i,1)}function c(d,f,g){g!==0&&(n.drawElementsInstanced(i,f,r,d*a,g),t.update(f,i,g))}function h(d,f,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];t.update(m,i,1)}function u(d,f,g,_){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)c(d[p]/a,f[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(i,f,0,r,d,0,_,0,g);let p=0;for(let x=0;x<g;x++)p+=f[x]*_[x];t.update(p,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function og(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function lg(n,e,t){const i=new WeakMap,s=new ft;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=i.get(o);if(d===void 0||d.count!==u){let T=function(){b.dispose(),i.delete(o),o.removeEventListener("dispose",T)};d!==void 0&&d.texture.dispose();const f=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],x=o.morphAttributes.color||[];let M=0;f===!0&&(M=1),g===!0&&(M=2),_===!0&&(M=3);let v=o.attributes.position.count*M,P=1;v>e.maxTextureSize&&(P=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);const E=new Float32Array(v*P*4*u),b=new zc(E,v,P,u);b.type=wn,b.needsUpdate=!0;const C=M*4;for(let y=0;y<u;y++){const R=m[y],B=p[y],O=x[y],z=v*P*4*y;for(let $=0;$<R.count;$++){const k=$*C;f===!0&&(s.fromBufferAttribute(R,$),E[z+k+0]=s.x,E[z+k+1]=s.y,E[z+k+2]=s.z,E[z+k+3]=0),g===!0&&(s.fromBufferAttribute(B,$),E[z+k+4]=s.x,E[z+k+5]=s.y,E[z+k+6]=s.z,E[z+k+7]=0),_===!0&&(s.fromBufferAttribute(O,$),E[z+k+8]=s.x,E[z+k+9]=s.y,E[z+k+10]=s.z,E[z+k+11]=O.itemSize===4?s.w:1)}}d={count:u,texture:b,size:new ae(v,P)},i.set(o,d),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];const g=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function cg(n,e,t,i){let s=new WeakMap;function r(l){const c=i.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}const lh=new It,Gl=new Zc(1,1),ch=new zc,hh=new id,uh=new Yc,Hl=[],zl=[],kl=new Float32Array(16),Vl=new Float32Array(9),Wl=new Float32Array(4);function Vi(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let r=Hl[s];if(r===void 0&&(r=new Float32Array(s),Hl[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function _t(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function vt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function mr(n,e){let t=zl[e];t===void 0&&(t=new Int32Array(e),zl[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function hg(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function ug(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;n.uniform2fv(this.addr,e),vt(t,e)}}function dg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(_t(t,e))return;n.uniform3fv(this.addr,e),vt(t,e)}}function fg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;n.uniform4fv(this.addr,e),vt(t,e)}}function pg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(_t(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),vt(t,e)}else{if(_t(t,i))return;Wl.set(i),n.uniformMatrix2fv(this.addr,!1,Wl),vt(t,i)}}function mg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(_t(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),vt(t,e)}else{if(_t(t,i))return;Vl.set(i),n.uniformMatrix3fv(this.addr,!1,Vl),vt(t,i)}}function gg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(_t(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),vt(t,e)}else{if(_t(t,i))return;kl.set(i),n.uniformMatrix4fv(this.addr,!1,kl),vt(t,i)}}function _g(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function vg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;n.uniform2iv(this.addr,e),vt(t,e)}}function Sg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(_t(t,e))return;n.uniform3iv(this.addr,e),vt(t,e)}}function yg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;n.uniform4iv(this.addr,e),vt(t,e)}}function Mg(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function xg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;n.uniform2uiv(this.addr,e),vt(t,e)}}function Eg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(_t(t,e))return;n.uniform3uiv(this.addr,e),vt(t,e)}}function Tg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;n.uniform4uiv(this.addr,e),vt(t,e)}}function wg(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(Gl.compareFunction=Gc,r=Gl):r=lh,t.setTexture2D(e||r,s)}function Ag(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||hh,s)}function bg(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||uh,s)}function Cg(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||ch,s)}function Rg(n){switch(n){case 5126:return hg;case 35664:return ug;case 35665:return dg;case 35666:return fg;case 35674:return pg;case 35675:return mg;case 35676:return gg;case 5124:case 35670:return _g;case 35667:case 35671:return vg;case 35668:case 35672:return Sg;case 35669:case 35673:return yg;case 5125:return Mg;case 36294:return xg;case 36295:return Eg;case 36296:return Tg;case 35678:case 36198:case 36298:case 36306:case 35682:return wg;case 35679:case 36299:case 36307:return Ag;case 35680:case 36300:case 36308:case 36293:return bg;case 36289:case 36303:case 36311:case 36292:return Cg}}function Pg(n,e){n.uniform1fv(this.addr,e)}function Ig(n,e){const t=Vi(e,this.size,2);n.uniform2fv(this.addr,t)}function Lg(n,e){const t=Vi(e,this.size,3);n.uniform3fv(this.addr,t)}function Dg(n,e){const t=Vi(e,this.size,4);n.uniform4fv(this.addr,t)}function Ng(n,e){const t=Vi(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Ug(n,e){const t=Vi(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Fg(n,e){const t=Vi(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Og(n,e){n.uniform1iv(this.addr,e)}function Bg(n,e){n.uniform2iv(this.addr,e)}function Gg(n,e){n.uniform3iv(this.addr,e)}function Hg(n,e){n.uniform4iv(this.addr,e)}function zg(n,e){n.uniform1uiv(this.addr,e)}function kg(n,e){n.uniform2uiv(this.addr,e)}function Vg(n,e){n.uniform3uiv(this.addr,e)}function Wg(n,e){n.uniform4uiv(this.addr,e)}function Xg(n,e,t){const i=this.cache,s=e.length,r=mr(t,s);_t(i,r)||(n.uniform1iv(this.addr,r),vt(i,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||lh,r[a])}function qg(n,e,t){const i=this.cache,s=e.length,r=mr(t,s);_t(i,r)||(n.uniform1iv(this.addr,r),vt(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||hh,r[a])}function $g(n,e,t){const i=this.cache,s=e.length,r=mr(t,s);_t(i,r)||(n.uniform1iv(this.addr,r),vt(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||uh,r[a])}function Yg(n,e,t){const i=this.cache,s=e.length,r=mr(t,s);_t(i,r)||(n.uniform1iv(this.addr,r),vt(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||ch,r[a])}function Zg(n){switch(n){case 5126:return Pg;case 35664:return Ig;case 35665:return Lg;case 35666:return Dg;case 35674:return Ng;case 35675:return Ug;case 35676:return Fg;case 5124:case 35670:return Og;case 35667:case 35671:return Bg;case 35668:case 35672:return Gg;case 35669:case 35673:return Hg;case 5125:return zg;case 36294:return kg;case 36295:return Vg;case 36296:return Wg;case 35678:case 36198:case 36298:case 36306:case 35682:return Xg;case 35679:case 36299:case 36307:return qg;case 35680:case 36300:case 36308:case 36293:return $g;case 36289:case 36303:case 36311:case 36292:return Yg}}class Kg{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Rg(t.type)}}class Jg{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Zg(t.type)}}class jg{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],i)}}}const sa=/(\w+)(\])?(\[|\.)?/g;function Xl(n,e){n.seq.push(e),n.map[e.id]=e}function Qg(n,e,t){const i=n.name,s=i.length;for(sa.lastIndex=0;;){const r=sa.exec(i),a=sa.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Xl(t,c===void 0?new Kg(o,n,e):new Jg(o,n,e));break}else{let u=t.map[o];u===void 0&&(u=new jg(o),Xl(t,u)),t=u}}}class ir{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);Qg(r,a,this)}}setValue(e,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&i.push(a)}return i}}function ql(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const e0=37297;let t0=0;function n0(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}const $l=new Fe;function i0(n){Ze._getMatrix($l,Ze.workingColorSpace,n);const e=`mat3( ${$l.elements.map(t=>t.toFixed(4))} )`;switch(Ze.getTransfer(n)){case or:return[e,"LinearTransferOETF"];case nt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Yl(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),s=n.getShaderInfoLog(e).trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+n0(n.getShaderSource(e),a)}else return s}function s0(n,e){const t=i0(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function r0(n,e){let t;switch(e){case Pu:t="Linear";break;case Iu:t="Reinhard";break;case Lu:t="Cineon";break;case Ac:t="ACESFilmic";break;case Nu:t="AgX";break;case Uu:t="Neutral";break;case Du:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const qs=new L;function a0(){Ze.getLuminanceCoefficients(qs);const n=qs.x.toFixed(4),e=qs.y.toFixed(4),t=qs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function o0(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ji).join(`
`)}function l0(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function c0(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(e,s),a=r.name;let o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function ji(n){return n!==""}function Zl(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Kl(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const h0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Qa(n){return n.replace(h0,d0)}const u0=new Map;function d0(n,e){let t=Be[e];if(t===void 0){const i=u0.get(e);if(i!==void 0)t=Be[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Qa(t)}const f0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Jl(n){return n.replace(f0,p0)}function p0(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function jl(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function m0(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Ec?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===Tc?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===xn&&(e="SHADOWMAP_TYPE_VSM"),e}function g0(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Fi:case Oi:e="ENVMAP_TYPE_CUBE";break;case fr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function _0(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Oi:e="ENVMAP_MODE_REFRACTION";break}return e}function v0(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case wc:e="ENVMAP_BLENDING_MULTIPLY";break;case Cu:e="ENVMAP_BLENDING_MIX";break;case Ru:e="ENVMAP_BLENDING_ADD";break}return e}function S0(n){const e=n.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function y0(n,e,t,i){const s=n.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=m0(t),c=g0(t),h=_0(t),u=v0(t),d=S0(t),f=o0(t),g=l0(r),_=s.createProgram();let m,p,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ji).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ji).join(`
`),p.length>0&&(p+=`
`)):(m=[jl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ji).join(`
`),p=[jl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==zn?"#define TONE_MAPPING":"",t.toneMapping!==zn?Be.tonemapping_pars_fragment:"",t.toneMapping!==zn?r0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Be.colorspace_pars_fragment,s0("linearToOutputTexel",t.outputColorSpace),a0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ji).join(`
`)),a=Qa(a),a=Zl(a,t),a=Kl(a,t),o=Qa(o),o=Zl(o,t),o=Kl(o,t),a=Jl(a),o=Jl(o),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===nl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===nl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const M=x+m+a,v=x+p+o,P=ql(s,s.VERTEX_SHADER,M),E=ql(s,s.FRAGMENT_SHADER,v);s.attachShader(_,P),s.attachShader(_,E),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function b(R){if(n.debug.checkShaderErrors){const B=s.getProgramInfoLog(_).trim(),O=s.getShaderInfoLog(P).trim(),z=s.getShaderInfoLog(E).trim();let $=!0,k=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if($=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,_,P,E);else{const te=Yl(s,P,"vertex"),V=Yl(s,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+B+`
`+te+`
`+V)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):(O===""||z==="")&&(k=!1);k&&(R.diagnostics={runnable:$,programLog:B,vertexShader:{log:O,prefix:m},fragmentShader:{log:z,prefix:p}})}s.deleteShader(P),s.deleteShader(E),C=new ir(s,_),T=c0(s,_)}let C;this.getUniforms=function(){return C===void 0&&b(this),C};let T;this.getAttributes=function(){return T===void 0&&b(this),T};let y=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(_,e0)),y},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=t0++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=P,this.fragmentShader=E,this}let M0=0;class x0{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new E0(e),t.set(e,i)),i}}class E0{constructor(e){this.id=M0++,this.code=e,this.usedTimes=0}}function T0(n,e,t,i,s,r,a){const o=new vo,l=new x0,c=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(T){return c.add(T),T===0?"uv":`uv${T}`}function m(T,y,R,B,O){const z=B.fog,$=O.geometry,k=T.isMeshStandardMaterial?B.environment:null,te=(T.isMeshStandardMaterial?t:e).get(T.envMap||k),V=te&&te.mapping===fr?te.image.height:null,oe=g[T.type];T.precision!==null&&(f=s.getMaxPrecision(T.precision),f!==T.precision&&console.warn("THREE.WebGLProgram.getParameters:",T.precision,"not supported, using",f,"instead."));const me=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,xe=me!==void 0?me.length:0;let Ne=0;$.morphAttributes.position!==void 0&&(Ne=1),$.morphAttributes.normal!==void 0&&(Ne=2),$.morphAttributes.color!==void 0&&(Ne=3);let Je,J,se,ye;if(oe){const et=hn[oe];Je=et.vertexShader,J=et.fragmentShader}else Je=T.vertexShader,J=T.fragmentShader,l.update(T),se=l.getVertexShaderID(T),ye=l.getFragmentShaderID(T);const he=n.getRenderTarget(),be=n.state.buffers.depth.getReversed(),Xe=O.isInstancedMesh===!0,Ce=O.isBatchedMesh===!0,Ke=!!T.map,tt=!!T.matcap,ke=!!te,I=!!T.aoMap,ht=!!T.lightMap,j=!!T.bumpMap,ee=!!T.normalMap,Y=!!T.displacementMap,le=!!T.emissiveMap,Z=!!T.metalnessMap,A=!!T.roughnessMap,S=T.anisotropy>0,U=T.clearcoat>0,W=T.dispersion>0,K=T.iridescence>0,q=T.sheen>0,Ee=T.transmission>0,re=S&&!!T.anisotropyMap,ge=U&&!!T.clearcoatMap,Ve=U&&!!T.clearcoatNormalMap,ie=U&&!!T.clearcoatRoughnessMap,ve=K&&!!T.iridescenceMap,Re=K&&!!T.iridescenceThicknessMap,Ie=q&&!!T.sheenColorMap,_e=q&&!!T.sheenRoughnessMap,We=!!T.specularMap,Oe=!!T.specularColorMap,it=!!T.specularIntensityMap,D=Ee&&!!T.transmissionMap,de=Ee&&!!T.thicknessMap,X=!!T.gradientMap,Q=!!T.alphaMap,pe=T.alphaTest>0,fe=!!T.alphaHash,Ue=!!T.extensions;let ut=zn;T.toneMapped&&(he===null||he.isXRRenderTarget===!0)&&(ut=n.toneMapping);const xt={shaderID:oe,shaderType:T.type,shaderName:T.name,vertexShader:Je,fragmentShader:J,defines:T.defines,customVertexShaderID:se,customFragmentShaderID:ye,isRawShaderMaterial:T.isRawShaderMaterial===!0,glslVersion:T.glslVersion,precision:f,batching:Ce,batchingColor:Ce&&O._colorsTexture!==null,instancing:Xe,instancingColor:Xe&&O.instanceColor!==null,instancingMorph:Xe&&O.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:he===null?n.outputColorSpace:he.isXRRenderTarget===!0?he.texture.colorSpace:Bi,alphaToCoverage:!!T.alphaToCoverage,map:Ke,matcap:tt,envMap:ke,envMapMode:ke&&te.mapping,envMapCubeUVHeight:V,aoMap:I,lightMap:ht,bumpMap:j,normalMap:ee,displacementMap:d&&Y,emissiveMap:le,normalMapObjectSpace:ee&&T.normalMapType===Gu,normalMapTangentSpace:ee&&T.normalMapType===Bc,metalnessMap:Z,roughnessMap:A,anisotropy:S,anisotropyMap:re,clearcoat:U,clearcoatMap:ge,clearcoatNormalMap:Ve,clearcoatRoughnessMap:ie,dispersion:W,iridescence:K,iridescenceMap:ve,iridescenceThicknessMap:Re,sheen:q,sheenColorMap:Ie,sheenRoughnessMap:_e,specularMap:We,specularColorMap:Oe,specularIntensityMap:it,transmission:Ee,transmissionMap:D,thicknessMap:de,gradientMap:X,opaque:T.transparent===!1&&T.blending===Ii&&T.alphaToCoverage===!1,alphaMap:Q,alphaTest:pe,alphaHash:fe,combine:T.combine,mapUv:Ke&&_(T.map.channel),aoMapUv:I&&_(T.aoMap.channel),lightMapUv:ht&&_(T.lightMap.channel),bumpMapUv:j&&_(T.bumpMap.channel),normalMapUv:ee&&_(T.normalMap.channel),displacementMapUv:Y&&_(T.displacementMap.channel),emissiveMapUv:le&&_(T.emissiveMap.channel),metalnessMapUv:Z&&_(T.metalnessMap.channel),roughnessMapUv:A&&_(T.roughnessMap.channel),anisotropyMapUv:re&&_(T.anisotropyMap.channel),clearcoatMapUv:ge&&_(T.clearcoatMap.channel),clearcoatNormalMapUv:Ve&&_(T.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ie&&_(T.clearcoatRoughnessMap.channel),iridescenceMapUv:ve&&_(T.iridescenceMap.channel),iridescenceThicknessMapUv:Re&&_(T.iridescenceThicknessMap.channel),sheenColorMapUv:Ie&&_(T.sheenColorMap.channel),sheenRoughnessMapUv:_e&&_(T.sheenRoughnessMap.channel),specularMapUv:We&&_(T.specularMap.channel),specularColorMapUv:Oe&&_(T.specularColorMap.channel),specularIntensityMapUv:it&&_(T.specularIntensityMap.channel),transmissionMapUv:D&&_(T.transmissionMap.channel),thicknessMapUv:de&&_(T.thicknessMap.channel),alphaMapUv:Q&&_(T.alphaMap.channel),vertexTangents:!!$.attributes.tangent&&(ee||S),vertexColors:T.vertexColors,vertexAlphas:T.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!$.attributes.uv&&(Ke||Q),fog:!!z,useFog:T.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:T.flatShading===!0,sizeAttenuation:T.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:be,skinning:O.isSkinnedMesh===!0,morphTargets:$.morphAttributes.position!==void 0,morphNormals:$.morphAttributes.normal!==void 0,morphColors:$.morphAttributes.color!==void 0,morphTargetsCount:xe,morphTextureStride:Ne,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:T.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:ut,decodeVideoTexture:Ke&&T.map.isVideoTexture===!0&&Ze.getTransfer(T.map.colorSpace)===nt,decodeVideoTextureEmissive:le&&T.emissiveMap.isVideoTexture===!0&&Ze.getTransfer(T.emissiveMap.colorSpace)===nt,premultipliedAlpha:T.premultipliedAlpha,doubleSided:T.side===Tn,flipSided:T.side===Ft,useDepthPacking:T.depthPacking>=0,depthPacking:T.depthPacking||0,index0AttributeName:T.index0AttributeName,extensionClipCullDistance:Ue&&T.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ue&&T.extensions.multiDraw===!0||Ce)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:T.customProgramCacheKey()};return xt.vertexUv1s=c.has(1),xt.vertexUv2s=c.has(2),xt.vertexUv3s=c.has(3),c.clear(),xt}function p(T){const y=[];if(T.shaderID?y.push(T.shaderID):(y.push(T.customVertexShaderID),y.push(T.customFragmentShaderID)),T.defines!==void 0)for(const R in T.defines)y.push(R),y.push(T.defines[R]);return T.isRawShaderMaterial===!1&&(x(y,T),M(y,T),y.push(n.outputColorSpace)),y.push(T.customProgramCacheKey),y.join()}function x(T,y){T.push(y.precision),T.push(y.outputColorSpace),T.push(y.envMapMode),T.push(y.envMapCubeUVHeight),T.push(y.mapUv),T.push(y.alphaMapUv),T.push(y.lightMapUv),T.push(y.aoMapUv),T.push(y.bumpMapUv),T.push(y.normalMapUv),T.push(y.displacementMapUv),T.push(y.emissiveMapUv),T.push(y.metalnessMapUv),T.push(y.roughnessMapUv),T.push(y.anisotropyMapUv),T.push(y.clearcoatMapUv),T.push(y.clearcoatNormalMapUv),T.push(y.clearcoatRoughnessMapUv),T.push(y.iridescenceMapUv),T.push(y.iridescenceThicknessMapUv),T.push(y.sheenColorMapUv),T.push(y.sheenRoughnessMapUv),T.push(y.specularMapUv),T.push(y.specularColorMapUv),T.push(y.specularIntensityMapUv),T.push(y.transmissionMapUv),T.push(y.thicknessMapUv),T.push(y.combine),T.push(y.fogExp2),T.push(y.sizeAttenuation),T.push(y.morphTargetsCount),T.push(y.morphAttributeCount),T.push(y.numDirLights),T.push(y.numPointLights),T.push(y.numSpotLights),T.push(y.numSpotLightMaps),T.push(y.numHemiLights),T.push(y.numRectAreaLights),T.push(y.numDirLightShadows),T.push(y.numPointLightShadows),T.push(y.numSpotLightShadows),T.push(y.numSpotLightShadowsWithMaps),T.push(y.numLightProbes),T.push(y.shadowMapType),T.push(y.toneMapping),T.push(y.numClippingPlanes),T.push(y.numClipIntersection),T.push(y.depthPacking)}function M(T,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),T.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reverseDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),T.push(o.mask)}function v(T){const y=g[T.type];let R;if(y){const B=hn[y];R=gd.clone(B.uniforms)}else R=T.uniforms;return R}function P(T,y){let R;for(let B=0,O=h.length;B<O;B++){const z=h[B];if(z.cacheKey===y){R=z,++R.usedTimes;break}}return R===void 0&&(R=new y0(n,y,T,r),h.push(R)),R}function E(T){if(--T.usedTimes===0){const y=h.indexOf(T);h[y]=h[h.length-1],h.pop(),T.destroy()}}function b(T){l.remove(T)}function C(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:v,acquireProgram:P,releaseProgram:E,releaseShaderCache:b,programs:h,dispose:C}}function w0(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function A0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Ql(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function ec(){const n=[];let e=0;const t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(u,d,f,g,_,m){let p=n[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:_,group:m},n[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=_,p.group=m),e++,p}function o(u,d,f,g,_,m){const p=a(u,d,f,g,_,m);f.transmission>0?i.push(p):f.transparent===!0?s.push(p):t.push(p)}function l(u,d,f,g,_,m){const p=a(u,d,f,g,_,m);f.transmission>0?i.unshift(p):f.transparent===!0?s.unshift(p):t.unshift(p)}function c(u,d){t.length>1&&t.sort(u||A0),i.length>1&&i.sort(d||Ql),s.length>1&&s.sort(d||Ql)}function h(){for(let u=e,d=n.length;u<d;u++){const f=n[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function b0(){let n=new WeakMap;function e(i,s){const r=n.get(i);let a;return r===void 0?(a=new ec,n.set(i,[a])):s>=r.length?(a=new ec,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function C0(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new L,color:new $e};break;case"SpotLight":t={position:new L,direction:new L,color:new $e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new L,color:new $e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new L,skyColor:new $e,groundColor:new $e};break;case"RectAreaLight":t={color:new $e,position:new L,halfWidth:new L,halfHeight:new L};break}return n[e.id]=t,t}}}function R0(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ae};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ae};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ae,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let P0=0;function I0(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function L0(n){const e=new C0,t=R0(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new L);const s=new L,r=new at,a=new at;function o(c){let h=0,u=0,d=0;for(let T=0;T<9;T++)i.probe[T].set(0,0,0);let f=0,g=0,_=0,m=0,p=0,x=0,M=0,v=0,P=0,E=0,b=0;c.sort(I0);for(let T=0,y=c.length;T<y;T++){const R=c[T],B=R.color,O=R.intensity,z=R.distance,$=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)h+=B.r*O,u+=B.g*O,d+=B.b*O;else if(R.isLightProbe){for(let k=0;k<9;k++)i.probe[k].addScaledVector(R.sh.coefficients[k],O);b++}else if(R.isDirectionalLight){const k=e.get(R);if(k.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){const te=R.shadow,V=t.get(R);V.shadowIntensity=te.intensity,V.shadowBias=te.bias,V.shadowNormalBias=te.normalBias,V.shadowRadius=te.radius,V.shadowMapSize=te.mapSize,i.directionalShadow[f]=V,i.directionalShadowMap[f]=$,i.directionalShadowMatrix[f]=R.shadow.matrix,x++}i.directional[f]=k,f++}else if(R.isSpotLight){const k=e.get(R);k.position.setFromMatrixPosition(R.matrixWorld),k.color.copy(B).multiplyScalar(O),k.distance=z,k.coneCos=Math.cos(R.angle),k.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),k.decay=R.decay,i.spot[_]=k;const te=R.shadow;if(R.map&&(i.spotLightMap[P]=R.map,P++,te.updateMatrices(R),R.castShadow&&E++),i.spotLightMatrix[_]=te.matrix,R.castShadow){const V=t.get(R);V.shadowIntensity=te.intensity,V.shadowBias=te.bias,V.shadowNormalBias=te.normalBias,V.shadowRadius=te.radius,V.shadowMapSize=te.mapSize,i.spotShadow[_]=V,i.spotShadowMap[_]=$,v++}_++}else if(R.isRectAreaLight){const k=e.get(R);k.color.copy(B).multiplyScalar(O),k.halfWidth.set(R.width*.5,0,0),k.halfHeight.set(0,R.height*.5,0),i.rectArea[m]=k,m++}else if(R.isPointLight){const k=e.get(R);if(k.color.copy(R.color).multiplyScalar(R.intensity),k.distance=R.distance,k.decay=R.decay,R.castShadow){const te=R.shadow,V=t.get(R);V.shadowIntensity=te.intensity,V.shadowBias=te.bias,V.shadowNormalBias=te.normalBias,V.shadowRadius=te.radius,V.shadowMapSize=te.mapSize,V.shadowCameraNear=te.camera.near,V.shadowCameraFar=te.camera.far,i.pointShadow[g]=V,i.pointShadowMap[g]=$,i.pointShadowMatrix[g]=R.shadow.matrix,M++}i.point[g]=k,g++}else if(R.isHemisphereLight){const k=e.get(R);k.skyColor.copy(R.color).multiplyScalar(O),k.groundColor.copy(R.groundColor).multiplyScalar(O),i.hemi[p]=k,p++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ce.LTC_FLOAT_1,i.rectAreaLTC2=ce.LTC_FLOAT_2):(i.rectAreaLTC1=ce.LTC_HALF_1,i.rectAreaLTC2=ce.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;const C=i.hash;(C.directionalLength!==f||C.pointLength!==g||C.spotLength!==_||C.rectAreaLength!==m||C.hemiLength!==p||C.numDirectionalShadows!==x||C.numPointShadows!==M||C.numSpotShadows!==v||C.numSpotMaps!==P||C.numLightProbes!==b)&&(i.directional.length=f,i.spot.length=_,i.rectArea.length=m,i.point.length=g,i.hemi.length=p,i.directionalShadow.length=x,i.directionalShadowMap.length=x,i.pointShadow.length=M,i.pointShadowMap.length=M,i.spotShadow.length=v,i.spotShadowMap.length=v,i.directionalShadowMatrix.length=x,i.pointShadowMatrix.length=M,i.spotLightMatrix.length=v+P-E,i.spotLightMap.length=P,i.numSpotLightShadowsWithMaps=E,i.numLightProbes=b,C.directionalLength=f,C.pointLength=g,C.spotLength=_,C.rectAreaLength=m,C.hemiLength=p,C.numDirectionalShadows=x,C.numPointShadows=M,C.numSpotShadows=v,C.numSpotMaps=P,C.numLightProbes=b,i.version=P0++)}function l(c,h){let u=0,d=0,f=0,g=0,_=0;const m=h.matrixWorldInverse;for(let p=0,x=c.length;p<x;p++){const M=c[p];if(M.isDirectionalLight){const v=i.directional[u];v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),u++}else if(M.isSpotLight){const v=i.spot[f];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),f++}else if(M.isRectAreaLight){const v=i.rectArea[g];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),a.identity(),r.copy(M.matrixWorld),r.premultiply(m),a.extractRotation(r),v.halfWidth.set(M.width*.5,0,0),v.halfHeight.set(0,M.height*.5,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),g++}else if(M.isPointLight){const v=i.point[d];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),d++}else if(M.isHemisphereLight){const v=i.hemi[_];v.direction.setFromMatrixPosition(M.matrixWorld),v.direction.transformDirection(m),_++}}}return{setup:o,setupView:l,state:i}}function tc(n){const e=new L0(n),t=[],i=[];function s(h){c.camera=h,t.length=0,i.length=0}function r(h){t.push(h)}function a(h){i.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}const c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function D0(n){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new tc(n),e.set(s,[o])):r>=a.length?(o=new tc(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}const N0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,U0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function F0(n,e,t){let i=new So;const s=new ae,r=new ae,a=new ft,o=new sf({depthPacking:Bu}),l=new rf,c={},h=t.maxTextureSize,u={[Vn]:Ft,[Ft]:Vn,[Tn]:Tn},d=new Wn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ae},radius:{value:4}},vertexShader:N0,fragmentShader:U0}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new kt;g.setAttribute("position",new dn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new st(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ec;let p=this.type;this.render=function(E,b,C){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;const T=n.getRenderTarget(),y=n.getActiveCubeFace(),R=n.getActiveMipmapLevel(),B=n.state;B.setBlending(Hn),B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const O=p!==xn&&this.type===xn,z=p===xn&&this.type!==xn;for(let $=0,k=E.length;$<k;$++){const te=E[$],V=te.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",te,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);const oe=V.getFrameExtents();if(s.multiply(oe),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/oe.x),s.x=r.x*oe.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/oe.y),s.y=r.y*oe.y,V.mapSize.y=r.y)),V.map===null||O===!0||z===!0){const xe=this.type!==xn?{minFilter:on,magFilter:on}:{};V.map!==null&&V.map.dispose(),V.map=new ci(s.x,s.y,xe),V.map.texture.name=te.name+".shadowMap",V.camera.updateProjectionMatrix()}n.setRenderTarget(V.map),n.clear();const me=V.getViewportCount();for(let xe=0;xe<me;xe++){const Ne=V.getViewport(xe);a.set(r.x*Ne.x,r.y*Ne.y,r.x*Ne.z,r.y*Ne.w),B.viewport(a),V.updateMatrices(te,xe),i=V.getFrustum(),v(b,C,V.camera,te,this.type)}V.isPointLightShadow!==!0&&this.type===xn&&x(V,C),V.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(T,y,R)};function x(E,b){const C=e.update(_);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new ci(s.x,s.y)),d.uniforms.shadow_pass.value=E.map.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(b,null,C,d,_,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(b,null,C,f,_,null)}function M(E,b,C,T){let y=null;const R=C.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(R!==void 0)y=R;else if(y=C.isPointLight===!0?l:o,n.localClippingEnabled&&b.clipShadows===!0&&Array.isArray(b.clippingPlanes)&&b.clippingPlanes.length!==0||b.displacementMap&&b.displacementScale!==0||b.alphaMap&&b.alphaTest>0||b.map&&b.alphaTest>0){const B=y.uuid,O=b.uuid;let z=c[B];z===void 0&&(z={},c[B]=z);let $=z[O];$===void 0&&($=y.clone(),z[O]=$,b.addEventListener("dispose",P)),y=$}if(y.visible=b.visible,y.wireframe=b.wireframe,T===xn?y.side=b.shadowSide!==null?b.shadowSide:b.side:y.side=b.shadowSide!==null?b.shadowSide:u[b.side],y.alphaMap=b.alphaMap,y.alphaTest=b.alphaTest,y.map=b.map,y.clipShadows=b.clipShadows,y.clippingPlanes=b.clippingPlanes,y.clipIntersection=b.clipIntersection,y.displacementMap=b.displacementMap,y.displacementScale=b.displacementScale,y.displacementBias=b.displacementBias,y.wireframeLinewidth=b.wireframeLinewidth,y.linewidth=b.linewidth,C.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const B=n.properties.get(y);B.light=C}return y}function v(E,b,C,T,y){if(E.visible===!1)return;if(E.layers.test(b.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&y===xn)&&(!E.frustumCulled||i.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,E.matrixWorld);const O=e.update(E),z=E.material;if(Array.isArray(z)){const $=O.groups;for(let k=0,te=$.length;k<te;k++){const V=$[k],oe=z[V.materialIndex];if(oe&&oe.visible){const me=M(E,oe,T,y);E.onBeforeShadow(n,E,b,C,O,me,V),n.renderBufferDirect(C,null,O,me,E,V),E.onAfterShadow(n,E,b,C,O,me,V)}}}else if(z.visible){const $=M(E,z,T,y);E.onBeforeShadow(n,E,b,C,O,$,null),n.renderBufferDirect(C,null,O,$,E,null),E.onAfterShadow(n,E,b,C,O,$,null)}}const B=E.children;for(let O=0,z=B.length;O<z;O++)v(B[O],b,C,T,y)}function P(E){E.target.removeEventListener("dispose",P);for(const C in c){const T=c[C],y=E.target.uuid;y in T&&(T[y].dispose(),delete T[y])}}}const O0={[fa]:pa,[ma]:va,[ga]:Sa,[Ui]:_a,[pa]:fa,[va]:ma,[Sa]:ga,[_a]:Ui};function B0(n,e){function t(){let D=!1;const de=new ft;let X=null;const Q=new ft(0,0,0,0);return{setMask:function(pe){X!==pe&&!D&&(n.colorMask(pe,pe,pe,pe),X=pe)},setLocked:function(pe){D=pe},setClear:function(pe,fe,Ue,ut,xt){xt===!0&&(pe*=ut,fe*=ut,Ue*=ut),de.set(pe,fe,Ue,ut),Q.equals(de)===!1&&(n.clearColor(pe,fe,Ue,ut),Q.copy(de))},reset:function(){D=!1,X=null,Q.set(-1,0,0,0)}}}function i(){let D=!1,de=!1,X=null,Q=null,pe=null;return{setReversed:function(fe){if(de!==fe){const Ue=e.get("EXT_clip_control");fe?Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.ZERO_TO_ONE_EXT):Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.NEGATIVE_ONE_TO_ONE_EXT),de=fe;const ut=pe;pe=null,this.setClear(ut)}},getReversed:function(){return de},setTest:function(fe){fe?he(n.DEPTH_TEST):be(n.DEPTH_TEST)},setMask:function(fe){X!==fe&&!D&&(n.depthMask(fe),X=fe)},setFunc:function(fe){if(de&&(fe=O0[fe]),Q!==fe){switch(fe){case fa:n.depthFunc(n.NEVER);break;case pa:n.depthFunc(n.ALWAYS);break;case ma:n.depthFunc(n.LESS);break;case Ui:n.depthFunc(n.LEQUAL);break;case ga:n.depthFunc(n.EQUAL);break;case _a:n.depthFunc(n.GEQUAL);break;case va:n.depthFunc(n.GREATER);break;case Sa:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Q=fe}},setLocked:function(fe){D=fe},setClear:function(fe){pe!==fe&&(de&&(fe=1-fe),n.clearDepth(fe),pe=fe)},reset:function(){D=!1,X=null,Q=null,pe=null,de=!1}}}function s(){let D=!1,de=null,X=null,Q=null,pe=null,fe=null,Ue=null,ut=null,xt=null;return{setTest:function(et){D||(et?he(n.STENCIL_TEST):be(n.STENCIL_TEST))},setMask:function(et){de!==et&&!D&&(n.stencilMask(et),de=et)},setFunc:function(et,Kt,mn){(X!==et||Q!==Kt||pe!==mn)&&(n.stencilFunc(et,Kt,mn),X=et,Q=Kt,pe=mn)},setOp:function(et,Kt,mn){(fe!==et||Ue!==Kt||ut!==mn)&&(n.stencilOp(et,Kt,mn),fe=et,Ue=Kt,ut=mn)},setLocked:function(et){D=et},setClear:function(et){xt!==et&&(n.clearStencil(et),xt=et)},reset:function(){D=!1,de=null,X=null,Q=null,pe=null,fe=null,Ue=null,ut=null,xt=null}}}const r=new t,a=new i,o=new s,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,f=[],g=null,_=!1,m=null,p=null,x=null,M=null,v=null,P=null,E=null,b=new $e(0,0,0),C=0,T=!1,y=null,R=null,B=null,O=null,z=null;const $=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let k=!1,te=0;const V=n.getParameter(n.VERSION);V.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec(V)[1]),k=te>=1):V.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),k=te>=2);let oe=null,me={};const xe=n.getParameter(n.SCISSOR_BOX),Ne=n.getParameter(n.VIEWPORT),Je=new ft().fromArray(xe),J=new ft().fromArray(Ne);function se(D,de,X,Q){const pe=new Uint8Array(4),fe=n.createTexture();n.bindTexture(D,fe),n.texParameteri(D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(D,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ue=0;Ue<X;Ue++)D===n.TEXTURE_3D||D===n.TEXTURE_2D_ARRAY?n.texImage3D(de,0,n.RGBA,1,1,Q,0,n.RGBA,n.UNSIGNED_BYTE,pe):n.texImage2D(de+Ue,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,pe);return fe}const ye={};ye[n.TEXTURE_2D]=se(n.TEXTURE_2D,n.TEXTURE_2D,1),ye[n.TEXTURE_CUBE_MAP]=se(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),ye[n.TEXTURE_2D_ARRAY]=se(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),ye[n.TEXTURE_3D]=se(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),he(n.DEPTH_TEST),a.setFunc(Ui),j(!1),ee(Ko),he(n.CULL_FACE),I(Hn);function he(D){h[D]!==!0&&(n.enable(D),h[D]=!0)}function be(D){h[D]!==!1&&(n.disable(D),h[D]=!1)}function Xe(D,de){return u[D]!==de?(n.bindFramebuffer(D,de),u[D]=de,D===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=de),D===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=de),!0):!1}function Ce(D,de){let X=f,Q=!1;if(D){X=d.get(de),X===void 0&&(X=[],d.set(de,X));const pe=D.textures;if(X.length!==pe.length||X[0]!==n.COLOR_ATTACHMENT0){for(let fe=0,Ue=pe.length;fe<Ue;fe++)X[fe]=n.COLOR_ATTACHMENT0+fe;X.length=pe.length,Q=!0}}else X[0]!==n.BACK&&(X[0]=n.BACK,Q=!0);Q&&n.drawBuffers(X)}function Ke(D){return g!==D?(n.useProgram(D),g=D,!0):!1}const tt={[ii]:n.FUNC_ADD,[uu]:n.FUNC_SUBTRACT,[du]:n.FUNC_REVERSE_SUBTRACT};tt[fu]=n.MIN,tt[pu]=n.MAX;const ke={[mu]:n.ZERO,[gu]:n.ONE,[_u]:n.SRC_COLOR,[ua]:n.SRC_ALPHA,[Eu]:n.SRC_ALPHA_SATURATE,[Mu]:n.DST_COLOR,[Su]:n.DST_ALPHA,[vu]:n.ONE_MINUS_SRC_COLOR,[da]:n.ONE_MINUS_SRC_ALPHA,[xu]:n.ONE_MINUS_DST_COLOR,[yu]:n.ONE_MINUS_DST_ALPHA,[Tu]:n.CONSTANT_COLOR,[wu]:n.ONE_MINUS_CONSTANT_COLOR,[Au]:n.CONSTANT_ALPHA,[bu]:n.ONE_MINUS_CONSTANT_ALPHA};function I(D,de,X,Q,pe,fe,Ue,ut,xt,et){if(D===Hn){_===!0&&(be(n.BLEND),_=!1);return}if(_===!1&&(he(n.BLEND),_=!0),D!==hu){if(D!==m||et!==T){if((p!==ii||v!==ii)&&(n.blendEquation(n.FUNC_ADD),p=ii,v=ii),et)switch(D){case Ii:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Jo:n.blendFunc(n.ONE,n.ONE);break;case jo:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Qo:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case Ii:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Jo:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case jo:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Qo:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}x=null,M=null,P=null,E=null,b.set(0,0,0),C=0,m=D,T=et}return}pe=pe||de,fe=fe||X,Ue=Ue||Q,(de!==p||pe!==v)&&(n.blendEquationSeparate(tt[de],tt[pe]),p=de,v=pe),(X!==x||Q!==M||fe!==P||Ue!==E)&&(n.blendFuncSeparate(ke[X],ke[Q],ke[fe],ke[Ue]),x=X,M=Q,P=fe,E=Ue),(ut.equals(b)===!1||xt!==C)&&(n.blendColor(ut.r,ut.g,ut.b,xt),b.copy(ut),C=xt),m=D,T=!1}function ht(D,de){D.side===Tn?be(n.CULL_FACE):he(n.CULL_FACE);let X=D.side===Ft;de&&(X=!X),j(X),D.blending===Ii&&D.transparent===!1?I(Hn):I(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);const Q=D.stencilWrite;o.setTest(Q),Q&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),le(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?he(n.SAMPLE_ALPHA_TO_COVERAGE):be(n.SAMPLE_ALPHA_TO_COVERAGE)}function j(D){y!==D&&(D?n.frontFace(n.CW):n.frontFace(n.CCW),y=D)}function ee(D){D!==lu?(he(n.CULL_FACE),D!==R&&(D===Ko?n.cullFace(n.BACK):D===cu?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):be(n.CULL_FACE),R=D}function Y(D){D!==B&&(k&&n.lineWidth(D),B=D)}function le(D,de,X){D?(he(n.POLYGON_OFFSET_FILL),(O!==de||z!==X)&&(n.polygonOffset(de,X),O=de,z=X)):be(n.POLYGON_OFFSET_FILL)}function Z(D){D?he(n.SCISSOR_TEST):be(n.SCISSOR_TEST)}function A(D){D===void 0&&(D=n.TEXTURE0+$-1),oe!==D&&(n.activeTexture(D),oe=D)}function S(D,de,X){X===void 0&&(oe===null?X=n.TEXTURE0+$-1:X=oe);let Q=me[X];Q===void 0&&(Q={type:void 0,texture:void 0},me[X]=Q),(Q.type!==D||Q.texture!==de)&&(oe!==X&&(n.activeTexture(X),oe=X),n.bindTexture(D,de||ye[D]),Q.type=D,Q.texture=de)}function U(){const D=me[oe];D!==void 0&&D.type!==void 0&&(n.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function W(){try{n.compressedTexImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function K(){try{n.compressedTexImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function q(){try{n.texSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ee(){try{n.texSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function re(){try{n.compressedTexSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ge(){try{n.compressedTexSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ve(){try{n.texStorage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ie(){try{n.texStorage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ve(){try{n.texImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Re(){try{n.texImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ie(D){Je.equals(D)===!1&&(n.scissor(D.x,D.y,D.z,D.w),Je.copy(D))}function _e(D){J.equals(D)===!1&&(n.viewport(D.x,D.y,D.z,D.w),J.copy(D))}function We(D,de){let X=c.get(de);X===void 0&&(X=new WeakMap,c.set(de,X));let Q=X.get(D);Q===void 0&&(Q=n.getUniformBlockIndex(de,D.name),X.set(D,Q))}function Oe(D,de){const Q=c.get(de).get(D);l.get(de)!==Q&&(n.uniformBlockBinding(de,Q,D.__bindingPointIndex),l.set(de,Q))}function it(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},oe=null,me={},u={},d=new WeakMap,f=[],g=null,_=!1,m=null,p=null,x=null,M=null,v=null,P=null,E=null,b=new $e(0,0,0),C=0,T=!1,y=null,R=null,B=null,O=null,z=null,Je.set(0,0,n.canvas.width,n.canvas.height),J.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:he,disable:be,bindFramebuffer:Xe,drawBuffers:Ce,useProgram:Ke,setBlending:I,setMaterial:ht,setFlipSided:j,setCullFace:ee,setLineWidth:Y,setPolygonOffset:le,setScissorTest:Z,activeTexture:A,bindTexture:S,unbindTexture:U,compressedTexImage2D:W,compressedTexImage3D:K,texImage2D:ve,texImage3D:Re,updateUBOMapping:We,uniformBlockBinding:Oe,texStorage2D:Ve,texStorage3D:ie,texSubImage2D:q,texSubImage3D:Ee,compressedTexSubImage2D:re,compressedTexSubImage3D:ge,scissor:Ie,viewport:_e,reset:it}}function G0(n,e,t,i,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ae,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,S){return f?new OffscreenCanvas(A,S):cr("canvas")}function _(A,S,U){let W=1;const K=Z(A);if((K.width>U||K.height>U)&&(W=U/Math.max(K.width,K.height)),W<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const q=Math.floor(W*K.width),Ee=Math.floor(W*K.height);u===void 0&&(u=g(q,Ee));const re=S?g(q,Ee):u;return re.width=q,re.height=Ee,re.getContext("2d").drawImage(A,0,0,q,Ee),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+q+"x"+Ee+")."),re}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),A;return A}function m(A){return A.generateMipmaps}function p(A){n.generateMipmap(A)}function x(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function M(A,S,U,W,K=!1){if(A!==null){if(n[A]!==void 0)return n[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let q=S;if(S===n.RED&&(U===n.FLOAT&&(q=n.R32F),U===n.HALF_FLOAT&&(q=n.R16F),U===n.UNSIGNED_BYTE&&(q=n.R8)),S===n.RED_INTEGER&&(U===n.UNSIGNED_BYTE&&(q=n.R8UI),U===n.UNSIGNED_SHORT&&(q=n.R16UI),U===n.UNSIGNED_INT&&(q=n.R32UI),U===n.BYTE&&(q=n.R8I),U===n.SHORT&&(q=n.R16I),U===n.INT&&(q=n.R32I)),S===n.RG&&(U===n.FLOAT&&(q=n.RG32F),U===n.HALF_FLOAT&&(q=n.RG16F),U===n.UNSIGNED_BYTE&&(q=n.RG8)),S===n.RG_INTEGER&&(U===n.UNSIGNED_BYTE&&(q=n.RG8UI),U===n.UNSIGNED_SHORT&&(q=n.RG16UI),U===n.UNSIGNED_INT&&(q=n.RG32UI),U===n.BYTE&&(q=n.RG8I),U===n.SHORT&&(q=n.RG16I),U===n.INT&&(q=n.RG32I)),S===n.RGB_INTEGER&&(U===n.UNSIGNED_BYTE&&(q=n.RGB8UI),U===n.UNSIGNED_SHORT&&(q=n.RGB16UI),U===n.UNSIGNED_INT&&(q=n.RGB32UI),U===n.BYTE&&(q=n.RGB8I),U===n.SHORT&&(q=n.RGB16I),U===n.INT&&(q=n.RGB32I)),S===n.RGBA_INTEGER&&(U===n.UNSIGNED_BYTE&&(q=n.RGBA8UI),U===n.UNSIGNED_SHORT&&(q=n.RGBA16UI),U===n.UNSIGNED_INT&&(q=n.RGBA32UI),U===n.BYTE&&(q=n.RGBA8I),U===n.SHORT&&(q=n.RGBA16I),U===n.INT&&(q=n.RGBA32I)),S===n.RGB&&U===n.UNSIGNED_INT_5_9_9_9_REV&&(q=n.RGB9_E5),S===n.RGBA){const Ee=K?or:Ze.getTransfer(W);U===n.FLOAT&&(q=n.RGBA32F),U===n.HALF_FLOAT&&(q=n.RGBA16F),U===n.UNSIGNED_BYTE&&(q=Ee===nt?n.SRGB8_ALPHA8:n.RGBA8),U===n.UNSIGNED_SHORT_4_4_4_4&&(q=n.RGBA4),U===n.UNSIGNED_SHORT_5_5_5_1&&(q=n.RGB5_A1)}return(q===n.R16F||q===n.R32F||q===n.RG16F||q===n.RG32F||q===n.RGBA16F||q===n.RGBA32F)&&e.get("EXT_color_buffer_float"),q}function v(A,S){let U;return A?S===null||S===li||S===rs?U=n.DEPTH24_STENCIL8:S===wn?U=n.DEPTH32F_STENCIL8:S===ss&&(U=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===li||S===rs?U=n.DEPTH_COMPONENT24:S===wn?U=n.DEPTH_COMPONENT32F:S===ss&&(U=n.DEPTH_COMPONENT16),U}function P(A,S){return m(A)===!0||A.isFramebufferTexture&&A.minFilter!==on&&A.minFilter!==rn?Math.log2(Math.max(S.width,S.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?S.mipmaps.length:1}function E(A){const S=A.target;S.removeEventListener("dispose",E),C(S),S.isVideoTexture&&h.delete(S)}function b(A){const S=A.target;S.removeEventListener("dispose",b),y(S)}function C(A){const S=i.get(A);if(S.__webglInit===void 0)return;const U=A.source,W=d.get(U);if(W){const K=W[S.__cacheKey];K.usedTimes--,K.usedTimes===0&&T(A),Object.keys(W).length===0&&d.delete(U)}i.remove(A)}function T(A){const S=i.get(A);n.deleteTexture(S.__webglTexture);const U=A.source,W=d.get(U);delete W[S.__cacheKey],a.memory.textures--}function y(A){const S=i.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),i.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let W=0;W<6;W++){if(Array.isArray(S.__webglFramebuffer[W]))for(let K=0;K<S.__webglFramebuffer[W].length;K++)n.deleteFramebuffer(S.__webglFramebuffer[W][K]);else n.deleteFramebuffer(S.__webglFramebuffer[W]);S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer[W])}else{if(Array.isArray(S.__webglFramebuffer))for(let W=0;W<S.__webglFramebuffer.length;W++)n.deleteFramebuffer(S.__webglFramebuffer[W]);else n.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&n.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let W=0;W<S.__webglColorRenderbuffer.length;W++)S.__webglColorRenderbuffer[W]&&n.deleteRenderbuffer(S.__webglColorRenderbuffer[W]);S.__webglDepthRenderbuffer&&n.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const U=A.textures;for(let W=0,K=U.length;W<K;W++){const q=i.get(U[W]);q.__webglTexture&&(n.deleteTexture(q.__webglTexture),a.memory.textures--),i.remove(U[W])}i.remove(A)}let R=0;function B(){R=0}function O(){const A=R;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),R+=1,A}function z(A){const S=[];return S.push(A.wrapS),S.push(A.wrapT),S.push(A.wrapR||0),S.push(A.magFilter),S.push(A.minFilter),S.push(A.anisotropy),S.push(A.internalFormat),S.push(A.format),S.push(A.type),S.push(A.generateMipmaps),S.push(A.premultiplyAlpha),S.push(A.flipY),S.push(A.unpackAlignment),S.push(A.colorSpace),S.join()}function $(A,S){const U=i.get(A);if(A.isVideoTexture&&Y(A),A.isRenderTargetTexture===!1&&A.version>0&&U.__version!==A.version){const W=A.image;if(W===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(W.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{J(U,A,S);return}}t.bindTexture(n.TEXTURE_2D,U.__webglTexture,n.TEXTURE0+S)}function k(A,S){const U=i.get(A);if(A.version>0&&U.__version!==A.version){J(U,A,S);return}t.bindTexture(n.TEXTURE_2D_ARRAY,U.__webglTexture,n.TEXTURE0+S)}function te(A,S){const U=i.get(A);if(A.version>0&&U.__version!==A.version){J(U,A,S);return}t.bindTexture(n.TEXTURE_3D,U.__webglTexture,n.TEXTURE0+S)}function V(A,S){const U=i.get(A);if(A.version>0&&U.__version!==A.version){se(U,A,S);return}t.bindTexture(n.TEXTURE_CUBE_MAP,U.__webglTexture,n.TEXTURE0+S)}const oe={[is]:n.REPEAT,[ai]:n.CLAMP_TO_EDGE,[xa]:n.MIRRORED_REPEAT},me={[on]:n.NEAREST,[Fu]:n.NEAREST_MIPMAP_NEAREST,[Es]:n.NEAREST_MIPMAP_LINEAR,[rn]:n.LINEAR,[wr]:n.LINEAR_MIPMAP_NEAREST,[Gn]:n.LINEAR_MIPMAP_LINEAR},xe={[Hu]:n.NEVER,[qu]:n.ALWAYS,[zu]:n.LESS,[Gc]:n.LEQUAL,[ku]:n.EQUAL,[Xu]:n.GEQUAL,[Vu]:n.GREATER,[Wu]:n.NOTEQUAL};function Ne(A,S){if(S.type===wn&&e.has("OES_texture_float_linear")===!1&&(S.magFilter===rn||S.magFilter===wr||S.magFilter===Es||S.magFilter===Gn||S.minFilter===rn||S.minFilter===wr||S.minFilter===Es||S.minFilter===Gn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,oe[S.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,oe[S.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,oe[S.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,me[S.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,me[S.minFilter]),S.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,xe[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===on||S.minFilter!==Es&&S.minFilter!==Gn||S.type===wn&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){const U=e.get("EXT_texture_filter_anisotropic");n.texParameterf(A,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function Je(A,S){let U=!1;A.__webglInit===void 0&&(A.__webglInit=!0,S.addEventListener("dispose",E));const W=S.source;let K=d.get(W);K===void 0&&(K={},d.set(W,K));const q=z(S);if(q!==A.__cacheKey){K[q]===void 0&&(K[q]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,U=!0),K[q].usedTimes++;const Ee=K[A.__cacheKey];Ee!==void 0&&(K[A.__cacheKey].usedTimes--,Ee.usedTimes===0&&T(S)),A.__cacheKey=q,A.__webglTexture=K[q].texture}return U}function J(A,S,U){let W=n.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(W=n.TEXTURE_2D_ARRAY),S.isData3DTexture&&(W=n.TEXTURE_3D);const K=Je(A,S),q=S.source;t.bindTexture(W,A.__webglTexture,n.TEXTURE0+U);const Ee=i.get(q);if(q.version!==Ee.__version||K===!0){t.activeTexture(n.TEXTURE0+U);const re=Ze.getPrimaries(Ze.workingColorSpace),ge=S.colorSpace===On?null:Ze.getPrimaries(S.colorSpace),Ve=S.colorSpace===On||re===ge?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ve);let ie=_(S.image,!1,s.maxTextureSize);ie=le(S,ie);const ve=r.convert(S.format,S.colorSpace),Re=r.convert(S.type);let Ie=M(S.internalFormat,ve,Re,S.colorSpace,S.isVideoTexture);Ne(W,S);let _e;const We=S.mipmaps,Oe=S.isVideoTexture!==!0,it=Ee.__version===void 0||K===!0,D=q.dataReady,de=P(S,ie);if(S.isDepthTexture)Ie=v(S.format===os,S.type),it&&(Oe?t.texStorage2D(n.TEXTURE_2D,1,Ie,ie.width,ie.height):t.texImage2D(n.TEXTURE_2D,0,Ie,ie.width,ie.height,0,ve,Re,null));else if(S.isDataTexture)if(We.length>0){Oe&&it&&t.texStorage2D(n.TEXTURE_2D,de,Ie,We[0].width,We[0].height);for(let X=0,Q=We.length;X<Q;X++)_e=We[X],Oe?D&&t.texSubImage2D(n.TEXTURE_2D,X,0,0,_e.width,_e.height,ve,Re,_e.data):t.texImage2D(n.TEXTURE_2D,X,Ie,_e.width,_e.height,0,ve,Re,_e.data);S.generateMipmaps=!1}else Oe?(it&&t.texStorage2D(n.TEXTURE_2D,de,Ie,ie.width,ie.height),D&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ie.width,ie.height,ve,Re,ie.data)):t.texImage2D(n.TEXTURE_2D,0,Ie,ie.width,ie.height,0,ve,Re,ie.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Oe&&it&&t.texStorage3D(n.TEXTURE_2D_ARRAY,de,Ie,We[0].width,We[0].height,ie.depth);for(let X=0,Q=We.length;X<Q;X++)if(_e=We[X],S.format!==an)if(ve!==null)if(Oe){if(D)if(S.layerUpdates.size>0){const pe=Il(_e.width,_e.height,S.format,S.type);for(const fe of S.layerUpdates){const Ue=_e.data.subarray(fe*pe/_e.data.BYTES_PER_ELEMENT,(fe+1)*pe/_e.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,X,0,0,fe,_e.width,_e.height,1,ve,Ue)}S.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,X,0,0,0,_e.width,_e.height,ie.depth,ve,_e.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,X,Ie,_e.width,_e.height,ie.depth,0,_e.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Oe?D&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,X,0,0,0,_e.width,_e.height,ie.depth,ve,Re,_e.data):t.texImage3D(n.TEXTURE_2D_ARRAY,X,Ie,_e.width,_e.height,ie.depth,0,ve,Re,_e.data)}else{Oe&&it&&t.texStorage2D(n.TEXTURE_2D,de,Ie,We[0].width,We[0].height);for(let X=0,Q=We.length;X<Q;X++)_e=We[X],S.format!==an?ve!==null?Oe?D&&t.compressedTexSubImage2D(n.TEXTURE_2D,X,0,0,_e.width,_e.height,ve,_e.data):t.compressedTexImage2D(n.TEXTURE_2D,X,Ie,_e.width,_e.height,0,_e.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Oe?D&&t.texSubImage2D(n.TEXTURE_2D,X,0,0,_e.width,_e.height,ve,Re,_e.data):t.texImage2D(n.TEXTURE_2D,X,Ie,_e.width,_e.height,0,ve,Re,_e.data)}else if(S.isDataArrayTexture)if(Oe){if(it&&t.texStorage3D(n.TEXTURE_2D_ARRAY,de,Ie,ie.width,ie.height,ie.depth),D)if(S.layerUpdates.size>0){const X=Il(ie.width,ie.height,S.format,S.type);for(const Q of S.layerUpdates){const pe=ie.data.subarray(Q*X/ie.data.BYTES_PER_ELEMENT,(Q+1)*X/ie.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Q,ie.width,ie.height,1,ve,Re,pe)}S.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ie.width,ie.height,ie.depth,ve,Re,ie.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ie,ie.width,ie.height,ie.depth,0,ve,Re,ie.data);else if(S.isData3DTexture)Oe?(it&&t.texStorage3D(n.TEXTURE_3D,de,Ie,ie.width,ie.height,ie.depth),D&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ie.width,ie.height,ie.depth,ve,Re,ie.data)):t.texImage3D(n.TEXTURE_3D,0,Ie,ie.width,ie.height,ie.depth,0,ve,Re,ie.data);else if(S.isFramebufferTexture){if(it)if(Oe)t.texStorage2D(n.TEXTURE_2D,de,Ie,ie.width,ie.height);else{let X=ie.width,Q=ie.height;for(let pe=0;pe<de;pe++)t.texImage2D(n.TEXTURE_2D,pe,Ie,X,Q,0,ve,Re,null),X>>=1,Q>>=1}}else if(We.length>0){if(Oe&&it){const X=Z(We[0]);t.texStorage2D(n.TEXTURE_2D,de,Ie,X.width,X.height)}for(let X=0,Q=We.length;X<Q;X++)_e=We[X],Oe?D&&t.texSubImage2D(n.TEXTURE_2D,X,0,0,ve,Re,_e):t.texImage2D(n.TEXTURE_2D,X,Ie,ve,Re,_e);S.generateMipmaps=!1}else if(Oe){if(it){const X=Z(ie);t.texStorage2D(n.TEXTURE_2D,de,Ie,X.width,X.height)}D&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ve,Re,ie)}else t.texImage2D(n.TEXTURE_2D,0,Ie,ve,Re,ie);m(S)&&p(W),Ee.__version=q.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function se(A,S,U){if(S.image.length!==6)return;const W=Je(A,S),K=S.source;t.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+U);const q=i.get(K);if(K.version!==q.__version||W===!0){t.activeTexture(n.TEXTURE0+U);const Ee=Ze.getPrimaries(Ze.workingColorSpace),re=S.colorSpace===On?null:Ze.getPrimaries(S.colorSpace),ge=S.colorSpace===On||Ee===re?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ge);const Ve=S.isCompressedTexture||S.image[0].isCompressedTexture,ie=S.image[0]&&S.image[0].isDataTexture,ve=[];for(let Q=0;Q<6;Q++)!Ve&&!ie?ve[Q]=_(S.image[Q],!0,s.maxCubemapSize):ve[Q]=ie?S.image[Q].image:S.image[Q],ve[Q]=le(S,ve[Q]);const Re=ve[0],Ie=r.convert(S.format,S.colorSpace),_e=r.convert(S.type),We=M(S.internalFormat,Ie,_e,S.colorSpace),Oe=S.isVideoTexture!==!0,it=q.__version===void 0||W===!0,D=K.dataReady;let de=P(S,Re);Ne(n.TEXTURE_CUBE_MAP,S);let X;if(Ve){Oe&&it&&t.texStorage2D(n.TEXTURE_CUBE_MAP,de,We,Re.width,Re.height);for(let Q=0;Q<6;Q++){X=ve[Q].mipmaps;for(let pe=0;pe<X.length;pe++){const fe=X[pe];S.format!==an?Ie!==null?Oe?D&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe,0,0,fe.width,fe.height,Ie,fe.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe,We,fe.width,fe.height,0,fe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Oe?D&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe,0,0,fe.width,fe.height,Ie,_e,fe.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe,We,fe.width,fe.height,0,Ie,_e,fe.data)}}}else{if(X=S.mipmaps,Oe&&it){X.length>0&&de++;const Q=Z(ve[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,de,We,Q.width,Q.height)}for(let Q=0;Q<6;Q++)if(ie){Oe?D&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,ve[Q].width,ve[Q].height,Ie,_e,ve[Q].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,We,ve[Q].width,ve[Q].height,0,Ie,_e,ve[Q].data);for(let pe=0;pe<X.length;pe++){const Ue=X[pe].image[Q].image;Oe?D&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe+1,0,0,Ue.width,Ue.height,Ie,_e,Ue.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe+1,We,Ue.width,Ue.height,0,Ie,_e,Ue.data)}}else{Oe?D&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,Ie,_e,ve[Q]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,We,Ie,_e,ve[Q]);for(let pe=0;pe<X.length;pe++){const fe=X[pe];Oe?D&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe+1,0,0,Ie,_e,fe.image[Q]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,pe+1,We,Ie,_e,fe.image[Q])}}}m(S)&&p(n.TEXTURE_CUBE_MAP),q.__version=K.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function ye(A,S,U,W,K,q){const Ee=r.convert(U.format,U.colorSpace),re=r.convert(U.type),ge=M(U.internalFormat,Ee,re,U.colorSpace),Ve=i.get(S),ie=i.get(U);if(ie.__renderTarget=S,!Ve.__hasExternalTextures){const ve=Math.max(1,S.width>>q),Re=Math.max(1,S.height>>q);K===n.TEXTURE_3D||K===n.TEXTURE_2D_ARRAY?t.texImage3D(K,q,ge,ve,Re,S.depth,0,Ee,re,null):t.texImage2D(K,q,ge,ve,Re,0,Ee,re,null)}t.bindFramebuffer(n.FRAMEBUFFER,A),ee(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,W,K,ie.__webglTexture,0,j(S)):(K===n.TEXTURE_2D||K>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,W,K,ie.__webglTexture,q),t.bindFramebuffer(n.FRAMEBUFFER,null)}function he(A,S,U){if(n.bindRenderbuffer(n.RENDERBUFFER,A),S.depthBuffer){const W=S.depthTexture,K=W&&W.isDepthTexture?W.type:null,q=v(S.stencilBuffer,K),Ee=S.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,re=j(S);ee(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,re,q,S.width,S.height):U?n.renderbufferStorageMultisample(n.RENDERBUFFER,re,q,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,q,S.width,S.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ee,n.RENDERBUFFER,A)}else{const W=S.textures;for(let K=0;K<W.length;K++){const q=W[K],Ee=r.convert(q.format,q.colorSpace),re=r.convert(q.type),ge=M(q.internalFormat,Ee,re,q.colorSpace),Ve=j(S);U&&ee(S)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ve,ge,S.width,S.height):ee(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ve,ge,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,ge,S.width,S.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function be(A,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,A),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const W=i.get(S.depthTexture);W.__renderTarget=S,(!W.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),$(S.depthTexture,0);const K=W.__webglTexture,q=j(S);if(S.depthTexture.format===as)ee(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,K,0,q):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,K,0);else if(S.depthTexture.format===os)ee(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,K,0,q):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,K,0);else throw new Error("Unknown depthTexture format")}function Xe(A){const S=i.get(A),U=A.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==A.depthTexture){const W=A.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),W){const K=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,W.removeEventListener("dispose",K)};W.addEventListener("dispose",K),S.__depthDisposeCallback=K}S.__boundDepthTexture=W}if(A.depthTexture&&!S.__autoAllocateDepthBuffer){if(U)throw new Error("target.depthTexture not supported in Cube render targets");be(S.__webglFramebuffer,A)}else if(U){S.__webglDepthbuffer=[];for(let W=0;W<6;W++)if(t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[W]),S.__webglDepthbuffer[W]===void 0)S.__webglDepthbuffer[W]=n.createRenderbuffer(),he(S.__webglDepthbuffer[W],A,!1);else{const K=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,q=S.__webglDepthbuffer[W];n.bindRenderbuffer(n.RENDERBUFFER,q),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,q)}}else if(t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=n.createRenderbuffer(),he(S.__webglDepthbuffer,A,!1);else{const W=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,K=S.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,K),n.framebufferRenderbuffer(n.FRAMEBUFFER,W,n.RENDERBUFFER,K)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Ce(A,S,U){const W=i.get(A);S!==void 0&&ye(W.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),U!==void 0&&Xe(A)}function Ke(A){const S=A.texture,U=i.get(A),W=i.get(S);A.addEventListener("dispose",b);const K=A.textures,q=A.isWebGLCubeRenderTarget===!0,Ee=K.length>1;if(Ee||(W.__webglTexture===void 0&&(W.__webglTexture=n.createTexture()),W.__version=S.version,a.memory.textures++),q){U.__webglFramebuffer=[];for(let re=0;re<6;re++)if(S.mipmaps&&S.mipmaps.length>0){U.__webglFramebuffer[re]=[];for(let ge=0;ge<S.mipmaps.length;ge++)U.__webglFramebuffer[re][ge]=n.createFramebuffer()}else U.__webglFramebuffer[re]=n.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){U.__webglFramebuffer=[];for(let re=0;re<S.mipmaps.length;re++)U.__webglFramebuffer[re]=n.createFramebuffer()}else U.__webglFramebuffer=n.createFramebuffer();if(Ee)for(let re=0,ge=K.length;re<ge;re++){const Ve=i.get(K[re]);Ve.__webglTexture===void 0&&(Ve.__webglTexture=n.createTexture(),a.memory.textures++)}if(A.samples>0&&ee(A)===!1){U.__webglMultisampledFramebuffer=n.createFramebuffer(),U.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let re=0;re<K.length;re++){const ge=K[re];U.__webglColorRenderbuffer[re]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,U.__webglColorRenderbuffer[re]);const Ve=r.convert(ge.format,ge.colorSpace),ie=r.convert(ge.type),ve=M(ge.internalFormat,Ve,ie,ge.colorSpace,A.isXRRenderTarget===!0),Re=j(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,Re,ve,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.RENDERBUFFER,U.__webglColorRenderbuffer[re])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(U.__webglDepthRenderbuffer=n.createRenderbuffer(),he(U.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(q){t.bindTexture(n.TEXTURE_CUBE_MAP,W.__webglTexture),Ne(n.TEXTURE_CUBE_MAP,S);for(let re=0;re<6;re++)if(S.mipmaps&&S.mipmaps.length>0)for(let ge=0;ge<S.mipmaps.length;ge++)ye(U.__webglFramebuffer[re][ge],A,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+re,ge);else ye(U.__webglFramebuffer[re],A,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+re,0);m(S)&&p(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ee){for(let re=0,ge=K.length;re<ge;re++){const Ve=K[re],ie=i.get(Ve);t.bindTexture(n.TEXTURE_2D,ie.__webglTexture),Ne(n.TEXTURE_2D,Ve),ye(U.__webglFramebuffer,A,Ve,n.COLOR_ATTACHMENT0+re,n.TEXTURE_2D,0),m(Ve)&&p(n.TEXTURE_2D)}t.unbindTexture()}else{let re=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(re=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(re,W.__webglTexture),Ne(re,S),S.mipmaps&&S.mipmaps.length>0)for(let ge=0;ge<S.mipmaps.length;ge++)ye(U.__webglFramebuffer[ge],A,S,n.COLOR_ATTACHMENT0,re,ge);else ye(U.__webglFramebuffer,A,S,n.COLOR_ATTACHMENT0,re,0);m(S)&&p(re),t.unbindTexture()}A.depthBuffer&&Xe(A)}function tt(A){const S=A.textures;for(let U=0,W=S.length;U<W;U++){const K=S[U];if(m(K)){const q=x(A),Ee=i.get(K).__webglTexture;t.bindTexture(q,Ee),p(q),t.unbindTexture()}}}const ke=[],I=[];function ht(A){if(A.samples>0){if(ee(A)===!1){const S=A.textures,U=A.width,W=A.height;let K=n.COLOR_BUFFER_BIT;const q=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ee=i.get(A),re=S.length>1;if(re)for(let ge=0;ge<S.length;ge++)t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let ge=0;ge<S.length;ge++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(K|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(K|=n.STENCIL_BUFFER_BIT)),re){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ee.__webglColorRenderbuffer[ge]);const Ve=i.get(S[ge]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ve,0)}n.blitFramebuffer(0,0,U,W,0,0,U,W,K,n.NEAREST),l===!0&&(ke.length=0,I.length=0,ke.push(n.COLOR_ATTACHMENT0+ge),A.depthBuffer&&A.resolveDepthBuffer===!1&&(ke.push(q),I.push(q),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,I)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ke))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),re)for(let ge=0;ge<S.length;ge++){t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.RENDERBUFFER,Ee.__webglColorRenderbuffer[ge]);const Ve=i.get(S[ge]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ge,n.TEXTURE_2D,Ve,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){const S=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[S])}}}function j(A){return Math.min(s.maxSamples,A.samples)}function ee(A){const S=i.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Y(A){const S=a.render.frame;h.get(A)!==S&&(h.set(A,S),A.update())}function le(A,S){const U=A.colorSpace,W=A.format,K=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||U!==Bi&&U!==On&&(Ze.getTransfer(U)===nt?(W!==an||K!==Cn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",U)),S}function Z(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=B,this.setTexture2D=$,this.setTexture2DArray=k,this.setTexture3D=te,this.setTextureCube=V,this.rebindTextures=Ce,this.setupRenderTarget=Ke,this.updateRenderTargetMipmap=tt,this.updateMultisampleRenderTarget=ht,this.setupDepthRenderbuffer=Xe,this.setupFrameBufferTexture=ye,this.useMultisampledRTT=ee}function H0(n,e){function t(i,s=On){let r;const a=Ze.getTransfer(s);if(i===Cn)return n.UNSIGNED_BYTE;if(i===ho)return n.UNSIGNED_SHORT_4_4_4_4;if(i===uo)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Pc)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Cc)return n.BYTE;if(i===Rc)return n.SHORT;if(i===ss)return n.UNSIGNED_SHORT;if(i===co)return n.INT;if(i===li)return n.UNSIGNED_INT;if(i===wn)return n.FLOAT;if(i===ds)return n.HALF_FLOAT;if(i===Ic)return n.ALPHA;if(i===Lc)return n.RGB;if(i===an)return n.RGBA;if(i===Dc)return n.LUMINANCE;if(i===Nc)return n.LUMINANCE_ALPHA;if(i===as)return n.DEPTH_COMPONENT;if(i===os)return n.DEPTH_STENCIL;if(i===Uc)return n.RED;if(i===fo)return n.RED_INTEGER;if(i===Fc)return n.RG;if(i===po)return n.RG_INTEGER;if(i===mo)return n.RGBA_INTEGER;if(i===Js||i===js||i===Qs||i===er)if(a===nt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Js)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===js)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Qs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===er)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Js)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===js)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Qs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===er)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ea||i===Ta||i===wa||i===Aa)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Ea)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ta)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===wa)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Aa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ba||i===Ca||i===Ra)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===ba||i===Ca)return a===nt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Ra)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Pa||i===Ia||i===La||i===Da||i===Na||i===Ua||i===Fa||i===Oa||i===Ba||i===Ga||i===Ha||i===za||i===ka||i===Va)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Pa)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ia)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===La)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Da)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Na)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Ua)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Fa)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Oa)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ba)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ga)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ha)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===za)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ka)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Va)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===tr||i===Wa||i===Xa)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===tr)return a===nt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Wa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Xa)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Oc||i===qa||i===$a||i===Ya)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===tr)return r.COMPRESSED_RED_RGTC1_EXT;if(i===qa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===$a)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ya)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===rs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const z0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,k0=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class V0{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,i){if(this.texture===null){const s=new It,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!==i.depthNear||t.depthFar!==i.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new Wn({vertexShader:z0,fragmentShader:k0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new st(new gs(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class W0 extends zi{constructor(e,t){super();const i=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null;const _=new V0,m=t.getContextAttributes();let p=null,x=null;const M=[],v=[],P=new ae;let E=null;const b=new $t;b.viewport=new ft;const C=new $t;C.viewport=new ft;const T=[b,C],y=new cf;let R=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let se=M[J];return se===void 0&&(se=new $r,M[J]=se),se.getTargetRaySpace()},this.getControllerGrip=function(J){let se=M[J];return se===void 0&&(se=new $r,M[J]=se),se.getGripSpace()},this.getHand=function(J){let se=M[J];return se===void 0&&(se=new $r,M[J]=se),se.getHandSpace()};function O(J){const se=v.indexOf(J.inputSource);if(se===-1)return;const ye=M[se];ye!==void 0&&(ye.update(J.inputSource,J.frame,c||a),ye.dispatchEvent({type:J.type,data:J.inputSource}))}function z(){s.removeEventListener("select",O),s.removeEventListener("selectstart",O),s.removeEventListener("selectend",O),s.removeEventListener("squeeze",O),s.removeEventListener("squeezestart",O),s.removeEventListener("squeezeend",O),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",$);for(let J=0;J<M.length;J++){const se=v[J];se!==null&&(v[J]=null,M[J].disconnect(se))}R=null,B=null,_.reset(),e.setRenderTarget(p),f=null,d=null,u=null,s=null,x=null,Je.stop(),i.isPresenting=!1,e.setPixelRatio(E),e.setSize(P.width,P.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",O),s.addEventListener("selectstart",O),s.addEventListener("selectend",O),s.addEventListener("squeeze",O),s.addEventListener("squeezestart",O),s.addEventListener("squeezeend",O),s.addEventListener("end",z),s.addEventListener("inputsourceschange",$),m.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(P),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let ye=null,he=null,be=null;m.depth&&(be=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ye=m.stencil?os:as,he=m.stencil?rs:li);const Xe={colorFormat:t.RGBA8,depthFormat:be,scaleFactor:r};u=new XRWebGLBinding(s,t),d=u.createProjectionLayer(Xe),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new ci(d.textureWidth,d.textureHeight,{format:an,type:Cn,depthTexture:new Zc(d.textureWidth,d.textureHeight,he,void 0,void 0,void 0,void 0,void 0,void 0,ye),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const ye={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,ye),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new ci(f.framebufferWidth,f.framebufferHeight,{format:an,type:Cn,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Je.setContext(s),Je.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function $(J){for(let se=0;se<J.removed.length;se++){const ye=J.removed[se],he=v.indexOf(ye);he>=0&&(v[he]=null,M[he].disconnect(ye))}for(let se=0;se<J.added.length;se++){const ye=J.added[se];let he=v.indexOf(ye);if(he===-1){for(let Xe=0;Xe<M.length;Xe++)if(Xe>=v.length){v.push(ye),he=Xe;break}else if(v[Xe]===null){v[Xe]=ye,he=Xe;break}if(he===-1)break}const be=M[he];be&&be.connect(ye)}}const k=new L,te=new L;function V(J,se,ye){k.setFromMatrixPosition(se.matrixWorld),te.setFromMatrixPosition(ye.matrixWorld);const he=k.distanceTo(te),be=se.projectionMatrix.elements,Xe=ye.projectionMatrix.elements,Ce=be[14]/(be[10]-1),Ke=be[14]/(be[10]+1),tt=(be[9]+1)/be[5],ke=(be[9]-1)/be[5],I=(be[8]-1)/be[0],ht=(Xe[8]+1)/Xe[0],j=Ce*I,ee=Ce*ht,Y=he/(-I+ht),le=Y*-I;if(se.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(le),J.translateZ(Y),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),be[10]===-1)J.projectionMatrix.copy(se.projectionMatrix),J.projectionMatrixInverse.copy(se.projectionMatrixInverse);else{const Z=Ce+Y,A=Ke+Y,S=j-le,U=ee+(he-le),W=tt*Ke/A*Z,K=ke*Ke/A*Z;J.projectionMatrix.makePerspective(S,U,W,K,Z,A),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function oe(J,se){se===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(se.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let se=J.near,ye=J.far;_.texture!==null&&(_.depthNear>0&&(se=_.depthNear),_.depthFar>0&&(ye=_.depthFar)),y.near=C.near=b.near=se,y.far=C.far=b.far=ye,(R!==y.near||B!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),R=y.near,B=y.far),b.layers.mask=J.layers.mask|2,C.layers.mask=J.layers.mask|4,y.layers.mask=b.layers.mask|C.layers.mask;const he=J.parent,be=y.cameras;oe(y,he);for(let Xe=0;Xe<be.length;Xe++)oe(be[Xe],he);be.length===2?V(y,b,C):y.projectionMatrix.copy(b.projectionMatrix),me(J,y,he)};function me(J,se,ye){ye===null?J.matrix.copy(se.matrixWorld):(J.matrix.copy(ye.matrixWorld),J.matrix.invert(),J.matrix.multiply(se.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(se.projectionMatrix),J.projectionMatrixInverse.copy(se.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=Za*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(J){l=J,d!==null&&(d.fixedFoveation=J),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=J)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(y)};let xe=null;function Ne(J,se){if(h=se.getViewerPose(c||a),g=se,h!==null){const ye=h.views;f!==null&&(e.setRenderTargetFramebuffer(x,f.framebuffer),e.setRenderTarget(x));let he=!1;ye.length!==y.cameras.length&&(y.cameras.length=0,he=!0);for(let Ce=0;Ce<ye.length;Ce++){const Ke=ye[Ce];let tt=null;if(f!==null)tt=f.getViewport(Ke);else{const I=u.getViewSubImage(d,Ke);tt=I.viewport,Ce===0&&(e.setRenderTargetTextures(x,I.colorTexture,I.depthStencilTexture),e.setRenderTarget(x))}let ke=T[Ce];ke===void 0&&(ke=new $t,ke.layers.enable(Ce),ke.viewport=new ft,T[Ce]=ke),ke.matrix.fromArray(Ke.transform.matrix),ke.matrix.decompose(ke.position,ke.quaternion,ke.scale),ke.projectionMatrix.fromArray(Ke.projectionMatrix),ke.projectionMatrixInverse.copy(ke.projectionMatrix).invert(),ke.viewport.set(tt.x,tt.y,tt.width,tt.height),Ce===0&&(y.matrix.copy(ke.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),he===!0&&y.cameras.push(ke)}const be=s.enabledFeatures;if(be&&be.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&u){const Ce=u.getDepthInformation(ye[0]);Ce&&Ce.isValid&&Ce.texture&&_.init(e,Ce,s.renderState)}}for(let ye=0;ye<M.length;ye++){const he=v[ye],be=M[ye];he!==null&&be!==void 0&&be.update(he,se,c||a)}xe&&xe(J,se),se.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:se}),g=null}const Je=new oh;Je.setAnimationLoop(Ne),this.setAnimationLoop=function(J){xe=J},this.dispose=function(){}}}const jn=new fn,X0=new at;function q0(n,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,qc(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,x,M,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,v)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,x,M):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ft&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ft&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const x=e.get(p),M=x.envMap,v=x.envMapRotation;M&&(m.envMap.value=M,jn.copy(v),jn.x*=-1,jn.y*=-1,jn.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(jn.y*=-1,jn.z*=-1),m.envMapRotation.value.setFromMatrix4(X0.makeRotationFromEuler(jn)),m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,x,M){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*x,m.scale.value=M*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,x){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ft&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const x=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function $0(n,e,t,i){let s={},r={},a=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,M){const v=M.program;i.uniformBlockBinding(x,v)}function c(x,M){let v=s[x.id];v===void 0&&(g(x),v=h(x),s[x.id]=v,x.addEventListener("dispose",m));const P=M.program;i.updateUBOMapping(x,P);const E=e.render.frame;r[x.id]!==E&&(d(x),r[x.id]=E)}function h(x){const M=u();x.__bindingPointIndex=M;const v=n.createBuffer(),P=x.__size,E=x.usage;return n.bindBuffer(n.UNIFORM_BUFFER,v),n.bufferData(n.UNIFORM_BUFFER,P,E),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,M,v),v}function u(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){const M=s[x.id],v=x.uniforms,P=x.__cache;n.bindBuffer(n.UNIFORM_BUFFER,M);for(let E=0,b=v.length;E<b;E++){const C=Array.isArray(v[E])?v[E]:[v[E]];for(let T=0,y=C.length;T<y;T++){const R=C[T];if(f(R,E,T,P)===!0){const B=R.__offset,O=Array.isArray(R.value)?R.value:[R.value];let z=0;for(let $=0;$<O.length;$++){const k=O[$],te=_(k);typeof k=="number"||typeof k=="boolean"?(R.__data[0]=k,n.bufferSubData(n.UNIFORM_BUFFER,B+z,R.__data)):k.isMatrix3?(R.__data[0]=k.elements[0],R.__data[1]=k.elements[1],R.__data[2]=k.elements[2],R.__data[3]=0,R.__data[4]=k.elements[3],R.__data[5]=k.elements[4],R.__data[6]=k.elements[5],R.__data[7]=0,R.__data[8]=k.elements[6],R.__data[9]=k.elements[7],R.__data[10]=k.elements[8],R.__data[11]=0):(k.toArray(R.__data,z),z+=te.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,B,R.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(x,M,v,P){const E=x.value,b=M+"_"+v;if(P[b]===void 0)return typeof E=="number"||typeof E=="boolean"?P[b]=E:P[b]=E.clone(),!0;{const C=P[b];if(typeof E=="number"||typeof E=="boolean"){if(C!==E)return P[b]=E,!0}else if(C.equals(E)===!1)return C.copy(E),!0}return!1}function g(x){const M=x.uniforms;let v=0;const P=16;for(let b=0,C=M.length;b<C;b++){const T=Array.isArray(M[b])?M[b]:[M[b]];for(let y=0,R=T.length;y<R;y++){const B=T[y],O=Array.isArray(B.value)?B.value:[B.value];for(let z=0,$=O.length;z<$;z++){const k=O[z],te=_(k),V=v%P,oe=V%te.boundary,me=V+oe;v+=oe,me!==0&&P-me<te.storage&&(v+=P-me),B.__data=new Float32Array(te.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=v,v+=te.storage}}}const E=v%P;return E>0&&(v+=P-E),x.__size=v,x.__cache={},this}function _(x){const M={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(M.boundary=4,M.storage=4):x.isVector2?(M.boundary=8,M.storage=8):x.isVector3||x.isColor?(M.boundary=16,M.storage=12):x.isVector4?(M.boundary=16,M.storage=16):x.isMatrix3?(M.boundary=48,M.storage=48):x.isMatrix4?(M.boundary=64,M.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),M}function m(x){const M=x.target;M.removeEventListener("dispose",m);const v=a.indexOf(M.__bindingPointIndex);a.splice(v,1),n.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function p(){for(const x in s)n.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:p}}class Y0{constructor(e={}){const{canvas:t=Yu(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=i.getContextAttributes().alpha}else f=a;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,p=null;const x=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=zn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const v=this;let P=!1;this._outputColorSpace=Ct;let E=0,b=0,C=null,T=-1,y=null;const R=new ft,B=new ft;let O=null;const z=new $e(0);let $=0,k=t.width,te=t.height,V=1,oe=null,me=null;const xe=new ft(0,0,k,te),Ne=new ft(0,0,k,te);let Je=!1;const J=new So;let se=!1,ye=!1;const he=new at,be=new at,Xe=new L,Ce=new ft,Ke={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let tt=!1;function ke(){return C===null?V:1}let I=i;function ht(w,N){return t.getContext(w,N)}try{const w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${lo}`),t.addEventListener("webglcontextlost",Q,!1),t.addEventListener("webglcontextrestored",pe,!1),t.addEventListener("webglcontextcreationerror",fe,!1),I===null){const N="webgl2";if(I=ht(N,w),I===null)throw ht(N)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let j,ee,Y,le,Z,A,S,U,W,K,q,Ee,re,ge,Ve,ie,ve,Re,Ie,_e,We,Oe,it,D;function de(){j=new sg(I),j.init(),Oe=new H0(I,j),ee=new Jm(I,j,e,Oe),Y=new B0(I,j),ee.reverseDepthBuffer&&d&&Y.buffers.depth.setReversed(!0),le=new og(I),Z=new w0,A=new G0(I,j,Y,Z,ee,Oe,le),S=new Qm(v),U=new ig(v),W=new ff(I),it=new Zm(I,W),K=new rg(I,W,le,it),q=new cg(I,K,W,le),Ie=new lg(I,ee,A),ie=new jm(Z),Ee=new T0(v,S,U,j,ee,it,ie),re=new q0(v,Z),ge=new b0,Ve=new D0(j),Re=new Ym(v,S,U,Y,q,f,l),ve=new F0(v,q,ee),D=new $0(I,le,ee,Y),_e=new Km(I,j,le),We=new ag(I,j,le),le.programs=Ee.programs,v.capabilities=ee,v.extensions=j,v.properties=Z,v.renderLists=ge,v.shadowMap=ve,v.state=Y,v.info=le}de();const X=new W0(v,I);this.xr=X,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const w=j.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=j.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(w){w!==void 0&&(V=w,this.setSize(k,te,!1))},this.getSize=function(w){return w.set(k,te)},this.setSize=function(w,N,G=!0){if(X.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=w,te=N,t.width=Math.floor(w*V),t.height=Math.floor(N*V),G===!0&&(t.style.width=w+"px",t.style.height=N+"px"),this.setViewport(0,0,w,N)},this.getDrawingBufferSize=function(w){return w.set(k*V,te*V).floor()},this.setDrawingBufferSize=function(w,N,G){k=w,te=N,V=G,t.width=Math.floor(w*G),t.height=Math.floor(N*G),this.setViewport(0,0,w,N)},this.getCurrentViewport=function(w){return w.copy(R)},this.getViewport=function(w){return w.copy(xe)},this.setViewport=function(w,N,G,H){w.isVector4?xe.set(w.x,w.y,w.z,w.w):xe.set(w,N,G,H),Y.viewport(R.copy(xe).multiplyScalar(V).round())},this.getScissor=function(w){return w.copy(Ne)},this.setScissor=function(w,N,G,H){w.isVector4?Ne.set(w.x,w.y,w.z,w.w):Ne.set(w,N,G,H),Y.scissor(B.copy(Ne).multiplyScalar(V).round())},this.getScissorTest=function(){return Je},this.setScissorTest=function(w){Y.setScissorTest(Je=w)},this.setOpaqueSort=function(w){oe=w},this.setTransparentSort=function(w){me=w},this.getClearColor=function(w){return w.copy(Re.getClearColor())},this.setClearColor=function(){Re.setClearColor(...arguments)},this.getClearAlpha=function(){return Re.getClearAlpha()},this.setClearAlpha=function(){Re.setClearAlpha(...arguments)},this.clear=function(w=!0,N=!0,G=!0){let H=0;if(w){let F=!1;if(C!==null){const ne=C.texture.format;F=ne===mo||ne===po||ne===fo}if(F){const ne=C.texture.type,ue=ne===Cn||ne===li||ne===ss||ne===rs||ne===ho||ne===uo,Se=Re.getClearColor(),Me=Re.getClearAlpha(),De=Se.r,Le=Se.g,we=Se.b;ue?(g[0]=De,g[1]=Le,g[2]=we,g[3]=Me,I.clearBufferuiv(I.COLOR,0,g)):(_[0]=De,_[1]=Le,_[2]=we,_[3]=Me,I.clearBufferiv(I.COLOR,0,_))}else H|=I.COLOR_BUFFER_BIT}N&&(H|=I.DEPTH_BUFFER_BIT),G&&(H|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Q,!1),t.removeEventListener("webglcontextrestored",pe,!1),t.removeEventListener("webglcontextcreationerror",fe,!1),Re.dispose(),ge.dispose(),Ve.dispose(),Z.dispose(),S.dispose(),U.dispose(),q.dispose(),it.dispose(),D.dispose(),Ee.dispose(),X.dispose(),X.removeEventListener("sessionstart",Do),X.removeEventListener("sessionend",No),Xn.stop()};function Q(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),P=!0}function pe(){console.log("THREE.WebGLRenderer: Context Restored."),P=!1;const w=le.autoReset,N=ve.enabled,G=ve.autoUpdate,H=ve.needsUpdate,F=ve.type;de(),le.autoReset=w,ve.enabled=N,ve.autoUpdate=G,ve.needsUpdate=H,ve.type=F}function fe(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Ue(w){const N=w.target;N.removeEventListener("dispose",Ue),ut(N)}function ut(w){xt(w),Z.remove(w)}function xt(w){const N=Z.get(w).programs;N!==void 0&&(N.forEach(function(G){Ee.releaseProgram(G)}),w.isShaderMaterial&&Ee.releaseShaderCache(w))}this.renderBufferDirect=function(w,N,G,H,F,ne){N===null&&(N=Ke);const ue=F.isMesh&&F.matrixWorld.determinant()<0,Se=ph(w,N,G,H,F);Y.setMaterial(H,ue);let Me=G.index,De=1;if(H.wireframe===!0){if(Me=K.getWireframeAttribute(G),Me===void 0)return;De=2}const Le=G.drawRange,we=G.attributes.position;let qe=Le.start*De,je=(Le.start+Le.count)*De;ne!==null&&(qe=Math.max(qe,ne.start*De),je=Math.min(je,(ne.start+ne.count)*De)),Me!==null?(qe=Math.max(qe,0),je=Math.min(je,Me.count)):we!=null&&(qe=Math.max(qe,0),je=Math.min(je,we.count));const pt=je-qe;if(pt<0||pt===1/0)return;it.setup(F,H,Se,G,Me);let dt,Ye=_e;if(Me!==null&&(dt=W.get(Me),Ye=We,Ye.setIndex(dt)),F.isMesh)H.wireframe===!0?(Y.setLineWidth(H.wireframeLinewidth*ke()),Ye.setMode(I.LINES)):Ye.setMode(I.TRIANGLES);else if(F.isLine){let Ae=H.linewidth;Ae===void 0&&(Ae=1),Y.setLineWidth(Ae*ke()),F.isLineSegments?Ye.setMode(I.LINES):F.isLineLoop?Ye.setMode(I.LINE_LOOP):Ye.setMode(I.LINE_STRIP)}else F.isPoints?Ye.setMode(I.POINTS):F.isSprite&&Ye.setMode(I.TRIANGLES);if(F.isBatchedMesh)if(F._multiDrawInstances!==null)nr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Ye.renderMultiDrawInstances(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount,F._multiDrawInstances);else if(j.get("WEBGL_multi_draw"))Ye.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{const Ae=F._multiDrawStarts,yt=F._multiDrawCounts,Qe=F._multiDrawCount,Jt=Me?W.get(Me).bytesPerElement:1,ui=Z.get(H).currentProgram.getUniforms();for(let Ot=0;Ot<Qe;Ot++)ui.setValue(I,"_gl_DrawID",Ot),Ye.render(Ae[Ot]/Jt,yt[Ot])}else if(F.isInstancedMesh)Ye.renderInstances(qe,pt,F.count);else if(G.isInstancedBufferGeometry){const Ae=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,yt=Math.min(G.instanceCount,Ae);Ye.renderInstances(qe,pt,yt)}else Ye.render(qe,pt)};function et(w,N,G){w.transparent===!0&&w.side===Tn&&w.forceSinglePass===!1?(w.side=Ft,w.needsUpdate=!0,vs(w,N,G),w.side=Vn,w.needsUpdate=!0,vs(w,N,G),w.side=Tn):vs(w,N,G)}this.compile=function(w,N,G=null){G===null&&(G=w),p=Ve.get(G),p.init(N),M.push(p),G.traverseVisible(function(F){F.isLight&&F.layers.test(N.layers)&&(p.pushLight(F),F.castShadow&&p.pushShadow(F))}),w!==G&&w.traverseVisible(function(F){F.isLight&&F.layers.test(N.layers)&&(p.pushLight(F),F.castShadow&&p.pushShadow(F))}),p.setupLights();const H=new Set;return w.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;const ne=F.material;if(ne)if(Array.isArray(ne))for(let ue=0;ue<ne.length;ue++){const Se=ne[ue];et(Se,G,F),H.add(Se)}else et(ne,G,F),H.add(ne)}),p=M.pop(),H},this.compileAsync=function(w,N,G=null){const H=this.compile(w,N,G);return new Promise(F=>{function ne(){if(H.forEach(function(ue){Z.get(ue).currentProgram.isReady()&&H.delete(ue)}),H.size===0){F(w);return}setTimeout(ne,10)}j.get("KHR_parallel_shader_compile")!==null?ne():setTimeout(ne,10)})};let Kt=null;function mn(w){Kt&&Kt(w)}function Do(){Xn.stop()}function No(){Xn.start()}const Xn=new oh;Xn.setAnimationLoop(mn),typeof self<"u"&&Xn.setContext(self),this.setAnimationLoop=function(w){Kt=w,X.setAnimationLoop(w),w===null?Xn.stop():Xn.start()},X.addEventListener("sessionstart",Do),X.addEventListener("sessionend",No),this.render=function(w,N){if(N!==void 0&&N.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(X.cameraAutoUpdate===!0&&X.updateCamera(N),N=X.getCamera()),w.isScene===!0&&w.onBeforeRender(v,w,N,C),p=Ve.get(w,M.length),p.init(N),M.push(p),be.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),J.setFromProjectionMatrix(be),ye=this.localClippingEnabled,se=ie.init(this.clippingPlanes,ye),m=ge.get(w,x.length),m.init(),x.push(m),X.enabled===!0&&X.isPresenting===!0){const ne=v.xr.getDepthSensingMesh();ne!==null&&gr(ne,N,-1/0,v.sortObjects)}gr(w,N,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(oe,me),tt=X.enabled===!1||X.isPresenting===!1||X.hasDepthSensing()===!1,tt&&Re.addToRenderList(m,w),this.info.render.frame++,se===!0&&ie.beginShadows();const G=p.state.shadowsArray;ve.render(G,w,N),se===!0&&ie.endShadows(),this.info.autoReset===!0&&this.info.reset();const H=m.opaque,F=m.transmissive;if(p.setupLights(),N.isArrayCamera){const ne=N.cameras;if(F.length>0)for(let ue=0,Se=ne.length;ue<Se;ue++){const Me=ne[ue];Fo(H,F,w,Me)}tt&&Re.render(w);for(let ue=0,Se=ne.length;ue<Se;ue++){const Me=ne[ue];Uo(m,w,Me,Me.viewport)}}else F.length>0&&Fo(H,F,w,N),tt&&Re.render(w),Uo(m,w,N);C!==null&&b===0&&(A.updateMultisampleRenderTarget(C),A.updateRenderTargetMipmap(C)),w.isScene===!0&&w.onAfterRender(v,w,N),it.resetDefaultState(),T=-1,y=null,M.pop(),M.length>0?(p=M[M.length-1],se===!0&&ie.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,x.pop(),x.length>0?m=x[x.length-1]:m=null};function gr(w,N,G,H){if(w.visible===!1)return;if(w.layers.test(N.layers)){if(w.isGroup)G=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(N);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||J.intersectsSprite(w)){H&&Ce.setFromMatrixPosition(w.matrixWorld).applyMatrix4(be);const ue=q.update(w),Se=w.material;Se.visible&&m.push(w,ue,Se,G,Ce.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||J.intersectsObject(w))){const ue=q.update(w),Se=w.material;if(H&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Ce.copy(w.boundingSphere.center)):(ue.boundingSphere===null&&ue.computeBoundingSphere(),Ce.copy(ue.boundingSphere.center)),Ce.applyMatrix4(w.matrixWorld).applyMatrix4(be)),Array.isArray(Se)){const Me=ue.groups;for(let De=0,Le=Me.length;De<Le;De++){const we=Me[De],qe=Se[we.materialIndex];qe&&qe.visible&&m.push(w,ue,qe,G,Ce.z,we)}}else Se.visible&&m.push(w,ue,Se,G,Ce.z,null)}}const ne=w.children;for(let ue=0,Se=ne.length;ue<Se;ue++)gr(ne[ue],N,G,H)}function Uo(w,N,G,H){const F=w.opaque,ne=w.transmissive,ue=w.transparent;p.setupLightsView(G),se===!0&&ie.setGlobalState(v.clippingPlanes,G),H&&Y.viewport(R.copy(H)),F.length>0&&_s(F,N,G),ne.length>0&&_s(ne,N,G),ue.length>0&&_s(ue,N,G),Y.buffers.depth.setTest(!0),Y.buffers.depth.setMask(!0),Y.buffers.color.setMask(!0),Y.setPolygonOffset(!1)}function Fo(w,N,G,H){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[H.id]===void 0&&(p.state.transmissionRenderTarget[H.id]=new ci(1,1,{generateMipmaps:!0,type:j.has("EXT_color_buffer_half_float")||j.has("EXT_color_buffer_float")?ds:Cn,minFilter:Gn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ze.workingColorSpace}));const ne=p.state.transmissionRenderTarget[H.id],ue=H.viewport||R;ne.setSize(ue.z*v.transmissionResolutionScale,ue.w*v.transmissionResolutionScale);const Se=v.getRenderTarget();v.setRenderTarget(ne),v.getClearColor(z),$=v.getClearAlpha(),$<1&&v.setClearColor(16777215,.5),v.clear(),tt&&Re.render(G);const Me=v.toneMapping;v.toneMapping=zn;const De=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),p.setupLightsView(H),se===!0&&ie.setGlobalState(v.clippingPlanes,H),_s(w,G,H),A.updateMultisampleRenderTarget(ne),A.updateRenderTargetMipmap(ne),j.has("WEBGL_multisampled_render_to_texture")===!1){let Le=!1;for(let we=0,qe=N.length;we<qe;we++){const je=N[we],pt=je.object,dt=je.geometry,Ye=je.material,Ae=je.group;if(Ye.side===Tn&&pt.layers.test(H.layers)){const yt=Ye.side;Ye.side=Ft,Ye.needsUpdate=!0,Oo(pt,G,H,dt,Ye,Ae),Ye.side=yt,Ye.needsUpdate=!0,Le=!0}}Le===!0&&(A.updateMultisampleRenderTarget(ne),A.updateRenderTargetMipmap(ne))}v.setRenderTarget(Se),v.setClearColor(z,$),De!==void 0&&(H.viewport=De),v.toneMapping=Me}function _s(w,N,G){const H=N.isScene===!0?N.overrideMaterial:null;for(let F=0,ne=w.length;F<ne;F++){const ue=w[F],Se=ue.object,Me=ue.geometry,De=ue.group;let Le=ue.material;Le.allowOverride===!0&&H!==null&&(Le=H),Se.layers.test(G.layers)&&Oo(Se,N,G,Me,Le,De)}}function Oo(w,N,G,H,F,ne){w.onBeforeRender(v,N,G,H,F,ne),w.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),F.onBeforeRender(v,N,G,H,w,ne),F.transparent===!0&&F.side===Tn&&F.forceSinglePass===!1?(F.side=Ft,F.needsUpdate=!0,v.renderBufferDirect(G,N,H,F,w,ne),F.side=Vn,F.needsUpdate=!0,v.renderBufferDirect(G,N,H,F,w,ne),F.side=Tn):v.renderBufferDirect(G,N,H,F,w,ne),w.onAfterRender(v,N,G,H,F,ne)}function vs(w,N,G){N.isScene!==!0&&(N=Ke);const H=Z.get(w),F=p.state.lights,ne=p.state.shadowsArray,ue=F.state.version,Se=Ee.getParameters(w,F.state,ne,N,G),Me=Ee.getProgramCacheKey(Se);let De=H.programs;H.environment=w.isMeshStandardMaterial?N.environment:null,H.fog=N.fog,H.envMap=(w.isMeshStandardMaterial?U:S).get(w.envMap||H.environment),H.envMapRotation=H.environment!==null&&w.envMap===null?N.environmentRotation:w.envMapRotation,De===void 0&&(w.addEventListener("dispose",Ue),De=new Map,H.programs=De);let Le=De.get(Me);if(Le!==void 0){if(H.currentProgram===Le&&H.lightsStateVersion===ue)return Go(w,Se),Le}else Se.uniforms=Ee.getUniforms(w),w.onBeforeCompile(Se,v),Le=Ee.acquireProgram(Se,Me),De.set(Me,Le),H.uniforms=Se.uniforms;const we=H.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(we.clippingPlanes=ie.uniform),Go(w,Se),H.needsLights=gh(w),H.lightsStateVersion=ue,H.needsLights&&(we.ambientLightColor.value=F.state.ambient,we.lightProbe.value=F.state.probe,we.directionalLights.value=F.state.directional,we.directionalLightShadows.value=F.state.directionalShadow,we.spotLights.value=F.state.spot,we.spotLightShadows.value=F.state.spotShadow,we.rectAreaLights.value=F.state.rectArea,we.ltc_1.value=F.state.rectAreaLTC1,we.ltc_2.value=F.state.rectAreaLTC2,we.pointLights.value=F.state.point,we.pointLightShadows.value=F.state.pointShadow,we.hemisphereLights.value=F.state.hemi,we.directionalShadowMap.value=F.state.directionalShadowMap,we.directionalShadowMatrix.value=F.state.directionalShadowMatrix,we.spotShadowMap.value=F.state.spotShadowMap,we.spotLightMatrix.value=F.state.spotLightMatrix,we.spotLightMap.value=F.state.spotLightMap,we.pointShadowMap.value=F.state.pointShadowMap,we.pointShadowMatrix.value=F.state.pointShadowMatrix),H.currentProgram=Le,H.uniformsList=null,Le}function Bo(w){if(w.uniformsList===null){const N=w.currentProgram.getUniforms();w.uniformsList=ir.seqWithValue(N.seq,w.uniforms)}return w.uniformsList}function Go(w,N){const G=Z.get(w);G.outputColorSpace=N.outputColorSpace,G.batching=N.batching,G.batchingColor=N.batchingColor,G.instancing=N.instancing,G.instancingColor=N.instancingColor,G.instancingMorph=N.instancingMorph,G.skinning=N.skinning,G.morphTargets=N.morphTargets,G.morphNormals=N.morphNormals,G.morphColors=N.morphColors,G.morphTargetsCount=N.morphTargetsCount,G.numClippingPlanes=N.numClippingPlanes,G.numIntersection=N.numClipIntersection,G.vertexAlphas=N.vertexAlphas,G.vertexTangents=N.vertexTangents,G.toneMapping=N.toneMapping}function ph(w,N,G,H,F){N.isScene!==!0&&(N=Ke),A.resetTextureUnits();const ne=N.fog,ue=H.isMeshStandardMaterial?N.environment:null,Se=C===null?v.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Bi,Me=(H.isMeshStandardMaterial?U:S).get(H.envMap||ue),De=H.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Le=!!G.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),we=!!G.morphAttributes.position,qe=!!G.morphAttributes.normal,je=!!G.morphAttributes.color;let pt=zn;H.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(pt=v.toneMapping);const dt=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,Ye=dt!==void 0?dt.length:0,Ae=Z.get(H),yt=p.state.lights;if(se===!0&&(ye===!0||w!==y)){const wt=w===y&&H.id===T;ie.setState(H,w,wt)}let Qe=!1;H.version===Ae.__version?(Ae.needsLights&&Ae.lightsStateVersion!==yt.state.version||Ae.outputColorSpace!==Se||F.isBatchedMesh&&Ae.batching===!1||!F.isBatchedMesh&&Ae.batching===!0||F.isBatchedMesh&&Ae.batchingColor===!0&&F.colorTexture===null||F.isBatchedMesh&&Ae.batchingColor===!1&&F.colorTexture!==null||F.isInstancedMesh&&Ae.instancing===!1||!F.isInstancedMesh&&Ae.instancing===!0||F.isSkinnedMesh&&Ae.skinning===!1||!F.isSkinnedMesh&&Ae.skinning===!0||F.isInstancedMesh&&Ae.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&Ae.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&Ae.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&Ae.instancingMorph===!1&&F.morphTexture!==null||Ae.envMap!==Me||H.fog===!0&&Ae.fog!==ne||Ae.numClippingPlanes!==void 0&&(Ae.numClippingPlanes!==ie.numPlanes||Ae.numIntersection!==ie.numIntersection)||Ae.vertexAlphas!==De||Ae.vertexTangents!==Le||Ae.morphTargets!==we||Ae.morphNormals!==qe||Ae.morphColors!==je||Ae.toneMapping!==pt||Ae.morphTargetsCount!==Ye)&&(Qe=!0):(Qe=!0,Ae.__version=H.version);let Jt=Ae.currentProgram;Qe===!0&&(Jt=vs(H,N,F));let ui=!1,Ot=!1,Wi=!1;const rt=Jt.getUniforms(),Vt=Ae.uniforms;if(Y.useProgram(Jt.program)&&(ui=!0,Ot=!0,Wi=!0),H.id!==T&&(T=H.id,Ot=!0),ui||y!==w){Y.buffers.depth.getReversed()?(he.copy(w.projectionMatrix),Ku(he),Ju(he),rt.setValue(I,"projectionMatrix",he)):rt.setValue(I,"projectionMatrix",w.projectionMatrix),rt.setValue(I,"viewMatrix",w.matrixWorldInverse);const Lt=rt.map.cameraPosition;Lt!==void 0&&Lt.setValue(I,Xe.setFromMatrixPosition(w.matrixWorld)),ee.logarithmicDepthBuffer&&rt.setValue(I,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&rt.setValue(I,"isOrthographic",w.isOrthographicCamera===!0),y!==w&&(y=w,Ot=!0,Wi=!0)}if(F.isSkinnedMesh){rt.setOptional(I,F,"bindMatrix"),rt.setOptional(I,F,"bindMatrixInverse");const wt=F.skeleton;wt&&(wt.boneTexture===null&&wt.computeBoneTexture(),rt.setValue(I,"boneTexture",wt.boneTexture,A))}F.isBatchedMesh&&(rt.setOptional(I,F,"batchingTexture"),rt.setValue(I,"batchingTexture",F._matricesTexture,A),rt.setOptional(I,F,"batchingIdTexture"),rt.setValue(I,"batchingIdTexture",F._indirectTexture,A),rt.setOptional(I,F,"batchingColorTexture"),F._colorsTexture!==null&&rt.setValue(I,"batchingColorTexture",F._colorsTexture,A));const Wt=G.morphAttributes;if((Wt.position!==void 0||Wt.normal!==void 0||Wt.color!==void 0)&&Ie.update(F,G,Jt),(Ot||Ae.receiveShadow!==F.receiveShadow)&&(Ae.receiveShadow=F.receiveShadow,rt.setValue(I,"receiveShadow",F.receiveShadow)),H.isMeshGouraudMaterial&&H.envMap!==null&&(Vt.envMap.value=Me,Vt.flipEnvMap.value=Me.isCubeTexture&&Me.isRenderTargetTexture===!1?-1:1),H.isMeshStandardMaterial&&H.envMap===null&&N.environment!==null&&(Vt.envMapIntensity.value=N.environmentIntensity),Ot&&(rt.setValue(I,"toneMappingExposure",v.toneMappingExposure),Ae.needsLights&&mh(Vt,Wi),ne&&H.fog===!0&&re.refreshFogUniforms(Vt,ne),re.refreshMaterialUniforms(Vt,H,V,te,p.state.transmissionRenderTarget[w.id]),ir.upload(I,Bo(Ae),Vt,A)),H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(ir.upload(I,Bo(Ae),Vt,A),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&rt.setValue(I,"center",F.center),rt.setValue(I,"modelViewMatrix",F.modelViewMatrix),rt.setValue(I,"normalMatrix",F.normalMatrix),rt.setValue(I,"modelMatrix",F.matrixWorld),H.isShaderMaterial||H.isRawShaderMaterial){const wt=H.uniformsGroups;for(let Lt=0,_r=wt.length;Lt<_r;Lt++){const qn=wt[Lt];D.update(qn,Jt),D.bind(qn,Jt)}}return Jt}function mh(w,N){w.ambientLightColor.needsUpdate=N,w.lightProbe.needsUpdate=N,w.directionalLights.needsUpdate=N,w.directionalLightShadows.needsUpdate=N,w.pointLights.needsUpdate=N,w.pointLightShadows.needsUpdate=N,w.spotLights.needsUpdate=N,w.spotLightShadows.needsUpdate=N,w.rectAreaLights.needsUpdate=N,w.hemisphereLights.needsUpdate=N}function gh(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(w,N,G){const H=Z.get(w);H.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Z.get(w.texture).__webglTexture=N,Z.get(w.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:G,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,N){const G=Z.get(w);G.__webglFramebuffer=N,G.__useDefaultFramebuffer=N===void 0};const _h=I.createFramebuffer();this.setRenderTarget=function(w,N=0,G=0){C=w,E=N,b=G;let H=!0,F=null,ne=!1,ue=!1;if(w){const Me=Z.get(w);if(Me.__useDefaultFramebuffer!==void 0)Y.bindFramebuffer(I.FRAMEBUFFER,null),H=!1;else if(Me.__webglFramebuffer===void 0)A.setupRenderTarget(w);else if(Me.__hasExternalTextures)A.rebindTextures(w,Z.get(w.texture).__webglTexture,Z.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const we=w.depthTexture;if(Me.__boundDepthTexture!==we){if(we!==null&&Z.has(we)&&(w.width!==we.image.width||w.height!==we.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(w)}}const De=w.texture;(De.isData3DTexture||De.isDataArrayTexture||De.isCompressedArrayTexture)&&(ue=!0);const Le=Z.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Le[N])?F=Le[N][G]:F=Le[N],ne=!0):w.samples>0&&A.useMultisampledRTT(w)===!1?F=Z.get(w).__webglMultisampledFramebuffer:Array.isArray(Le)?F=Le[G]:F=Le,R.copy(w.viewport),B.copy(w.scissor),O=w.scissorTest}else R.copy(xe).multiplyScalar(V).floor(),B.copy(Ne).multiplyScalar(V).floor(),O=Je;if(G!==0&&(F=_h),Y.bindFramebuffer(I.FRAMEBUFFER,F)&&H&&Y.drawBuffers(w,F),Y.viewport(R),Y.scissor(B),Y.setScissorTest(O),ne){const Me=Z.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+N,Me.__webglTexture,G)}else if(ue){const Me=Z.get(w.texture),De=N;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,Me.__webglTexture,G,De)}else if(w!==null&&G!==0){const Me=Z.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Me.__webglTexture,G)}T=-1},this.readRenderTargetPixels=function(w,N,G,H,F,ne,ue){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Se=Z.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ue!==void 0&&(Se=Se[ue]),Se){Y.bindFramebuffer(I.FRAMEBUFFER,Se);try{const Me=w.texture,De=Me.format,Le=Me.type;if(!ee.textureFormatReadable(De)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ee.textureTypeReadable(Le)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=w.width-H&&G>=0&&G<=w.height-F&&I.readPixels(N,G,H,F,Oe.convert(De),Oe.convert(Le),ne)}finally{const Me=C!==null?Z.get(C).__webglFramebuffer:null;Y.bindFramebuffer(I.FRAMEBUFFER,Me)}}},this.readRenderTargetPixelsAsync=async function(w,N,G,H,F,ne,ue){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Se=Z.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ue!==void 0&&(Se=Se[ue]),Se)if(N>=0&&N<=w.width-H&&G>=0&&G<=w.height-F){Y.bindFramebuffer(I.FRAMEBUFFER,Se);const Me=w.texture,De=Me.format,Le=Me.type;if(!ee.textureFormatReadable(De))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ee.textureTypeReadable(Le))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const we=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,we),I.bufferData(I.PIXEL_PACK_BUFFER,ne.byteLength,I.STREAM_READ),I.readPixels(N,G,H,F,Oe.convert(De),Oe.convert(Le),0);const qe=C!==null?Z.get(C).__webglFramebuffer:null;Y.bindFramebuffer(I.FRAMEBUFFER,qe);const je=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Zu(I,je,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,we),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,ne),I.deleteBuffer(we),I.deleteSync(je),ne}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,N=null,G=0){const H=Math.pow(2,-G),F=Math.floor(w.image.width*H),ne=Math.floor(w.image.height*H),ue=N!==null?N.x:0,Se=N!==null?N.y:0;A.setTexture2D(w,0),I.copyTexSubImage2D(I.TEXTURE_2D,G,0,0,ue,Se,F,ne),Y.unbindTexture()};const vh=I.createFramebuffer(),Sh=I.createFramebuffer();this.copyTextureToTexture=function(w,N,G=null,H=null,F=0,ne=null){ne===null&&(F!==0?(nr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ne=F,F=0):ne=0);let ue,Se,Me,De,Le,we,qe,je,pt;const dt=w.isCompressedTexture?w.mipmaps[ne]:w.image;if(G!==null)ue=G.max.x-G.min.x,Se=G.max.y-G.min.y,Me=G.isBox3?G.max.z-G.min.z:1,De=G.min.x,Le=G.min.y,we=G.isBox3?G.min.z:0;else{const Wt=Math.pow(2,-F);ue=Math.floor(dt.width*Wt),Se=Math.floor(dt.height*Wt),w.isDataArrayTexture?Me=dt.depth:w.isData3DTexture?Me=Math.floor(dt.depth*Wt):Me=1,De=0,Le=0,we=0}H!==null?(qe=H.x,je=H.y,pt=H.z):(qe=0,je=0,pt=0);const Ye=Oe.convert(N.format),Ae=Oe.convert(N.type);let yt;N.isData3DTexture?(A.setTexture3D(N,0),yt=I.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(A.setTexture2DArray(N,0),yt=I.TEXTURE_2D_ARRAY):(A.setTexture2D(N,0),yt=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,N.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,N.unpackAlignment);const Qe=I.getParameter(I.UNPACK_ROW_LENGTH),Jt=I.getParameter(I.UNPACK_IMAGE_HEIGHT),ui=I.getParameter(I.UNPACK_SKIP_PIXELS),Ot=I.getParameter(I.UNPACK_SKIP_ROWS),Wi=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,dt.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,dt.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,De),I.pixelStorei(I.UNPACK_SKIP_ROWS,Le),I.pixelStorei(I.UNPACK_SKIP_IMAGES,we);const rt=w.isDataArrayTexture||w.isData3DTexture,Vt=N.isDataArrayTexture||N.isData3DTexture;if(w.isDepthTexture){const Wt=Z.get(w),wt=Z.get(N),Lt=Z.get(Wt.__renderTarget),_r=Z.get(wt.__renderTarget);Y.bindFramebuffer(I.READ_FRAMEBUFFER,Lt.__webglFramebuffer),Y.bindFramebuffer(I.DRAW_FRAMEBUFFER,_r.__webglFramebuffer);for(let qn=0;qn<Me;qn++)rt&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Z.get(w).__webglTexture,F,we+qn),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Z.get(N).__webglTexture,ne,pt+qn)),I.blitFramebuffer(De,Le,ue,Se,qe,je,ue,Se,I.DEPTH_BUFFER_BIT,I.NEAREST);Y.bindFramebuffer(I.READ_FRAMEBUFFER,null),Y.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(F!==0||w.isRenderTargetTexture||Z.has(w)){const Wt=Z.get(w),wt=Z.get(N);Y.bindFramebuffer(I.READ_FRAMEBUFFER,vh),Y.bindFramebuffer(I.DRAW_FRAMEBUFFER,Sh);for(let Lt=0;Lt<Me;Lt++)rt?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Wt.__webglTexture,F,we+Lt):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Wt.__webglTexture,F),Vt?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,wt.__webglTexture,ne,pt+Lt):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,wt.__webglTexture,ne),F!==0?I.blitFramebuffer(De,Le,ue,Se,qe,je,ue,Se,I.COLOR_BUFFER_BIT,I.NEAREST):Vt?I.copyTexSubImage3D(yt,ne,qe,je,pt+Lt,De,Le,ue,Se):I.copyTexSubImage2D(yt,ne,qe,je,De,Le,ue,Se);Y.bindFramebuffer(I.READ_FRAMEBUFFER,null),Y.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else Vt?w.isDataTexture||w.isData3DTexture?I.texSubImage3D(yt,ne,qe,je,pt,ue,Se,Me,Ye,Ae,dt.data):N.isCompressedArrayTexture?I.compressedTexSubImage3D(yt,ne,qe,je,pt,ue,Se,Me,Ye,dt.data):I.texSubImage3D(yt,ne,qe,je,pt,ue,Se,Me,Ye,Ae,dt):w.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,ne,qe,je,ue,Se,Ye,Ae,dt.data):w.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,ne,qe,je,dt.width,dt.height,Ye,dt.data):I.texSubImage2D(I.TEXTURE_2D,ne,qe,je,ue,Se,Ye,Ae,dt);I.pixelStorei(I.UNPACK_ROW_LENGTH,Qe),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Jt),I.pixelStorei(I.UNPACK_SKIP_PIXELS,ui),I.pixelStorei(I.UNPACK_SKIP_ROWS,Ot),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Wi),ne===0&&N.generateMipmaps&&I.generateMipmap(yt),Y.unbindTexture()},this.copyTextureToTexture3D=function(w,N,G=null,H=null,F=0){return nr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,N,G,H,F)},this.initRenderTarget=function(w){Z.get(w).__webglFramebuffer===void 0&&A.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?A.setTextureCube(w,0):w.isData3DTexture?A.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?A.setTexture2DArray(w,0):A.setTexture2D(w,0),Y.unbindTexture()},this.resetState=function(){E=0,b=0,C=null,Y.reset(),it.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return An}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ze._getUnpackColorSpace()}}const gt=256,bt=340,$s=2,Z0=["一","二","三","四","五","六","七","八","九"],K0=["東","南","西","北"],J0=["春","夏","秋","冬","梅","蘭","竹","菊"],Lo="#0a121e",lt="#d41610",Te="#0b7338",Pe="#0c3e82",Ht="#a86f0e";function ur(n,e,t,i,s,r){n.beginPath(),n.moveTo(e+r,t),n.lineTo(e+i-r,t),n.quadraticCurveTo(e+i,t,e+i,t+r),n.lineTo(e+i,t+s-r),n.quadraticCurveTo(e+i,t+s,e+i-r,t+s),n.lineTo(e+r,t+s),n.quadraticCurveTo(e,t+s,e,t+s-r),n.lineTo(e,t+r),n.quadraticCurveTo(e,t,e+r,t),n.closePath()}function j0(n,e){const t=n.createLinearGradient(0,0,gt,bt);e?(t.addColorStop(0,"#fffef7"),t.addColorStop(1,"#f7eccf")):(t.addColorStop(0,"#ffffff"),t.addColorStop(1,"#f5efe0")),n.fillStyle=t,n.fillRect(0,0,gt,bt),n.strokeStyle=e?"rgba(178, 122, 24, 0.55)":"rgba(110, 102, 86, 0.38)",n.lineWidth=4.5,ur(n,12,12,gt-24,bt-24,18),n.stroke()}function Q0(n,e){n.textAlign="center",n.textBaseline="middle",n.fillStyle=Lo,n.font='900 120px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif',n.fillText(Z0[e-1],gt/2,104),n.fillStyle=lt,n.font='900 122px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif',n.fillText("萬",gt/2,236)}function e_(n,e,t,i,s){n.save(),n.translate(e,t),n.fillStyle=s,ur(n,-24/2,-i/2,24,i,9),n.fill(),n.strokeStyle="rgba(10, 18, 30, 0.35)",n.lineWidth=2,n.stroke(),n.fillStyle="rgba(255,255,255,0.52)",n.fillRect(-3.5,-i/2+6,4.5,i-12),n.fillStyle="#ffffff",n.fillRect(-24/2-2,-3.5,28,7),n.fillStyle=s,n.fillRect(-24/2-3,-2,30,4),n.restore()}function t_(n){n.save();const e="#0b5e20";n.strokeStyle=e,n.fillStyle=e,n.lineCap="round",n.lineJoin="round",n.lineWidth=10,n.beginPath(),n.arc(108,62,13,0,Math.PI*2),n.stroke(),n.beginPath(),n.moveTo(118,56),n.quadraticCurveTo(154,72,200,48),n.quadraticCurveTo(164,78,124,72),n.closePath(),n.fill(),n.beginPath(),n.moveTo(106,86),n.lineTo(72,92),n.lineTo(104,98),n.closePath(),n.fill(),n.lineWidth=10,n.beginPath(),n.moveTo(92,198),n.lineTo(58,184),n.stroke(),n.beginPath(),n.arc(46,178,15,0,Math.PI*2),n.stroke(),n.beginPath(),n.moveTo(94,194),n.quadraticCurveTo(68,224,38,232),n.quadraticCurveTo(68,214,86,186),n.closePath(),n.fill(),n.lineWidth=10,n.beginPath(),n.moveTo(168,176),n.lineTo(202,176),n.stroke(),n.beginPath(),n.arc(216,172,15,0,Math.PI*2),n.stroke(),n.lineWidth=11,n.beginPath(),n.moveTo(158,118),n.quadraticCurveTo(188,92,192,118),n.quadraticCurveTo(192,152,166,182),n.stroke(),n.beginPath(),n.moveTo(106,118),n.quadraticCurveTo(72,108,76,134),n.quadraticCurveTo(84,162,92,194),n.stroke(),n.lineWidth=8,n.beginPath(),n.moveTo(104,146),n.quadraticCurveTo(88,166,94,188),n.stroke(),n.beginPath(),n.arc(96,134,4,0,Math.PI*2),n.fill(),n.fillStyle="#f8f4ea",n.strokeStyle=e,n.lineWidth=11,n.beginPath(),n.moveTo(96,186),n.lineTo(116,144),n.lineTo(124,166),n.lineTo(138,146),n.lineTo(146,166),n.lineTo(156,146),n.lineTo(166,156),n.lineTo(164,190),n.quadraticCurveTo(130,196,96,186),n.closePath(),n.fill(),n.stroke(),n.fillStyle=e,n.beginPath(),n.moveTo(92,194),n.lineTo(104,192),n.quadraticCurveTo(116,240,124,280),n.quadraticCurveTo(112,266,92,194),n.closePath(),n.fill(),n.beginPath(),n.moveTo(116,194),n.lineTo(164,190),n.quadraticCurveTo(158,256,174,306),n.quadraticCurveTo(164,308,156,294),n.lineTo(154,212),n.lineTo(144,212),n.lineTo(144,238),n.lineTo(132,236),n.lineTo(132,206),n.lineTo(124,206),n.quadraticCurveTo(144,276,166,322),n.quadraticCurveTo(154,322,144,302),n.quadraticCurveTo(124,252,116,194),n.closePath(),n.fill(),n.fillStyle="#fbf9f2",n.strokeStyle=e,n.lineWidth=11,n.beginPath(),n.ellipse(134,108,30,34,-.08,0,Math.PI*2),n.fill(),n.stroke(),n.strokeStyle=lt,n.lineWidth=8.5,n.beginPath(),n.arc(134,104,11,0,Math.PI*2),n.stroke(),n.restore()}function n_(n){n.save();const e="#0c4d24",t="#f6f2e8",i=(s,r)=>{n.fillStyle=e;for(const a of[s[0][0],s[4][0]])for(const o of r)n.beginPath(),n.arc(a,o,16.5,0,Math.PI*2),n.fill();n.strokeStyle=e,n.lineWidth=28,n.lineCap="round",n.lineJoin="round",n.beginPath(),n.moveTo(s[0][0],s[0][1]);for(let a=1;a<s.length;a++)n.lineTo(s[a][0],s[a][1]);n.stroke(),n.strokeStyle=t,n.lineWidth=10,n.beginPath(),n.moveTo(s[0][0],s[0][1]);for(let a=1;a<s.length;a++)n.lineTo(s[a][0],s[a][1]);n.stroke()};i([[64,58],[64,146],[128,92],[192,146],[192,58]],[76,102,128]),i([[64,282],[64,194],[128,248],[192,194],[192,282]],[212,238,264]),n.restore()}function i_(n,e){if(e===1){t_(n);return}if(e===8){n_(n);return}const t={2:[[128,108,Te,94],[128,232,Pe,94]],3:[[128,102,Pe,90],[82,234,Te,90],[174,234,Te,90]],4:[[86,106,Pe,92],[170,106,Te,92],[86,234,Te,92],[170,234,Pe,92]],5:[[76,102,Te,88],[180,102,Pe,88],[128,170,lt,88],[76,238,Pe,88],[180,238,Te,88]],6:[[74,106,Te,90],[128,106,Te,90],[182,106,Te,90],[74,234,Pe,90],[128,234,Pe,90],[182,234,Pe,90]],7:[[128,72,lt,70],[74,168,Te,72],[128,168,Te,72],[182,168,Te,72],[74,264,Pe,72],[128,264,Pe,72],[182,264,Pe,72]],8:[[68,96,Te,76],[128,96,Te,76],[188,96,Te,76],[98,170,Pe,68],[158,170,Pe,68],[68,244,Te,76],[128,244,Te,76],[188,244,Te,76]],9:[[72,74,lt,70],[128,74,Pe,70],[184,74,Te,70],[72,170,lt,70],[128,170,Pe,70],[184,170,Te,70],[72,266,lt,70],[128,266,Pe,70],[184,266,Te,70]]};for(const[i,s,r,a]of t[e]??[])e_(n,i,s,a,r)}function nc(n,e,t,i,s,r){n.save(),n.translate(e,t),n.fillStyle=s,n.beginPath(),n.arc(0,0,i,0,Math.PI*2),n.fill(),n.strokeStyle="rgba(10, 18, 30, 0.42)",n.lineWidth=Math.max(2,i*.08),n.stroke(),n.strokeStyle="#ffffff",n.lineWidth=Math.max(3,i*.15),n.beginPath(),n.arc(0,0,i*.67,0,Math.PI*2),n.stroke(),n.fillStyle=r,n.beginPath(),n.arc(0,0,i*.44,0,Math.PI*2),n.fill(),n.fillStyle="#ffffff",n.beginPath(),n.arc(0,0,i*.16,0,Math.PI*2),n.fill(),n.restore()}function s_(n,e){if(e===1){nc(n,gt/2,bt/2,78,Te,lt),n.save(),n.translate(gt/2,bt/2),n.fillStyle="#fdfbf4";for(let i=0;i<8;i++){const s=i*Math.PI/4;n.beginPath(),n.arc(Math.cos(s)*53,Math.sin(s)*53,6,0,Math.PI*2),n.fill()}n.restore();return}const t={2:[[128,108,44,Te,Pe],[128,232,44,Pe,lt]],3:[[78,86,36,Pe,Te],[128,170,36,lt,Ht],[178,254,36,Te,Pe]],4:[[82,106,38,Pe,Te],[174,106,38,Te,Pe],[82,234,38,Te,Pe],[174,234,38,Pe,Te]],5:[[76,94,34,Pe,Te],[180,94,34,Te,Pe],[128,170,34,lt,Ht],[76,246,34,Te,Pe],[180,246,34,Pe,Te]],6:[[84,82,34,Te,Pe],[172,82,34,Te,Pe],[84,184,34,lt,Ht],[172,184,34,lt,Ht],[84,260,34,lt,Ht],[172,260,34,lt,Ht]],7:[[74,72,28,Te,Pe],[128,92,28,Te,Pe],[182,112,28,Te,Pe],[84,192,31,lt,Ht],[172,192,31,lt,Ht],[84,266,31,lt,Ht],[172,266,31,lt,Ht]],8:[[84,68,29,Pe,Te],[172,68,29,Pe,Te],[84,136,29,Pe,Te],[172,136,29,Pe,Te],[84,204,29,Pe,Te],[172,204,29,Pe,Te],[84,272,29,Pe,Te],[172,272,29,Pe,Te]],9:[[68,76,28,Pe,Te],[128,76,28,Pe,Te],[188,76,28,Pe,Te],[68,170,28,lt,Ht],[128,170,28,lt,Ht],[188,170,28,lt,Ht],[68,264,28,Te,Pe],[128,264,28,Te,Pe],[188,264,28,Te,Pe]]};for(const[i,s,r,a,o]of t[e]??[])nc(n,i,s,r,a,o)}function r_(n,e){if(n.textAlign="center",n.textBaseline="middle",e>=27&&e<=30){n.fillStyle=Lo,n.font='bold 156px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif',n.fillText(K0[e-27],gt/2,bt/2+4);return}if(e===31)n.fillStyle=lt,n.font='bold 162px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif',n.fillText("中",gt/2,bt/2+4);else if(e===32)n.fillStyle=Te,n.font='bold 152px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif',n.fillText("發",gt/2,bt/2+4);else if(e===33){n.strokeStyle=Pe,n.lineWidth=9,ur(n,36,40,gt-72,bt-80,16),n.stroke(),n.lineWidth=3.5,ur(n,50,54,gt-100,bt-108,10),n.stroke();const t=[[58,62,1,1],[gt-58,62,-1,1],[58,bt-62,1,-1],[gt-58,bt-62,-1,-1]];n.strokeStyle="rgba(29, 78, 137, 0.78)",n.lineWidth=3;for(const[i,s,r,a]of t)n.beginPath(),n.moveTo(i,s+a*24),n.lineTo(i,s),n.lineTo(i+r*24,s),n.moveTo(i+r*8,s+a*16),n.lineTo(i+r*8,s+a*8),n.lineTo(i+r*16,s+a*8),n.stroke();n.strokeStyle="rgba(29, 78, 137, 0.22)",n.lineWidth=2.5,n.beginPath(),n.arc(gt/2,bt/2,34,0,Math.PI*2),n.stroke();for(let i=0;i<8;i++){const s=i*Math.PI/4;n.beginPath(),n.ellipse(gt/2+Math.cos(s)*18,bt/2+Math.sin(s)*18,10,5,s,0,Math.PI*2),n.stroke()}}}function ra(n,e,t,i,s){n.save(),n.translate(e,t),n.strokeStyle=s,n.fillStyle="#faf7ef",n.lineWidth=6.5,n.lineJoin="round";for(let r=0;r<5;r++){const a=r*Math.PI*2/5-Math.PI/2;n.beginPath(),n.arc(Math.cos(a)*i*.56,Math.sin(a)*i*.56,i*.44,0,Math.PI*2),n.fill(),n.stroke()}n.beginPath(),n.arc(0,0,i*.28,0,Math.PI*2),n.fill(),n.stroke(),n.restore()}function tn(n,e,t,i,s,r,a,o,l,c,h=7){n.save(),n.strokeStyle=c,n.fillStyle="#faf7ef",n.lineWidth=h,n.lineCap="round",n.lineJoin="round",n.beginPath(),n.moveTo(e,t),n.quadraticCurveTo(i,s,r,a),n.quadraticCurveTo(o,l,e,t),n.closePath(),n.fill(),n.stroke(),n.restore()}function a_(n,e){n.save();const t="#105420",i="#cc1b1b",s="#14338c";switch(n.lineCap="round",n.lineJoin="round",e){case 0:{n.strokeStyle=t,n.lineWidth=9,n.beginPath(),n.moveTo(148,294),n.quadraticCurveTo(166,250,148,212),n.stroke(),tn(n,148,224,92,186,48,214,96,240,t,8),tn(n,146,242,118,246,102,274,134,272,t,7.5),tn(n,152,218,188,178,208,192,194,228,t,8),n.strokeStyle=i,n.fillStyle="#faf7ef",n.lineWidth=7.5,n.beginPath(),n.moveTo(76,128),n.quadraticCurveTo(72,176,124,186),n.quadraticCurveTo(176,182,172,142),n.quadraticCurveTo(158,114,118,118),n.quadraticCurveTo(96,114,76,128),n.closePath(),n.fill(),n.stroke(),n.lineWidth=6.5,n.beginPath(),n.ellipse(122,150,32,22,.15,0,Math.PI*2),n.stroke(),n.beginPath(),n.ellipse(124,148,16,11,.2,0,Math.PI*2),n.stroke(),n.beginPath(),n.arc(124,148,4.5,0,Math.PI*2),n.fillStyle=i,n.fill();break}case 1:{n.strokeStyle=t,n.lineWidth=8.5,n.beginPath(),n.moveTo(52,206),n.quadraticCurveTo(46,146,114,124),n.stroke(),n.beginPath(),n.moveTo(166,206),n.quadraticCurveTo(212,212,208,256),n.stroke(),n.beginPath(),n.moveTo(68,274),n.quadraticCurveTo(106,232,148,268),n.moveTo(126,292),n.quadraticCurveTo(168,266,174,228),n.moveTo(102,286),n.quadraticCurveTo(122,254,144,284),n.stroke(),n.strokeStyle=i,n.fillStyle="#faf7ef",n.lineWidth=7.5,n.beginPath(),n.ellipse(144,198,28,36,.5,0,Math.PI*2),n.fill(),n.stroke(),n.beginPath(),n.moveTo(118,150),n.quadraticCurveTo(154,184,132,234),n.quadraticCurveTo(86,222,92,182),n.quadraticCurveTo(96,162,118,150),n.closePath(),n.fill(),n.stroke(),n.beginPath(),n.moveTo(116,168),n.quadraticCurveTo(136,194,122,218),n.quadraticCurveTo(104,204,116,168),n.closePath(),n.stroke();break}case 2:{n.strokeStyle=t,n.lineWidth=8.5,n.beginPath(),n.moveTo(128,170),n.quadraticCurveTo(136,116,86,102),n.stroke(),tn(n,126,164,96,144,72,164,98,178,t,7.5),tn(n,130,164,160,138,186,156,162,176,t,7.5),n.strokeStyle=t,n.lineWidth=8.5,n.beginPath(),n.moveTo(128,250),n.lineTo(128,294),n.stroke(),tn(n,124,258,86,240,62,266,92,276,t,7.5),tn(n,132,258,172,240,198,266,168,278,t,7.5),n.strokeStyle=i,n.fillStyle="#faf7ef",n.lineWidth=7.5,n.beginPath(),n.arc(150,212,28,0,Math.PI*2),n.fill(),n.stroke(),n.beginPath(),n.arc(112,216,30,0,Math.PI*2),n.fill(),n.stroke(),n.lineWidth=5,n.beginPath(),n.arc(108,212,10,.4,2.5),n.stroke(),n.beginPath(),n.arc(154,208,8,-.5,1.5),n.stroke();break}case 3:{ra(n,102,134,28,i),n.strokeStyle=t,n.lineWidth=8,n.beginPath(),n.moveTo(132,292),n.quadraticCurveTo(106,224,52,264),n.moveTo(136,292),n.quadraticCurveTo(118,212,68,218),n.moveTo(128,292),n.quadraticCurveTo(114,246,86,288),n.moveTo(126,286),n.quadraticCurveTo(124,218,102,166),n.moveTo(140,292),n.quadraticCurveTo(148,174,204,162),n.moveTo(146,292),n.quadraticCurveTo(156,222,198,224),n.moveTo(150,292),n.quadraticCurveTo(170,248,192,284),n.stroke(),tn(n,118,192,90,174,68,184,92,200,t,6.5),tn(n,186,224,204,206,212,228,196,242,t,6.5);break}case 4:{n.strokeStyle=t,n.lineWidth=7.5,n.beginPath(),n.moveTo(78,296),n.lineTo(138,236),n.lineTo(192,152),n.moveTo(138,236),n.lineTo(158,134),n.moveTo(116,258),n.lineTo(54,206),n.moveTo(138,236),n.lineTo(206,256),n.stroke();const r=[[152,148],[166,166],[146,182],[178,184],[94,202],[74,214],[62,236],[84,246],[184,242],[200,266],[174,274],[110,286]];n.fillStyle="#faf7ef",n.lineWidth=5.5;for(const[a,o]of r)n.beginPath(),n.arc(a,o,8.5,0,Math.PI*2),n.fill(),n.stroke();ra(n,118,234,24,i),ra(n,164,242,22,i);break}case 5:{n.strokeStyle=t,n.lineWidth=7.5,n.beginPath(),n.moveTo(92,298),n.quadraticCurveTo(126,206,174,110),n.moveTo(96,298),n.quadraticCurveTo(134,200,214,198),n.moveTo(96,298),n.quadraticCurveTo(148,278,204,292),n.moveTo(92,298),n.quadraticCurveTo(86,224,42,198),n.moveTo(90,298),n.quadraticCurveTo(72,252,46,244),n.stroke(),n.strokeStyle=s,n.lineWidth=6.5,n.beginPath(),n.moveTo(156,242),n.lineTo(188,216),n.moveTo(156,242),n.lineTo(166,222),n.moveTo(156,242),n.lineTo(142,234),n.stroke(),n.strokeStyle=i,n.lineWidth=6.5,n.beginPath(),n.moveTo(144,260),n.quadraticCurveTo(172,244,198,262),n.moveTo(154,268),n.lineTo(184,268),n.stroke();break}case 6:{n.strokeStyle=t,n.lineWidth=8.5,n.beginPath(),n.moveTo(86,300),n.lineTo(146,152),n.moveTo(116,300),n.lineTo(192,146),n.stroke(),n.lineWidth=6;const r=[[96,264,114,272],[116,214,134,222],[136,250,156,258],[160,200,180,208]];for(const[o,l,c,h]of r)n.beginPath(),n.moveTo(o,l),n.lineTo(c,h),n.stroke();const a=(o,l,c,h)=>{n.save(),n.translate(o,l),n.rotate(c),n.fillStyle=t,n.beginPath(),n.moveTo(0,0),n.quadraticCurveTo(h*.45,-7,h,0),n.quadraticCurveTo(h*.45,7,0,0),n.closePath(),n.fill(),n.restore()};a(178,168,-.5,48),a(178,168,-.1,46),a(178,168,.35,42),a(118,210,-2.5,50),a(118,210,-2.9,46),a(118,210,-2.1,40),a(94,262,-2.6,52),a(94,262,-3,44),a(152,248,-.2,52),a(152,248,.25,48),a(152,248,.7,42);break}case 7:{n.strokeStyle=t,n.lineWidth=8,n.beginPath(),n.moveTo(164,294),n.quadraticCurveTo(148,244,128,214),n.moveTo(164,294),n.quadraticCurveTo(188,254,206,224),n.moveTo(156,276),n.quadraticCurveTo(106,266,62,286),n.moveTo(144,250),n.quadraticCurveTo(96,232,62,246),n.stroke(),tn(n,138,258,94,240,68,262,102,276,t,6.5),tn(n,168,262,198,234,212,252,194,276,t,6.5),n.save(),n.translate(124,198),n.strokeStyle=s,n.fillStyle="#faf7ef",n.lineWidth=6.5;const r=[-2.7,-2.2,-1.6,-1,-.4,.2,.8,1.5,2.2,2.8];for(const a of r)n.save(),n.rotate(a),n.beginPath(),n.moveTo(0,0),n.quadraticCurveTo(14,-18,0,-54),n.quadraticCurveTo(-14,-18,0,0),n.closePath(),n.fill(),n.stroke(),n.restore();n.fillStyle=s,n.beginPath(),n.arc(0,0,12,0,Math.PI*2),n.fill(),n.restore();break}}n.restore()}function o_(n,e){const t=e-34,i=t<4,s=t%4+1,r=J0[t],a="#cc1b1b",o="#105420";i?(n.fillStyle=Lo,n.font='900 62px "Georgia", "Times New Roman", serif',n.textAlign="left",n.textBaseline="top",n.fillText(String(s),32,26),n.fillStyle=a,n.font='900 72px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif',n.textAlign="right",n.textBaseline="top",n.fillText(r,gt-28,22)):(n.fillStyle=a,n.font='900 72px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif',n.textAlign="left",n.textBaseline="top",n.fillText(r,28,22),n.fillStyle=o,n.font='900 62px "Georgia", "Times New Roman", serif',n.textAlign="right",n.textBaseline="top",n.fillText(String(s),gt-32,26)),a_(n,t)}function dh(n){const e=document.createElement("canvas");e.width=gt*$s,e.height=bt*$s;const t=e.getContext("2d");t.scale($s,$s),t.imageSmoothingEnabled=!0,t.imageSmoothingQuality="high";const i=n>=34&&n<oc;return j0(t,i),n>=0&&n<=8?Q0(t,n+1):n>=9&&n<=17?i_(t,n-9+1):n>=18&&n<=26?s_(t,n-18+1):n>=27&&n<=33?r_(t,n):i&&o_(t,n),e}const ic=new Map;function sc(n){const e=ic.get(n);if(e)return e;const t=dh(n).toDataURL("image/png");return ic.set(n,t),t}class l_{textures=new Map;maxAnisotropy;constructor(e=4){this.maxAnisotropy=e}getFaceTexture(e){const t=this.textures.get(e);if(t)return t;const i=dh(e),s=new yo(i);return s.colorSpace=Ct,s.anisotropy=this.maxAnisotropy,s.minFilter=Gn,s.magFilter=rn,s.generateMipmaps=!0,s.needsUpdate=!0,this.textures.set(e,s),s}dispose(){for(const e of this.textures.values())e.dispose();this.textures.clear()}}function c_(){const e=document.createElement("canvas");e.width=1024,e.height=1024;const t=e.getContext("2d"),i=t.createRadialGradient(1024/2,1024/2,80,1024/2,1024/2,1024*.72);i.addColorStop(0,"#3d7d74"),i.addColorStop(.55,"#2b615a"),i.addColorStop(1,"#1c443f"),t.fillStyle=i,t.fillRect(0,0,1024,1024),t.fillStyle="rgba(255, 255, 255, 0.025)";for(let r=0;r<1024;r+=4)t.fillRect(0,r,1024,1);t.fillStyle="rgba(0, 0, 0, 0.03)";for(let r=0;r<1024;r+=4)t.fillRect(r,0,1,1024);t.strokeStyle="rgba(218, 185, 112, 0.28)",t.lineWidth=4,t.strokeRect(42,42,940,940),t.strokeStyle="rgba(218, 185, 112, 0.14)",t.lineWidth=2,t.strokeRect(54,54,916,916),t.strokeStyle="rgba(218, 185, 112, 0.22)",t.lineWidth=3,t.beginPath(),t.arc(1024/2,1024/2,116,0,Math.PI*2),t.stroke();const s=new yo(e);return s.colorSpace=Ct,s.needsUpdate=!0,s}function h_(){const n=document.createElement("canvas");n.width=512,n.height=512;const e=n.getContext("2d"),t=e.createLinearGradient(0,0,512,0);t.addColorStop(0,"#4a1f16"),t.addColorStop(.3,"#5d271c"),t.addColorStop(.65,"#421b13"),t.addColorStop(1,"#552419"),e.fillStyle=t,e.fillRect(0,0,512,512);for(let s=0;s<120;s++){const r=s*512/120;e.strokeStyle=s%2===0?"rgba(20, 6, 3, 0.18)":"rgba(135, 65, 42, 0.12)",e.lineWidth=1.5+s%3,e.beginPath(),e.moveTo(0,r),e.bezierCurveTo(170,r+(s%5-2)*4,340,r-(s%5-2)*4,512,r),e.stroke()}const i=new yo(n);return i.colorSpace=Ct,i.wrapS=is,i.wrapT=is,i.needsUpdate=!0,i}const Fn=.78,bi=1.04,qt=.48;function rc(n,e,t,i=.08){const s=new eh,r=n/2-i,a=e/2-i;s.moveTo(-r,-e/2),s.lineTo(r,-e/2),s.quadraticCurveTo(n/2,-e/2,n/2,-a),s.lineTo(n/2,a),s.quadraticCurveTo(n/2,e/2,r,e/2),s.lineTo(-r,e/2),s.quadraticCurveTo(-n/2,e/2,-n/2,a),s.lineTo(-n/2,-a),s.quadraticCurveTo(-n/2,-e/2,-r,-e/2);const o={depth:t*.72,bevelEnabled:!0,bevelThickness:t*.14,bevelSize:.04,bevelSegments:2,curveSegments:6},l=new Ao(s,o);return l.center(),l.rotateX(-Math.PI/2),l}class u_{container;callbacks;renderer;scene;camera;atlas;tileBodyGeom;tileBackGeom;tileFaceGeom;ivoryMat;jadeBackMat;faceMaterials=new Map;seatGroups;dynamicTilesGroup=new Ut;vfxGroup=new Ut;chengBaoGroup=new Ut;compassArrows;lastDiscardArrow;humanHandTiles=[];canHumanDiscard=!1;hoveredIndex=-1;selectedIndex=-1;draggingIndex=-1;dragStartY=0;lastTapIndex=-1;lastTapTime=0;tenpaiDotGeom=new Ro(.085,10,10);tenpaiDotMat=new si({color:"#63f5b4"});lastPreviewTile=null;raycaster=new uf;pointerNdc=new ae;flyingFlowers=[];particles=[];chengBaoLines=[];lastDiscardWorldPos=null;rafId=0;clock=new hf;disposed=!1;constructor(e,t){this.container=e,this.callbacks=t,this.scene=new xd,this.scene.background=new $e("#102322"),this.camera=new $t(38,1,.1,100),this.renderer=new Y0({antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Tc,this.renderer.toneMapping=Ac,this.renderer.toneMappingExposure=1.08,e.appendChild(this.renderer.domElement),this.atlas=new l_(Math.min(16,this.renderer.capabilities.getMaxAnisotropy())),this.tileBodyGeom=rc(Fn,bi,qt*.78),this.tileBackGeom=rc(Fn*.99,bi*.99,qt*.3),this.tileFaceGeom=new gs(Fn*.88,bi*.88),this.tileFaceGeom.rotateX(-Math.PI/2),this.ivoryMat=new Un({color:"#f5efe0",roughness:.28,metalness:.04}),this.jadeBackMat=new Un({color:"#1f7a5c",roughness:.22,metalness:.08}),this.setupLighting(),this.setupTable(),this.compassArrows=this.setupCenterCompass(),this.lastDiscardArrow=this.createLastDiscardArrow(),this.scene.add(this.lastDiscardArrow),this.seatGroups=[new Ut,new Ut,new Ut,new Ut],this.seatGroups.forEach((i,s)=>{i.rotation.y=s*(Math.PI/2),this.dynamicTilesGroup.add(i)}),this.scene.add(this.dynamicTilesGroup),this.scene.add(this.chengBaoGroup),this.scene.add(this.vfxGroup),this.handleResize(),this.bindEvents(),this.startLoop()}setupLighting(){const e=new af("#fff9eb","#183834",.85);this.scene.add(e);const t=new bl("#fff7e6",1.45);t.position.set(6,18,9),t.castShadow=!0,t.shadow.mapSize.width=2048,t.shadow.mapSize.height=2048,t.shadow.camera.near=2,t.shadow.camera.far=36;const i=11.5;t.shadow.camera.left=-i,t.shadow.camera.right=i,t.shadow.camera.top=i,t.shadow.camera.bottom=-i,t.shadow.bias=-6e-4,this.scene.add(t);const s=new bl("#a8e0d5",.35);s.position.set(-8,10,-10),this.scene.add(s)}setupTable(){const e=c_(),t=h_(),i=new nn(18,.4,18),s=new Un({map:e,roughness:.78,metalness:.04}),r=new st(i,s);r.position.y=-.2,r.receiveShadow=!0,this.scene.add(r);const a=new Un({map:t,roughness:.35,metalness:.12}),o=1.05,l=.62,c=18,h=c+o*2,u=new nn(h,l,o),d=new nn(o,l,c),f=new st(u,a);f.position.set(0,.08,-9.525),f.receiveShadow=!0,f.castShadow=!0,this.scene.add(f);const g=new st(u,a);g.position.set(0,.08,c/2+o/2),g.receiveShadow=!0,g.castShadow=!0,this.scene.add(g);const _=new st(d,a);_.position.set(-9.525,.08,0),_.receiveShadow=!0,_.castShadow=!0,this.scene.add(_);const m=new st(d,a);m.position.set(c/2+o/2,.08,0),m.receiveShadow=!0,m.castShadow=!0,this.scene.add(m);const p=new Un({color:"#cfa44c",roughness:.28,metalness:.78}),x=new nn(1.12,.66,1.12),M=c/2+o/2;for(const v of[-1,1])for(const P of[-1,1]){const E=new st(x,p);E.position.set(v*M,.09,P*M),this.scene.add(E)}}setupCenterCompass(){const e=new Ut;e.position.set(0,.03,0);const t=new nn(2.45,.08,2.45),i=new Un({color:"#1b3532",roughness:.4,metalness:.25}),s=new st(t,i);s.receiveShadow=!0,e.add(s);const r=new Co(.95,1.05,32);r.rotateX(-Math.PI/2);const a=new si({color:"#d4ab59"}),o=new st(r,a);o.position.y=.05,e.add(o);const l=new nn(1.05,.04,.14),c=[],h=[[0,1.08,0],[1.08,0,Math.PI/2],[0,-1.08,0],[-1.08,0,Math.PI/2]];for(const[u,d,f]of h){const g=new si({color:"#355c56"}),_=new st(l,g);_.position.set(u,.055,d),_.rotation.y=f,e.add(_),c.push(_)}return this.scene.add(e),c}createLastDiscardArrow(){const e=new Ut,t=new Un({color:"#ffca45",emissive:"#e08b00",emissiveIntensity:.75,roughness:.2,metalness:.4}),i=new st(new To(.22,.48,4),t);i.rotation.x=Math.PI,i.position.y=.24,e.add(i);const s=new st(new pr(.07,.07,.3,8),t);return s.position.y=.6,e.add(s),e.visible=!1,e}getFaceMaterial(e,t=!1){if(!t){const s=this.faceMaterials.get(e);if(s)return s}const i=new Un({map:this.atlas.getFaceTexture(e),roughness:.44,metalness:.01});return t||this.faceMaterials.set(e,i),i}createTileMesh(e,t={}){const i=new Ut,s=t.scale??1,r=new st(this.tileBodyGeom,this.ivoryMat);r.position.y=qt*.1,r.castShadow=!0,r.receiveShadow=!0,i.add(r);const a=new st(this.tileBackGeom,this.jadeBackMat);a.position.y=-qt*.28,a.castShadow=!0,a.receiveShadow=!0,i.add(a);let o=null;if(e!==null&&e>=0){o=this.getFaceMaterial(e,t.uniqueFaceMat??!1);const l=new st(this.tileFaceGeom,o);l.position.y=qt*.51,i.add(l)}return i.scale.setScalar(s),{group:i,faceMat:o}}syncState(e,t,i,s){this.canHumanDiscard=i,this.hoveredIndex=-1,this.selectedIndex=-1,this.draggingIndex=-1,this.notifyPreview(null);for(const o of this.seatGroups)for(;o.children.length>0;)o.remove(o.children[0]);this.humanHandTiles=[];for(let o=0;o<4;o++)this.compassArrows[o].material.color.set(o===e.currentPlayer&&e.phase!=="FINISHED"?"#ffd15c":"#325a54");const r=e.phase==="FINISHED"&&t!==null;let a=null;e.lastAction?.type==="DISCARD"&&e.players[e.lastAction.playerId].discards.length>0?a=e.lastAction.playerId:e.pendingTrigger==="DISCARD"&&e.pendingFromPlayer!==null&&(a=e.pendingFromPlayer),this.lastDiscardWorldPos=null;for(let o=0;o<4;o++){const l=o,c=this.seatGroups[l],h=e.players[l],u=.8,d=Fn*u*1.035,f=bi*u*1.035,g=2.4;h.discards.forEach((y,R)=>{const B=Math.floor(R/6),O=R%6,{group:z}=this.createTileMesh(y,{scale:u}),$=(O-2.5)*d,k=g+B*f;if(z.position.set($,qt*u/2+.01,k),c.add(z),l===a&&R===h.discards.length-1){c.updateMatrixWorld(!0);const te=new L($,qt*u+.18,k);this.lastDiscardWorldPos=te.applyMatrix4(c.matrixWorld)}});const _=.76,m=Fn*_*1.03,p=.16,x=.32,M=h.melds.length,v=h.flowers.length,P=h.melds.reduce((y,R)=>y+R.tiles.length,0),E=P>0?(P-1)*m+Math.max(0,M-1)*p:0,b=v>0?(v-1)*m:0,C=E>0&&b>0?b+x+E+m:Math.max(E,b)+(P+v>0?m:0),T=E>0&&b>0&&C>8.4;if(v>0){const y=T?5.34:6.22,R=T?-b/2:-(C-m)/2;h.flowers.forEach((B,O)=>{const{group:z}=this.createTileMesh(B,{scale:_}),$=R+O*m;z.position.set($,qt*_/2+.01,y),c.add(z)})}if(M>0){let R=T?-E/2:v>0?-(C-m)/2+b+m+x:-E/2;for(const B of h.melds){const O=B.type==="AN_GANG"&&l!==0&&!r,z=B.type==="AN_GANG"&&r&&t?t.players[l].melds.find($=>$.type==="AN_GANG")?.tiles??B.tiles:B.tiles;for(let $=0;$<z.length;$++){const k=z[$],te=O||B.type==="AN_GANG"&&($===0||$===3),{group:V}=this.createTileMesh(te?null:k,{scale:_});te&&(V.rotation.z=Math.PI),V.position.set(R,qt*_/2+.01,6.22),c.add(V),R+=m}R+=p}}l===0?this.renderHumanHand(e,c,s):this.renderOpponentHand(l,h.handCount,r&&t?t.players[l].hand:null,c)}this.lastDiscardArrow.visible=this.lastDiscardWorldPos!==null,this.updateChengBaoLines(e.feedMatrix,e.config.chengBaoThreshold)}renderHumanHand(e,t,i){const s=[...e.myHand];let r=!1;if(e.myLastDrawnTile!==null&&s.length%3===2){const d=s.lastIndexOf(e.myLastDrawnTile);d!==-1&&(s.splice(d,1),s.push(e.myLastDrawnTile),r=!0)}const a=1.06,o=Fn*a*1.035,c=-((s.length-1)*o+(r?.32:0))/2,h=7.75,u=.66;s.forEach((d,f)=>{const{group:g,faceMat:_}=this.createTileMesh(d,{scale:a,uniqueFaceMat:!0}),m=r&&f===s.length-1?.34:0,p=c+f*o+m;if(g.rotation.x=Math.PI*.34,g.position.set(p,u,h),g.userData={handIndex:f,tileKind:d},i?.has(d)){const x=new st(this.tenpaiDotGeom,this.tenpaiDotMat);x.position.set(0,qt*.56,-bi*.62),g.add(x)}t.add(g),_&&this.humanHandTiles.push({group:g,tileKind:d,basePos:new L(p,u,h),targetLift:0,currentLift:0,faceMat:_})})}renderOpponentHand(e,t,i,s){const a=Fn*.88*1.03,l=-((t-1)*a)/2,c=7.45;for(let h=0;h<t;h++){const u=i?i[h]??null:null,{group:d}=this.createTileMesh(u,{scale:.88});i?d.position.set(l+h*a,qt*.88/2+.01,c):(d.rotation.x=-Math.PI/2,d.position.set(l+h*a,bi*.88/2+.01,c)),s.add(d)}}getFlowerLocalPosition(e,t){const i=Fn*t*1.03,s=(e-1.5)*i;return new L(s,qt*t/2+.01,6.22)}triggerFlowerEffect(e,t,i){const s=this.seatGroups[e];s.updateMatrixWorld(!0);const r=new L(0,.9,6.4),o=this.getFlowerLocalPosition(i,.76),l=r.applyMatrix4(s.matrixWorld),c=o.applyMatrix4(s.matrixWorld),{group:h}=this.createTileMesh(t,{scale:.9});h.position.copy(l),this.vfxGroup.add(h),this.flyingFlowers.push({mesh:h,start:l,end:c,elapsed:0,duration:.52})}spawnSparkBurst(e){const t=new bo(.11,0);for(let i=0;i<14;i++){const s=new si({color:i%2===0?"#ffd866":"#5ef2c2",transparent:!0,opacity:1}),r=new st(t,s);r.position.copy(e),this.vfxGroup.add(r);const a=i/14*Math.PI*2+Math.random()*.3,o=1.6+Math.random()*1.8;this.particles.push({mesh:r,vel:new L(Math.cos(a)*o,2.2+Math.random()*1.8,Math.sin(a)*o),life:0,maxLife:.55+Math.random()*.2})}}updateChengBaoLines(e,t){for(const s of this.chengBaoLines)this.chengBaoGroup.remove(s.mesh),s.mesh.geometry.dispose(),s.mat.dispose();if(this.chengBaoLines=[],t<=0)return;const i=s=>{const r=s*(Math.PI/2);return new L(0,.25,6).applyAxisAngle(new L(0,1,0),r)};for(let s=0;s<4;s++)for(let r=0;r<4;r++){if(s===r)continue;const a=e[s]?.[r]??0;if(a<t-1)continue;const o=a>=t,l=i(s),c=i(r),h=l.clone().add(c).multiplyScalar(.5);h.y=o?1.35:.95;const u=new Eo(l,h,c),d=new Po(u,28,o?.085:.055,8,!1),f=new si({color:o?"#ff2a2a":"#ff5a36",transparent:!0,opacity:o?.92:.65}),g=new st(d,f);this.chengBaoGroup.add(g),this.chengBaoLines.push({mesh:g,mat:f,locked:o})}}bindEvents(){const e=this.renderer.domElement;e.addEventListener("pointermove",this.onPointerMove),e.addEventListener("pointerdown",this.onPointerDown),e.addEventListener("pointerup",this.onPointerUp),window.addEventListener("resize",this.handleResize)}pickHandTileIndex(e,t){if(this.humanHandTiles.length===0)return-1;const i=this.renderer.domElement.getBoundingClientRect();this.pointerNdc.x=(e-i.left)/i.width*2-1,this.pointerNdc.y=-((t-i.top)/i.height)*2+1,this.raycaster.setFromCamera(this.pointerNdc,this.camera);const s=this.humanHandTiles.map(o=>o.group),r=this.raycaster.intersectObjects(s,!0);if(r.length===0)return-1;let a=r[0].object;for(;a;){if(typeof a.userData?.handIndex=="number")return a.userData.handIndex;a=a.parent}return-1}notifyPreview(e){e!==this.lastPreviewTile&&(this.lastPreviewTile=e,this.callbacks.onTilePreview?.(e))}onPointerMove=e=>{if(this.draggingIndex!==-1&&this.canHumanDiscard&&e.clientY-this.dragStartY<-38){const s=this.humanHandTiles[this.draggingIndex];this.draggingIndex=-1,s&&this.callbacks.onTileDiscard(s.tileKind);return}const t=this.pickHandTileIndex(e.clientX,e.clientY);if(this.hoveredIndex=t,this.renderer.domElement.style.cursor=t!==-1&&this.canHumanDiscard?"pointer":"default",this.canHumanDiscard){const i=t!==-1?t:this.selectedIndex,s=i!==-1?this.humanHandTiles[i]?.tileKind??null:null;this.notifyPreview(s)}};onPointerDown=e=>{if(!this.canHumanDiscard)return;const t=this.pickHandTileIndex(e.clientX,e.clientY);if(t===-1){this.selectedIndex=-1,this.notifyPreview(null);return}const i=performance.now();if(t===this.selectedIndex||t===this.lastTapIndex&&i-this.lastTapTime<360){const s=this.humanHandTiles[t];this.selectedIndex=-1,this.draggingIndex=-1,this.notifyPreview(null),s&&this.callbacks.onTileDiscard(s.tileKind);return}this.selectedIndex=t,this.draggingIndex=t,this.dragStartY=e.clientY,this.lastTapIndex=t,this.lastTapTime=i,this.notifyPreview(this.humanHandTiles[t]?.tileKind??null),this.callbacks.onTileSelect()};onPointerUp=()=>{this.draggingIndex=-1};handleResize=()=>{const e=this.container.clientWidth||window.innerWidth,t=this.container.clientHeight||window.innerHeight,i=e/Math.max(1,t);if(this.camera.aspect=i,i>=1.35)this.camera.fov=38,this.camera.position.set(0,15.2,17.8),this.camera.lookAt(0,-.35,1.05);else if(i>=.95)this.camera.fov=43,this.camera.position.set(0,17,19.6),this.camera.lookAt(0,-.3,1);else{const s=Math.min(1.55,1.08/Math.max(.45,i));this.camera.fov=46,this.camera.position.set(0,15.6*s,18*s),this.camera.lookAt(0,-.2,1.25)}this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t)};startLoop(){const e=()=>{if(this.disposed)return;this.rafId=requestAnimationFrame(e);const t=Math.min(.05,this.clock.getDelta()),i=this.clock.elapsedTime;this.humanHandTiles.forEach((s,r)=>{const a=r===this.selectedIndex,o=r===this.hoveredIndex&&this.canHumanDiscard;s.targetLift=a?.44:o?.22:0,s.currentLift+=(s.targetLift-s.currentLift)*Math.min(1,t*16),s.group.position.y=s.basePos.y+s.currentLift,s.group.position.z=s.basePos.z-s.currentLift*.35,a?(s.faceMat.emissive.set("#6e4f00"),s.faceMat.emissiveIntensity=.35):o?(s.faceMat.emissive.set("#3d3200"),s.faceMat.emissiveIntensity=.22):(s.faceMat.emissive.set("#000000"),s.faceMat.emissiveIntensity=0)}),this.lastDiscardWorldPos&&(this.lastDiscardArrow.position.set(this.lastDiscardWorldPos.x,this.lastDiscardWorldPos.y+.32+Math.sin(i*6.5)*.16,this.lastDiscardWorldPos.z),this.lastDiscardArrow.rotation.y=i*2.2);for(let s=this.flyingFlowers.length-1;s>=0;s--){const r=this.flyingFlowers[s];r.elapsed+=t;const a=Math.min(1,r.elapsed/r.duration),o=new L().lerpVectors(r.start,r.end,a);o.y+=Math.sin(a*Math.PI)*2.8,r.mesh.position.copy(o),r.mesh.rotation.y=a*Math.PI*2,a>=1&&(this.spawnSparkBurst(r.end),this.vfxGroup.remove(r.mesh),this.flyingFlowers.splice(s,1))}for(let s=this.particles.length-1;s>=0;s--){const r=this.particles[s];r.life+=t,r.vel.y-=7.5*t,r.mesh.position.addScaledVector(r.vel,t);const a=1-r.life/r.maxLife;r.mesh.material.opacity=Math.max(0,a),r.mesh.scale.setScalar(Math.max(.01,a)),r.life>=r.maxLife&&(this.vfxGroup.remove(r.mesh),r.mesh.material.dispose(),this.particles.splice(s,1))}for(const s of this.chengBaoLines)s.locked||(s.mat.opacity=.28+(Math.sin(i*5.2)*.5+.5)*.62);this.renderer.render(this.scene,this.camera)};this.rafId=requestAnimationFrame(e)}dispose(){this.disposed=!0,cancelAnimationFrame(this.rafId);const e=this.renderer.domElement;e.removeEventListener("pointermove",this.onPointerMove),e.removeEventListener("pointerdown",this.onPointerDown),e.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("resize",this.handleResize),this.atlas.dispose(),this.tileBodyGeom.dispose(),this.tileBackGeom.dispose(),this.tileFaceGeom.dispose(),this.ivoryMat.dispose(),this.jadeBackMat.dispose();for(const t of this.faceMaterials.values())t.dispose();this.renderer.dispose(),e.remove()}}const Ki=["我 (南)","右家 · AI","对家 · AI","左家 · AI"],ac=["东","南","西","北"];class d_{scene;sound;aiAgents;mode="solo";bootstrap={lanServerOnline:!1,lanAllowed:!1,clientIp:"",serverUrls:[],accessCodeRequired:!0};session=null;selectedAuthType="phone";lanClient=null;lanLobby=null;lanMySeat=0;lanSnapshot=null;pendingRejoinRoomId=null;engine=null;matchProgress=null;hasStartedMatch=!1;settings={aiDifficulty:"hard",totalJiangs:1,useOnnx:!0,allowChi:!0,enableSeatFlower:!1,minDianPaoFlowers:3,maxFlowers:30};sessionScores=[0,0,0,0];noWinStreaks=[0,0,0,0];aiTimerId=null;runToken=0;handleBeforeUnload=e=>{this.isMatchInProgress()&&(e.preventDefault(),e.returnValue="当前麻将对局正在进行中，确定要刷新或离开吗？")};matchProgressEl=document.getElementById("match-progress-pill");wallCountEl=document.getElementById("wall-count-pill");ruleSummaryEl=document.getElementById("rule-summary-pill");chengBaoHudEl=document.getElementById("chengbao-hud");actionBarEl=document.getElementById("action-bar");tenpaiPanelEl=document.getElementById("tenpai-panel");turnHintEl=document.getElementById("turn-hint");tenpaiDiscardMap=new Map;currentWaits=[];hasSpecialActionBar=!1;vfxLayerEl=document.getElementById("vfx-layer");soundBtn=document.getElementById("btn-sound");configModal=document.getElementById("config-modal");resultModal=document.getElementById("result-modal");resultTitleEl=document.getElementById("result-title");resultSubtitleEl=document.getElementById("result-subtitle");resultBodyEl=document.getElementById("result-body");brandAiStatusEl=document.getElementById("brand-ai-status");cfgAiDifficulty=document.getElementById("cfg-ai-difficulty");cfgTotalJiangs=document.getElementById("cfg-total-jiangs");cfgUseOnnx=document.getElementById("cfg-use-onnx");cfgAllowChi=document.getElementById("cfg-allow-chi");cfgSeatFlower=document.getElementById("cfg-seat-flower");cfgMinFlowers=document.getElementById("cfg-min-flowers");cfgMaxFlowers=document.getElementById("cfg-max-flowers");cancelConfigBtn=document.getElementById("btn-cancel-config");nextRoundBtn=document.getElementById("btn-next-round");playerProfilePill=document.getElementById("player-profile-pill");playerProfileNameEl=document.getElementById("player-profile-name");switchAccountBtn=document.getElementById("btn-switch-account");openLanBtn=document.getElementById("btn-open-lan");loginModal=document.getElementById("login-modal");loginEnvHintEl=document.getElementById("login-env-hint");tabAuthPhone=document.getElementById("tab-auth-phone");tabAuthWechat=document.getElementById("tab-auth-wechat");loginAccessCodeInput=document.getElementById("login-access-code");loginIdentifierLabel=document.getElementById("login-identifier-label");loginIdentifierInput=document.getElementById("login-identifier");loginNicknameInput=document.getElementById("login-nickname");loginPasswordInput=document.getElementById("login-password");loginErrorEl=document.getElementById("login-error");loginSubmitBtn=document.getElementById("btn-login-submit");lanModal=document.getElementById("lan-modal");lanStatusSubtitleEl=document.getElementById("lan-status-subtitle");lanEntryView=document.getElementById("lan-entry-view");lanEnvNoticeEl=document.getElementById("lan-env-notice");lanCreateBtn=document.getElementById("btn-lan-create");lanJoinCodeInput=document.getElementById("lan-join-code");lanJoinBtn=document.getElementById("btn-lan-join");lanErrorEl=document.getElementById("lan-error");lanRoomView=document.getElementById("lan-room-view");lanRoomCodeEl=document.getElementById("lan-room-code");lanRoomPhaseEl=document.getElementById("lan-room-phase");lanSeatsGridEl=document.getElementById("lan-seats-grid");lanRoomHintEl=document.getElementById("lan-room-hint");lanCloseBtn=document.getElementById("btn-lan-close");lanLeaveBtn=document.getElementById("btn-lan-leave");lanStartBtn=document.getElementById("btn-lan-start");constructor(e){this.sound=new Oh,this.aiAgents=this.createAiAgents(this.settings.aiDifficulty,this.settings.useOnnx),this.scene=new u_(e,{onTileDiscard:t=>this.handleHumanDiscard(t),onTileSelect:()=>this.sound.playSelect(),onTilePreview:t=>this.handleHumanTilePreview(t)}),window.addEventListener("beforeunload",this.handleBeforeUnload),this.bindUiEvents(),this.updateRuleSummary(),this.bootstrapAndRestore()}openConfigModal(e){this.cfgAiDifficulty.value=this.settings.aiDifficulty,this.cfgTotalJiangs.value=String(this.settings.totalJiangs),this.cfgUseOnnx.checked=this.settings.useOnnx,this.cfgAllowChi.checked=this.settings.allowChi,this.cfgSeatFlower.checked=this.settings.enableSeatFlower,this.cfgMinFlowers.value=String(this.settings.minDianPaoFlowers),this.cfgMaxFlowers.value=String(this.settings.maxFlowers),this.cancelConfigBtn.classList.toggle("hidden",e&&!this.hasStartedMatch),this.configModal.classList.remove("hidden")}createAiAgents(e,t){const i=this.matchProgress?.getSnapshot().handNumber??0,s=(Date.now()^(i+1)*9973)>>>0,r=gc[e],a=[null,yr(e,{name:`${r}-AI-1`,seed:s+1,useOnnx:t,loadSession:()=>xr()}),yr(e,{name:`${r}-AI-2`,seed:s+2,useOnnx:t,loadSession:()=>xr()}),yr(e,{name:`${r}-AI-3`,seed:s+3,useOnnx:t,loadSession:()=>xr()})],o=a[1];return t&&(o instanceof mc||o instanceof _c)?(this.brandAiStatusEl.textContent=`${r} AI · ONNX 加载中…`,o.warmup().then(l=>{this.settings.aiDifficulty===e&&this.settings.useOnnx===t&&(this.brandAiStatusEl.textContent=l?e==="master"?`${r} AI · EV 搜算 + ONNX 融合`:`${r} AI · ONNX 神经网络推理`:`${r} AI · 本地规则引擎`)})):this.brandAiStatusEl.textContent=e==="master"?`${r} AI · 精确算花 EV + 读牌防炮`:`${r} AI · 3D 牌桌`,a}bindUiEvents(){this.soundBtn.addEventListener("click",()=>{const e=this.sound.toggleMute();this.soundBtn.textContent=e?"🔇":"🔊"}),document.getElementById("btn-open-config").addEventListener("click",()=>{if(this.mode==="lan"&&this.lanLobby){this.openLanModal();return}this.openConfigModal(!1)}),this.openLanBtn.addEventListener("click",()=>{if(!this.session){this.openLoginModal();return}this.openLanModal()}),this.switchAccountBtn.addEventListener("click",()=>{this.handleSwitchAccount()}),this.tabAuthPhone.addEventListener("click",()=>this.setAuthTab("phone")),this.tabAuthWechat.addEventListener("click",()=>this.setAuthTab("wechat")),this.loginSubmitBtn.addEventListener("click",()=>{this.handleLoginSubmit()}),this.loginPasswordInput.addEventListener("keydown",e=>{e.key==="Enter"&&this.handleLoginSubmit()}),this.lanCreateBtn.addEventListener("click",()=>{if(!this.bootstrap.lanAllowed||!this.session)return;this.hideLanError(),this.ensureLanClient();const e={aiDifficulty:this.settings.aiDifficulty,totalJiangs:this.settings.totalJiangs,allowChi:this.settings.allowChi,enableSeatFlower:this.settings.enableSeatFlower,minDianPaoFlowers:this.settings.minDianPaoFlowers,maxFlowers:this.settings.maxFlowers};this.lanClient?.send({type:"CREATE_ROOM",rules:e})}),this.lanJoinBtn.addEventListener("click",()=>{if(!this.bootstrap.lanAllowed||!this.session)return;const e=this.lanJoinCodeInput.value.trim();if(!/^\d{4}$/.test(e)){this.showLanError("请输入 4 位数字房间号");return}this.hideLanError(),this.ensureLanClient(),this.lanClient?.send({type:"JOIN_ROOM",roomId:e})}),this.lanStartBtn.addEventListener("click",()=>{this.lanClient?.send({type:"START_MATCH"})}),this.lanLeaveBtn.addEventListener("click",()=>{this.lanClient?.send({type:"LEAVE_ROOM"})}),this.lanCloseBtn.addEventListener("click",()=>{this.lanModal.classList.add("hidden"),this.mode==="solo"&&!this.hasStartedMatch&&this.openConfigModal(!0)}),this.cancelConfigBtn.addEventListener("click",()=>{this.hasStartedMatch&&this.configModal.classList.add("hidden")}),document.getElementById("btn-start-game").addEventListener("click",()=>{const e=this.cfgAiDifficulty.value,t=e==="casual"||e==="normal"||e==="hard"||e==="master"?e:"hard",i=this.cfgUseOnnx.checked,s=Math.max(0,Number(this.cfgTotalJiangs.value)||0);this.settings={aiDifficulty:t,totalJiangs:s,useOnnx:i,allowChi:this.cfgAllowChi.checked,enableSeatFlower:this.cfgSeatFlower.checked,minDianPaoFlowers:Number(this.cfgMinFlowers.value),maxFlowers:Number(this.cfgMaxFlowers.value)},this.aiAgents=this.createAiAgents(t,i),this.configModal.classList.add("hidden"),this.resultModal.classList.add("hidden"),this.mode="solo",this.startNewMatch()}),document.getElementById("btn-result-config").addEventListener("click",()=>{this.resultModal.classList.add("hidden"),this.mode==="lan"?this.openLanModal():this.openConfigModal(!1)}),this.nextRoundBtn.addEventListener("click",()=>{if(this.resultModal.classList.add("hidden"),this.mode==="lan"){this.lanClient?.send({type:"NEXT_ROUND"});return}this.matchProgress?.isMatchFinished()?(ha(),this.openConfigModal(!1)):this.startNewRound()})}isMatchInProgress(){return this.mode==="lan"?this.lanLobby!==null&&this.lanLobby.phase==="PLAYING":this.engine!==null&&!this.engine.isFinished()}async bootstrapAndRestore(){this.bootstrap=await Bh(),this.updateLanEnvironmentUi();const e=tu();if(e){if(this.bootstrap.lanServerOnline&&e.isServerBacked){const t=await Hh(e.token);if(t.ok&&t.profile){const i={...e,profile:t.profile};$o(i),this.onAuthenticated(i,t.activeRoomId??null);return}this.prefillLoginFromSession(e),this.openLoginModal("登录凭证已过期，请重新输入密码验证身份");return}if(!this.bootstrap.lanServerOnline&&!e.isServerBacked){this.onAuthenticated(e,null);return}this.prefillLoginFromSession(e),this.openLoginModal(this.bootstrap.lanServerOnline?"已连接到局域网联机服务，请验证身份以启用局域网联机与本地战绩存储":void 0);return}this.openLoginModal()}prefillLoginFromSession(e){this.setAuthTab(e.profile.authType),this.loginAccessCodeInput.value=e.accessCode||ca,this.loginIdentifierInput.value=e.profile.identifier,this.loginNicknameInput.value=e.profile.nickname}setAuthTab(e){this.selectedAuthType=e,this.tabAuthPhone.classList.toggle("active",e==="phone"),this.tabAuthWechat.classList.toggle("active",e==="wechat"),e==="phone"?(this.loginIdentifierLabel.textContent="手机号",this.loginIdentifierInput.placeholder="请输入 11 位手机号"):(this.loginIdentifierLabel.textContent="微信号",this.loginIdentifierInput.placeholder="请输入微信号或微信名")}openLoginModal(e){this.loginEnvHintEl.textContent=this.bootstrap.lanAllowed?"🟢 已连接局域网联机服务 · 凭访问码登录可单机或局域网联机":this.bootstrap.lanServerOnline?"🌐 当前为公网访问 · 凭访问码登录仅支持单机 AI 对战":"🌐 静态网页模式 · 凭访问码登录支持单机 AI 对战（联机需连接局域网服务）",this.loginAccessCodeInput.value||(this.loginAccessCodeInput.value=ca),e?(this.loginErrorEl.textContent=e,this.loginErrorEl.classList.remove("hidden")):this.loginErrorEl.classList.add("hidden"),this.configModal.classList.add("hidden"),this.lanModal.classList.add("hidden"),this.loginModal.classList.remove("hidden")}async handleLoginSubmit(){const e=this.loginAccessCodeInput.value.trim(),t=this.loginIdentifierInput.value.trim(),i=this.loginNicknameInput.value.trim(),s=this.loginPasswordInput.value.trim();this.loginErrorEl.classList.add("hidden"),this.loginSubmitBtn.disabled=!0;try{const r={accessCode:e,authType:this.selectedAuthType,identifier:t,nickname:i,password:s},a=this.bootstrap.lanServerOnline?await Gh(r):ru(r);if(!a.ok||!a.token||!a.profile){this.loginErrorEl.textContent=a.error??"登录失败，请检查输入",this.loginErrorEl.classList.remove("hidden");return}typeof a.lanAllowed=="boolean"&&(this.bootstrap.lanAllowed=a.lanAllowed);const o={token:a.token,accessCode:e,profile:a.profile,isServerBacked:this.bootstrap.lanServerOnline};$o(o),this.loginPasswordInput.value="",this.loginModal.classList.add("hidden"),this.onAuthenticated(o,null)}catch{this.loginErrorEl.textContent="连接登录服务失败，请稍后重试",this.loginErrorEl.classList.remove("hidden")}finally{this.loginSubmitBtn.disabled=!1}}onAuthenticated(e,t){this.session=e;const i=e.profile.authType==="wechat"?"💬":"📱";if(this.playerProfileNameEl.textContent=`${i} ${e.profile.nickname}`,this.playerProfilePill.classList.remove("hidden"),this.updateLanEnvironmentUi(),this.bootstrap.lanAllowed&&e.isServerBacked){const r=t||iu(e.profile.playerId);if(r){this.pendingRejoinRoomId=r,this.ensureLanClient();return}}const s=ou(e.profile.playerId);if(s){this.restoreSoloFromSnapshot(s);return}this.openConfigModal(!0)}async handleSwitchAccount(){this.isMatchInProgress()&&!window.confirm("当前对局正在进行中，确定要切换账号吗？")||(this.session?.isServerBacked&&await zh(this.session.token),this.lanClient?.disconnect(),this.lanClient=null,this.lanLobby=null,this.lanSnapshot=null,this.mode="solo",Zo(),nu(),this.session=null,this.playerProfilePill.classList.add("hidden"),this.openLoginModal())}updateLanEnvironmentUi(){const e=this.bootstrap.lanServerOnline&&this.bootstrap.lanAllowed;if(this.openLanBtn.textContent=e?"局域网联机":"局域网联机（仅局域网）",this.lanCreateBtn.disabled=!e,this.lanJoinBtn.disabled=!e,this.lanJoinCodeInput.disabled=!e,e){const t=this.bootstrap.serverUrls.length>0?`<br/>同 Wi-Fi 牌友可访问：<strong>${this.bootstrap.serverUrls.join(" / ")}</strong>`:"";this.lanEnvNoticeEl.className="lan-notice",this.lanEnvNoticeEl.innerHTML=`🟢 已接入本地局域网联机服务（本机 IP：${this.bootstrap.clientIp||"LAN"}）。${t}`,this.lanStatusSubtitleEl.textContent="同一 Wi-Fi / 局域网内可建房联机，空位自动补 AI"}else this.lanEnvNoticeEl.className="lan-notice warn",this.lanEnvNoticeEl.innerHTML="⚠ 当前为公网或静态网页环境。<strong>局域网联机仅限同一局域网内连接</strong>；你现在可以继续使用单机 AI 模式，或在同一 Wi-Fi 下运行 <code>npm run lan</code> 后访问局域网地址联机。",this.lanStatusSubtitleEl.textContent="当前环境仅开放单机 AI 对战"}openLanModal(){this.updateLanEnvironmentUi(),this.hideLanError(),this.lanLobby?this.renderLanRoomView():(this.lanEntryView.classList.remove("hidden"),this.lanRoomView.classList.add("hidden"),this.lanLeaveBtn.classList.add("hidden"),this.lanStartBtn.classList.add("hidden"),this.lanCloseBtn.classList.remove("hidden")),this.configModal.classList.add("hidden"),this.lanModal.classList.remove("hidden")}showLanError(e){this.lanErrorEl.textContent=e,this.lanErrorEl.classList.remove("hidden")}hideLanError(){this.lanErrorEl.classList.add("hidden")}ensureLanClient(){this.session&&(this.lanClient||(this.lanClient=new kh({onAuthOk:(e,t)=>{const i=this.pendingRejoinRoomId||t;this.pendingRejoinRoomId=null,i&&this.lanClient?.send({type:"REJOIN_ROOM",roomId:i})},onRoomState:(e,t)=>{this.mode="lan",this.lanLobby=e,this.lanMySeat=t,this.session&&Yo(e.roomId,this.session.profile.playerId),e.phase==="LOBBY"?(this.renderLanRoomView(),this.lanModal.classList.remove("hidden"),this.configModal.classList.add("hidden")):this.lanSnapshot&&(this.lanSnapshot={...this.lanSnapshot,lobby:e},this.syncLanView(this.lanSnapshot))},onGameSnapshot:e=>{this.handleLanGameSnapshot(e)},onRoomLeft:e=>{this.mode="solo",this.lanLobby=null,this.lanSnapshot=null,Zo(),this.lanEntryView.classList.remove("hidden"),this.lanRoomView.classList.add("hidden"),this.lanLeaveBtn.classList.add("hidden"),this.lanStartBtn.classList.add("hidden"),this.lanCloseBtn.classList.remove("hidden"),e&&this.showLanError(e),this.hasStartedMatch||(this.lanModal.classList.add("hidden"),this.openConfigModal(!0))},onError:(e,t)=>{this.showLanError(t)},onConnectionChange:e=>{this.mode==="lan"&&(this.brandAiStatusEl.textContent=e?`局域网联机 · 房间 ${this.lanLobby?.roomId??"--"}`:"局域网连接断开 · 正在自动重连…")}})),this.lanClient.connect(this.session.token))}renderLanRoomView(){if(!this.lanLobby||!this.session)return;const e=this.lanLobby.hostPlayerId===this.session.profile.playerId;this.lanEntryView.classList.add("hidden"),this.lanRoomView.classList.remove("hidden"),this.lanRoomCodeEl.textContent=this.lanLobby.roomId,this.lanRoomPhaseEl.textContent=this.lanLobby.phase==="LOBBY"?"等待开局":"对局进行中";const t=["座位 1（东）","座位 2（南）","座位 3（西）","座位 4（北）"];this.lanSeatsGridEl.innerHTML=this.lanLobby.seats.map(i=>{const s=i.isAi?"lan-seat-card":"lan-seat-card human",r=i.isHost?"👑 房主":i.isAi?"🤖 AI 补位":"真人",a=i.isAi?'<span class="lan-status-dot">随时补位</span>':i.connected?'<span class="lan-status-dot">● 在线</span>':'<span class="lan-status-dot offline">● 重连中</span>';return`
          <div class="${s}">
            <div class="lan-seat-top">
              <span>${t[i.seatId]}</span>
              <span>${r}</span>
            </div>
            <div class="lan-seat-name">${i.nickname}</div>
            ${a}
          </div>
        `}).join(""),this.lanLeaveBtn.classList.remove("hidden"),this.lanCloseBtn.classList.toggle("hidden",this.lanLobby.phase==="LOBBY"),this.lanStartBtn.classList.toggle("hidden",!e||this.lanLobby.phase!=="LOBBY"),this.lanRoomHintEl.textContent=e?"你是房主：告知同 Wi-Fi 牌友上方 4 位房间号，人齐后点「开始联机对局」（未满空位自动补 AI）。":"已入座！等待房主点击「开始联机对局」…"}handleLanGameSnapshot(e){if(this.mode="lan",this.clearAiTimer(),this.lanLobby=e.lobby,this.lanMySeat=e.mySeat,this.lanSnapshot=e,this.hasStartedMatch=!0,this.lanModal.classList.add("hidden"),this.configModal.classList.add("hidden"),this.session&&Yo(e.roomId,this.session.profile.playerId),this.brandAiStatusEl.textContent=`局域网联机 · 房间 ${e.roomId}`,this.playLanVfxEvents(e.vfxEvents,e.mySeat),this.syncLanView(e),e.result&&e.rotation){const t=so(e.result,e.mySeat),i={...e.rotation,previousDealerId:Pt(e.rotation.previousDealerId,e.mySeat),nextDealerId:Pt(e.rotation.nextDealerId,e.mySeat)};this.showResultModal(t,i)}else this.resultModal.classList.add("hidden")}playLanVfxEvents(e,t){for(const i of e){const s=i.seatId==="center"?"center":Pt(i.seatId,t);i.kind==="ACTION"?(i.actionType==="DISCARD"?this.sound.playDiscard():i.actionType==="CHI"?this.sound.playChi():i.actionType==="PENG"?this.sound.playPeng():i.actionType==="MING_GANG"||i.actionType==="AN_GANG"||i.actionType==="BU_GANG"?this.sound.playGang():i.actionType==="HU"&&this.sound.playHu(),i.label&&this.spawnCallout(i.label,s,i.variant)):i.kind==="FLOWER"?(s!=="center"&&i.flowerTiles&&i.flowerTiles.forEach((r,a)=>{this.scene.triggerFlowerEffect(s,r,a)}),this.sound.playFlower(),this.spawnCallout(i.label,s,"flower")):i.kind==="CHENGBAO"?(this.sound.playChengBaoWarning(),this.spawnCallout(i.label,"center","chengbao")):i.kind==="DEALER_SET"&&this.spawnCallout(i.label,"center","flower")}}syncLanView(e){const t=Jh(e.observation,e.mySeat),i=e.fullState?jh(e.fullState,e.mySeat):null,s=e.legalActions.map(u=>ar(u,e.mySeat)),r=t.phase==="PLAYING"&&t.currentPlayer===0&&s.some(u=>u.type==="DISCARD");this.updateTenpaiAnalysis(t,r),this.scene.syncState(t,i,r,new Set(this.tenpaiDiscardMap.keys()));const a=Ci.fromSnapshot(e.matchProgress);this.matchProgressEl.textContent=a.formatHudText(),this.wallCountEl.innerHTML=`余牌 <strong>${t.remainingWallCount}</strong>`;const o=e.lobby.rules,l=o.allowChi?"允许吃":"禁吃",c=o.enableSeatFlower?"正花2花":"平花1花",h=o.maxFlowers>0?`${o.maxFlowers}花封顶`:"不封顶";this.ruleSummaryEl.textContent=`房间 ${e.roomId} · ${l} · ${c} · ${o.minDianPaoFlowers}花起胡 · ${h}`;for(let u=0;u<4;u++){const d=u,f=un(d,e.mySeat),g=e.lobby.seats[f],_=t.players[d],m=document.getElementById(`seat-badge-${d}`),p=t.phase!=="FINISHED"&&t.currentPlayer===d;m.classList.toggle("active",p);const x=e.lobby.sessionScores[f],M=x>0?"score-pos":x<0?"score-neg":"",v=x>0?`+${x}`:`${x}`,P=ac[_.seatWind],E=e.matchProgress.lianZhuangCount>0?`连${e.matchProgress.lianZhuangCount}庄`:"庄",b=d===t.dealerId?`<span class="dealer-tag">${E}</span>`:"",C=!g.isAi&&!g.connected?' <span style="color:#ffb870">(重连中)</span>':"",T=d===0?`${g.nickname} (我)`:g.nickname,y=this.calculateDisplayFlowers(t,d);m.innerHTML=`
        <div class="seat-row">
          <span class="seat-name">${T} · ${P}${C}</span>
          ${b}
        </div>
        <div class="seat-meta">
          <span>🌸 ${y}花</span>
          <span>副露 ${_.melds.length}</span>
          <span class="${M}">${v}</span>
        </div>
      `}this.renderChengBaoHud(t.feedMatrix,t.config.chengBaoThreshold),this.renderHumanActionBar(s),this.renderTenpaiPanel(null),this.turnHintEl.classList.toggle("hidden",!r)}getLocalSeatDisplayName(e){if(this.mode==="lan"&&this.lanLobby){const t=un(e,this.lanMySeat),i=this.lanLobby.seats[t];if(i)return e===0?`${i.nickname} (我)`:i.nickname}return e===0&&this.session?`${this.session.profile.nickname} (我)`:Ki[e]}getLocalSessionScore(e){return this.mode==="lan"&&this.lanLobby?this.lanLobby.sessionScores[un(e,this.lanMySeat)]:this.sessionScores[e]}persistSoloSnapshot(){if(!(this.mode!=="solo"||!this.session||!this.engine||!this.matchProgress)){if(this.engine.isFinished()&&this.matchProgress.isMatchFinished()){ha();return}au({version:1,playerId:this.session.profile.playerId,settings:{...this.settings},engineState:this.engine.getState(),matchProgress:this.matchProgress.getSnapshot(),sessionScores:[...this.sessionScores],noWinStreaks:[...this.noWinStreaks],savedAt:Date.now()})}}restoreSoloFromSnapshot(e){if(this.mode="solo",this.settings={...e.settings},this.matchProgress=Ci.fromSnapshot(e.matchProgress),this.sessionScores=[...e.sessionScores],this.noWinStreaks=[...e.noWinStreaks],this.aiAgents=this.createAiAgents(this.settings.aiDifficulty,this.settings.useOnnx),this.engine=En.fromState(e.engineState),this.hasStartedMatch=!0,this.configModal.classList.add("hidden"),this.resultModal.classList.add("hidden"),this.updateRuleSummary(),this.syncView(),this.spawnCallout("已恢复上次牌局","center","flower"),this.engine.isFinished()){const t=this.engine.getResult();if(t){const i={dealerStayed:this.matchProgress.getSnapshot().lianZhuangCount>0,previousDealerId:this.matchProgress.getSnapshot().currentDealerId,nextDealerId:this.matchProgress.getSnapshot().currentDealerId,matchFinished:this.matchProgress.isMatchFinished()};this.showResultModal(t,i)}}else this.driveLoop()}clearAiTimer(){this.aiTimerId!==null&&(window.clearTimeout(this.aiTimerId),this.aiTimerId=null)}startNewMatch(){const e=Ci.pickRandomDealer();this.matchProgress=new Ci(this.settings.totalJiangs,e),this.sessionScores=[0,0,0,0],this.noWinStreaks=[0,0,0,0],this.hasStartedMatch=!0,this.startNewRound(!0)}startNewRound(e=!1){if(!this.matchProgress){this.startNewMatch();return}this.clearAiTimer(),this.runToken+=1;const t=this.matchProgress.startNextHand(),i={seed:(Date.now()^t.handNumber*2654435761)>>>0,dealerId:t.currentDealerId,roundWind:t.roundWind,allowChi:this.settings.allowChi,allowMultiHu:!0,scoring:{enableSeatFlower:this.settings.enableSeatFlower,minDianPaoFlowers:this.settings.minDianPaoFlowers,maxFlowers:this.settings.maxFlowers},eloAssist:{playerScores:[...this.sessionScores],noWinStreaks:[...this.noWinStreaks]}};this.engine=En.createGame(i),this.updateRuleSummary(),this.syncView(),this.persistSoloSnapshot(),e&&this.spawnCallout(`定庄：${this.getLocalSeatDisplayName(t.currentDealerId)}`,"center","flower");const s=this.engine.getState();for(let r=0;r<4;r++){const a=s.players[r].flowers;a.length>0&&(a.forEach((o,l)=>{this.scene.triggerFlowerEffect(r,o,l)}),this.spawnCallout(`补花 +${a.length}`,r,"flower"))}s.players.some(r=>r.flowers.length>0)&&this.sound.playFlower(),this.driveLoop()}updateRuleSummary(){const e=this.settings.allowChi?"允许吃":"禁吃",t=this.settings.enableSeatFlower?"正花2花":"平花1花",i=this.settings.maxFlowers>0?`${this.settings.maxFlowers}花封顶`:"不封顶";this.ruleSummaryEl.textContent=`${e} · ${t} · ${this.settings.minDianPaoFlowers}花起胡 · ${i}`}syncView(){if(!this.engine||!this.matchProgress)return;const e=this.engine.getObservation(0),t=this.engine.isFinished()?this.engine.getState():null,i=this.engine.getLegalActions(0),s=e.phase==="PLAYING"&&e.currentPlayer===0&&i.some(a=>a.type==="DISCARD");this.updateTenpaiAnalysis(e,s),this.scene.syncState(e,t,s,new Set(this.tenpaiDiscardMap.keys())),this.matchProgressEl.textContent=this.matchProgress.formatHudText(),this.wallCountEl.innerHTML=`余牌 <strong>${e.remainingWallCount}</strong>`;const r=this.matchProgress.getSnapshot();for(let a=0;a<4;a++){const o=a,l=e.players[o],c=document.getElementById(`seat-badge-${o}`),h=e.phase!=="FINISHED"&&e.currentPlayer===o;c.classList.toggle("active",h);const u=this.sessionScores[o],d=u>0?"score-pos":u<0?"score-neg":"",f=u>0?`+${u}`:`${u}`,g=ac[l.seatWind],_=r.lianZhuangCount>0?`连${r.lianZhuangCount}庄`:"庄",m=o===e.dealerId?`<span class="dealer-tag">${_}</span>`:"",p=this.calculateDisplayFlowers(e,o);c.innerHTML=`
        <div class="seat-row">
          <span class="seat-name">${this.getLocalSeatDisplayName(o)} · ${g}</span>
          ${m}
        </div>
        <div class="seat-meta">
          <span>🌸 ${p}花</span>
          <span>副露 ${l.melds.length}</span>
          <span class="${d}">${f}</span>
        </div>
      `}this.renderChengBaoHud(e.feedMatrix,e.config.chengBaoThreshold),this.renderHumanActionBar(i),this.renderTenpaiPanel(null),this.turnHintEl.classList.toggle("hidden",!s)}calculateDisplayFlowers(e,t){const i=e.players[t],s=e.config.scoring;let r=0;for(const a of i.flowers)s.enableSeatFlower&&eo(a,i.seatWind)?r+=s.seatFlowerValue:r+=s.flowerTileValue;if(s.fourFlowerSetBonus>0&&i.flowers.length>=4){const a=new Set(i.flowers);a.has(Ge.SPRING)&&a.has(Ge.SUMMER)&&a.has(Ge.AUTUMN)&&a.has(Ge.WINTER)&&(r+=s.fourFlowerSetBonus),a.has(Ge.PLUM)&&a.has(Ge.ORCHID)&&a.has(Ge.BAMBOO)&&a.has(Ge.CHRYSANTHEMUM)&&(r+=s.fourFlowerSetBonus),i.flowers.filter(o=>o===Ge.BAI).length===4&&(r+=s.fourFlowerSetBonus)}for(const a of i.melds){const o=a.tiles[0];o<0||(Yt(o)?a.type==="PENG"?r+=s.dragonMingKe:a.type==="AN_GANG"?r+=s.dragonAnGang:r+=s.dragonMingGang:Di(o)?(!s.onlySeatOrRoundWind||o-Ge.EAST===i.seatWind||o-Ge.EAST===e.roundWind)&&(a.type==="PENG"?r+=s.windMingKe:a.type==="AN_GANG"?r+=s.windAnGang:r+=s.windMingGang):zt(o)&&(a.type==="AN_GANG"?r+=s.normalAnGang:(a.type==="MING_GANG"||a.type==="BU_GANG")&&(r+=s.normalMingGang)))}if(t===0){const a=Zt(e.myHand);for(let o=Ge.EAST;o<=Ge.FA;o++)a[o]>=3&&(Yt(o)?r+=s.dragonAnKe:Di(o)&&(!s.onlySeatOrRoundWind||o-Ge.EAST===i.seatWind||o-Ge.EAST===e.roundWind)&&(r+=s.windAnKe))}return r}buildWaitInfos(e,t,i){const s=t.players[0],r=cc(e,s.melds.length,t.config.allowSevenPairs);return r.length===0?[]:r.map(a=>{const o=Math.max(0,4-i[a]),l=[...e,a],c=Bn({concealedTiles:l,melds:s.melds,flowers:s.flowers,winningTile:a,winType:"DIAN_PAO",seatWind:s.seatWind,roundWind:t.roundWind,isAfterKong:!1,isLastTile:!1,allowSevenPairs:t.config.allowSevenPairs,scoring:t.config.scoring}),h=c!==null&&oi(c,"DIAN_PAO",t.config.scoring),u=Bn({concealedTiles:l,melds:s.melds,flowers:s.flowers,winningTile:a,winType:"ZIMO",seatWind:s.seatWind,roundWind:t.roundWind,isAfterKong:!1,isLastTile:!1,allowSevenPairs:t.config.allowSevenPairs,scoring:t.config.scoring}),d=u!==null&&oi(u,"ZIMO",t.config.scoring),f=h?c.cappedTotal:u?.cappedTotal??1;return{tile:a,remaining:o,flowers:f,statusTag:h?"CAN_CHONG":d?"ZIMO_ONLY":"NEED_FLOWER"}})}updateTenpaiAnalysis(e,t){if(this.tenpaiDiscardMap.clear(),this.currentWaits=[],e.phase==="FINISHED")return;const i=us(e);if(t&&e.myHand.length%3===2){const s=new Set;for(let r=0;r<e.myHand.length;r++){const a=e.myHand[r];if(s.has(a))continue;s.add(a);const o=[...e.myHand];o.splice(r,1);const l=this.buildWaitInfos(o,e,i);l.length>0&&this.tenpaiDiscardMap.set(a,l)}}else e.myHand.length%3===1&&(this.currentWaits=this.buildWaitInfos(e.myHand,e,i))}handleHumanTilePreview(e){this.renderTenpaiPanel(e)}renderTenpaiPanel(e){if(this.hasSpecialActionBar){this.tenpaiPanelEl.classList.add("hidden");return}let t="",i=[];if(e!==null&&this.tenpaiDiscardMap.has(e)?(t=`<span class="tenpai-label">打<img class="tenpai-preview-img" src="${sc(e)}" alt="" />可听</span>`,i=this.tenpaiDiscardMap.get(e)):this.currentWaits.length>0&&(t='<span class="tenpai-label">听牌</span>',i=this.currentWaits),i.length===0){this.tenpaiPanelEl.classList.add("hidden");return}const s=i.map(r=>{const a=sc(r.tile),o=r.remaining===0?"tile-left zero":"tile-left",l=r.statusTag==="ZIMO_ONLY"?'<span class="zimo-tag">仅自摸</span>':r.statusTag==="NEED_FLOWER"?'<span class="zimo-tag">缺花</span>':"";return`
          <div class="tenpai-chip">
            <img class="tenpai-tile-img" src="${a}" alt="" />
            <div class="tenpai-chip-meta">
              <span class="${o}">剩${r.remaining}张</span>
              <span class="tile-flowers">${r.flowers}花</span>
              ${l}
            </div>
          </div>
        `}).join("");this.tenpaiPanelEl.innerHTML=`${t}${s}`,this.tenpaiPanelEl.classList.remove("hidden")}renderChengBaoHud(e,t){if(t<=0){this.chengBaoHudEl.innerHTML="";return}const i=[];for(let s=0;s<4;s++)for(let r=0;r<4;r++){if(s===r)continue;const a=e[s]?.[r]??0;a>=t?i.push(`<div class="chengbao-pill locked">🔒 承包锁定：${Ki[s]} 包赔 ${Ki[r]}（${a}副）</div>`):a===t-1&&i.push(`<div class="chengbao-pill">⚠ 承包预警：${Ki[s]} 已喂 ${Ki[r]} ${a} 副，再喂 1 副将承包！</div>`)}this.chengBaoHudEl.innerHTML=i.join("")}renderHumanActionBar(e){const t=e.filter(i=>i.type!=="DISCARD");if(this.hasSpecialActionBar=t.length>0,t.length===0){this.actionBarEl.classList.add("hidden"),this.actionBarEl.innerHTML="";return}this.actionBarEl.classList.remove("hidden"),this.actionBarEl.innerHTML="";for(const i of t){const s=document.createElement("button");if(s.className="action-btn",i.type==="HU")s.classList.add("hu"),s.textContent=i.winType==="ZIMO"?"自摸":i.winType==="QIANG_GANG"?"抢杠胡":"胡";else if(i.type==="MING_GANG"||i.type==="AN_GANG"||i.type==="BU_GANG")s.classList.add("gang"),s.textContent=i.type==="AN_GANG"?`暗杠 ${Ss(i.tile)}`:i.type==="BU_GANG"?`补杠 ${Ss(i.tile)}`:"杠";else if(i.type==="PENG")s.classList.add("peng"),s.textContent="碰";else if(i.type==="CHI"){s.classList.add("chi");const r=i.meldTiles.map(a=>Ss(a)).join("");s.textContent=`吃 ${r}`}else i.type==="PASS"&&(s.classList.add("pass"),s.textContent="过");s.addEventListener("click",()=>{this.mode==="lan"?this.sendLanAction(i):this.applyActionWithVfx(i)}),this.actionBarEl.appendChild(s)}}sendLanAction(e){if(!this.lanClient)return;const t=Yh(e,this.lanMySeat);this.lanClient.send({type:"PLAYER_ACTION",action:t})}handleHumanDiscard(e){if(this.mode==="lan"){if(!this.lanSnapshot)return;const r=this.lanSnapshot.legalActions.map(a=>ar(a,this.lanMySeat)).find(a=>a.type==="DISCARD"&&a.tile===e);if(!r)return;this.sendLanAction(r);return}if(!this.engine)return;const i=this.engine.getLegalActions(0).find(s=>s.type==="DISCARD"&&s.tile===e);i&&this.applyActionWithVfx(i)}applyActionWithVfx(e){if(!this.engine||!this.matchProgress)return;const t=this.engine.getState(),i=this.engine.step(e);if(this.triggerActionVfx(e,t,i),this.syncView(),this.engine.isFinished()){const s=this.engine.getResult(),r=new Set(s.winners.map(o=>o.winnerId));for(const o of[0,1,2,3])this.sessionScores[o]+=s.scoreDeltas[o],r.has(o)?this.noWinStreaks[o]=0:this.noWinStreaks[o]+=1;const a=this.matchProgress.recordHandResult(s);this.syncView(),this.persistSoloSnapshot(),window.setTimeout(()=>{this.showResultModal(s,a)},950);return}this.persistSoloSnapshot(),this.driveLoop()}triggerActionVfx(e,t,i){if(e.type==="DISCARD")this.sound.playDiscard();else if(e.type==="CHI")this.sound.playChi(),this.spawnCallout("吃",e.playerId,"action");else if(e.type==="PENG")this.sound.playPeng(),this.spawnCallout("碰",e.playerId,"action");else if(e.type==="MING_GANG"||e.type==="AN_GANG"||e.type==="BU_GANG"){this.sound.playGang();const r=e.type==="AN_GANG"?"暗杠":e.type==="BU_GANG"?"补杠":"杠";this.spawnCallout(r,e.playerId,"action")}else if(e.type==="HU"){this.sound.playHu();const r=e.winType==="ZIMO"?"自摸":e.winType==="QIANG_GANG"?"抢杠胡":"胡";this.spawnCallout(r,e.playerId,"hu")}for(let r=0;r<4;r++){const a=t.players[r].flowers.length,o=i.players[r].flowers;if(o.length>a){const l=o.length-a;for(let c=a;c<o.length;c++)this.scene.triggerFlowerEffect(r,o[c],c);this.sound.playFlower(),this.spawnCallout(`补花 +${l}`,r,"flower")}}const s=i.config.chengBaoThreshold;if(s>0)for(let r=0;r<4;r++)for(let a=0;a<4;a++){const o=t.feedMatrix[r][a],l=i.feedMatrix[r][a];l>o&&(l===s?(this.sound.playChengBaoWarning(),this.spawnCallout("承包锁定","center","chengbao")):l===s-1&&this.sound.playChengBaoWarning())}}spawnCallout(e,t,i){const s=document.createElement("div");s.className=`vfx-callout vfx-pos-${t} ${i}`,s.textContent=e,this.vfxLayerEl.appendChild(s),window.setTimeout(()=>{s.remove()},1200)}driveLoop(){if(!this.engine||this.engine.isFinished())return;const e=this.engine.getActivePlayers();if(e.length===0)return;if(e.includes(0)){this.syncView();return}const t=e[0],i=this.aiAgents[t];if(!i)return;const s=this.runToken,r=500+Math.floor(Math.random()*300);this.clearAiTimer(),this.aiTimerId=window.setTimeout(()=>{(async()=>{if(s!==this.runToken||!this.engine||this.engine.isFinished())return;const a=this.engine.getObservation(t),o=this.engine.getLegalActions(t);if(o.length===0)return;const l=await i.chooseAction(a,o);s!==this.runToken||!this.engine||this.engine.isFinished()||this.applyActionWithVfx(l)})()},r)}showResultModal(e,t){const i=this.mode==="lan"?this.lanSnapshot?.matchProgress:this.matchProgress?.getSnapshot(),s=t.matchFinished?`🎉 全部 ${i?.totalJiangs??1} 将（${(i?.totalJiangs??1)*4} 圈）已打完！`:t.dealerStayed?`庄家 ${this.getLocalSeatDisplayName(t.nextDealerId)} 继续连庄`:`逆时针下庄 → 轮到 ${this.getLocalSeatDisplayName(t.nextDealerId)} 坐庄`;if(e.isDraw)this.resultTitleEl.textContent=t.matchFinished?"整场完赛 · 荒庄流局":"荒庄流局",this.resultSubtitleEl.textContent=`第 ${i?.handNumber??1} 局 · ${s}`,this.resultBodyEl.innerHTML=this.renderScoreSummaryGrid(e.scoreDeltas);else{const r=e.winners.map(o=>this.getLocalSeatDisplayName(o.winnerId)).join("、");this.resultTitleEl.textContent=t.matchFinished?`整场完赛 · ${r} 胡牌！`:`${r} 胡牌！`,this.resultSubtitleEl.textContent=`第 ${i?.handNumber??1} 局 · ${s}`;const a=e.winners.map(o=>{const l=o.winType==="ZIMO"?"自摸":o.winType==="QIANG_GANG"?`抢杠胡（${this.getLocalSeatDisplayName(o.fromPlayer)}）`:`点炮（${this.getLocalSeatDisplayName(o.fromPlayer)}）`,c=[];c.push(`<span class="tag-badge">${l}</span>`),o.isQiangGangBaoPei?c.push('<span class="tag-badge danger">抢杠包赔三家</span>'):o.chengBaoPayer!==null&&c.push(`<span class="tag-badge danger">承包：${this.getLocalSeatDisplayName(o.chengBaoPayer)} 包赔三家</span>`);const h=o.score.items.map(d=>`<div class="flower-item"><span>${d.name}</span><strong>+${d.flowers}花</strong></div>`).join(""),u=o.score.rawTotal>o.score.cappedTotal?`（原 ${o.score.rawTotal} 花，封顶 ${o.score.cappedTotal} 花）`:`（共 ${o.score.cappedTotal} 花）`;return`
          <div class="winner-block">
            <div class="winner-head">
              <span class="winner-title">${this.getLocalSeatDisplayName(o.winnerId)} · 胡 ${Ss(o.winningTile)} ${u}</span>
              <div class="winner-tags">${c.join("")}</div>
            </div>
            <div class="flower-grid">${h}</div>
          </div>
        `});this.resultBodyEl.innerHTML=a.join("")+this.renderScoreSummaryGrid(e.scoreDeltas)}this.nextRoundBtn.textContent=t.matchFinished?"开启新一场":"下一局",this.resultModal.classList.remove("hidden")}renderScoreSummaryGrid(e){return`<div class="score-summary-row">${[0,1,2,3].map(i=>{const s=e[i],r=s>0?"score-pos":s<0?"score-neg":"",a=s>0?`+${s}`:`${s}`,o=this.getLocalSessionScore(i),l=o>0?`+${o}`:`${o}`;return`
        <div class="player-score-box">
          <div>${this.getLocalSeatDisplayName(i)}</div>
          <div class="delta ${r}">${a}</div>
          <div style="color:var(--text-muted);font-size:11px;">累计 ${l}</div>
        </div>
      `}).join("")}</div>`}dispose(){window.removeEventListener("beforeunload",this.handleBeforeUnload),this.lanClient?.disconnect(),this.clearAiTimer(),this.scene.dispose()}}const fh=document.getElementById("canvas-container");if(!fh)throw new Error("Missing #canvas-container element");new d_(fh);
