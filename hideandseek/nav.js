// Where people can walk: a grid made from the furniture, with the shortest way between two places.
const S=.12,X0=-7,Z0=-7.2,W=Math.ceil(14/S),D=Math.ceil(12.2/S);
export function makeNav(col,r=.2){
  const g=new Uint8Array(W*D);for(let j=0;j<D;j++)for(let i=0;i<W;i++){const x=X0+(i+.5)*S,z=Z0+(j+.5)*S;for(const c of col)if(x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r){g[j*W+i]=1;break}}
  const id=(x,z)=>[Math.min(W-1,Math.max(0,(x-X0)/S|0)),Math.min(D-1,Math.max(0,(z-Z0)/S|0))];
  const near=(x,z)=>{const[a,b]=id(x,z);for(let q=0;q<14;q++)for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++)if(Math.max(Math.abs(i),Math.abs(j))==q&&a+i>=0&&b+j>=0&&a+i<W&&b+j<D&&!g[(b+j)*W+a+i])return(b+j)*W+a+i;return b*W+a};
  const free=(x0,z0,x1,z1)=>{const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/(S*.5));for(let k=0;k<=n;k++){const[a,b]=id(x0+(x1-x0)*k/n,z0+(z1-z0)*k/n);if(g[b*W+a])return 0}return 1};
  const path=(x0,z0,x1,z1)=>{const s=near(x0,z0),e=near(x1,z1),from=new Int32Array(W*D).fill(-1);let q=[e];from[e]=e;
    // flood from the end; 8 directions, no corner cutting
    const dist=new Float32Array(W*D).fill(1e9);dist[e]=0;const B=[[e]];for(let d=0;d<B.length&&d<4000;d++){const l=B[d];if(!l)continue;for(const c of l){if(dist[c]*10+.5<d)continue;if(c==s){d=1e9;break}const x=c%W,y=c/W|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){if(!i&&!j)continue;const a=x+i,b=y+j;if(a<0||b<0||a>=W||b>=D||g[b*W+a]||g[y*W+a]||g[b*W+x])continue;const k=dist[c]+(i&&j?1.414:1),n=b*W+a;if(k<dist[n]-1e-4){dist[n]=k;from[n]=c;const h=Math.round(k*10);(B[h]??=[]).push(n)}}}}
    if(from[s]<0)return null;const p=[];let c=s;while(c!=e){p.push([X0+(c%W+.5)*S,Z0+((c/W|0)+.5)*S]);c=from[c]}p.push([X0+(e%W+.5)*S,Z0+((e/W|0)+.5)*S]);
    const o=[p[0]];let i=0;while(i<p.length-1){let j=Math.min(p.length-1,i+60);while(j>i+1&&!free(...p[i],...p[j]))j--;o.push(p[j]);i=j}return o};
  return{path,free,near:(x,z)=>{const c=near(x,z);return[X0+(c%W+.5)*S,Z0+((c/W|0)+.5)*S]}}}
export const inRoom=(R,x,z)=>{for(const k in R){const[a,b,c,d]=R[k];if(x>=a&&x<=b&&z>=c&&z<=d)return k}return'H'};
export function sees(col,x0,z0,x1,z1){for(const c of col){if(c.h<1.6)continue;let a=0,b=1;const dx=x1-x0,dz=z1-z0;let ok=1;for(const[o,d,l,h]of[[x0,dx,c.x0,c.x1],[z0,dz,c.z0,c.z1]]){if(Math.abs(d)<1e-6){if(o<l||o>h){ok=0;break}}else{let s=(l-o)/d,t=(h-o)/d;if(s>t)[s,t]=[t,s];a=Math.max(a,s);b=Math.min(b,t)}}if(ok&&a<b)return 0}return 1}
