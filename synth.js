function render(a){
 const rate=22050,n=Math.round(a.seconds*rate),out=new Uint8Array(44+2*n),v=new DataView(out.buffer);
 function tag(i,s){for(let k=0;k<s.length;k++)out[i+k]=s.charCodeAt(k)}
 tag(0,'RIFF');v.setUint32(4,36+2*n,true);tag(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,2*rate,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,n*2,true);
 const k=a.variant,TAU=2*Math.PI,S=x=>Math.sin(TAU*x),hz=m=>440*2**((m-69)/12);
 let seed=7139+k*591,lo=0,mid=0,prev=0,peak=0,energy=0;
 const minor=[1,2,3].includes(k),scale=minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],degree=d=>scale[d%7]+12*Math.floor(d/7);
 const phrases=[[4,2,1,0,2,4,6,5],[0,1,0,4,0,1,3,2],[4,3,2,0,1,2,1,0],[0,4,3,5,4,1,2,6],[0,5,2,6,1,4,2,0],[0,2,4,7,6,4,1,3],[2,4,5,4,1,2,4,0]];
 const jingles=[[60,64,67,72],[65,62,60,55],[62,66,69,73,74],[64,71,76,83],[60,67,62,69,64,72]];
 for(let i=0;i<n;i++){
 const t=i/rate,u=i/n;seed=(Math.imul(seed,1664525)+1013904223)>>>0;let noise=seed/2147483648-1;lo+=.012*(noise-lo);mid+=.22*(noise-mid);let x=0;
 if(a.category==='bgm'){
 const beat=a.seconds/32,b=t/beat,j=Math.floor(b),bar=Math.floor(j/4),root=[0,5,3,4,0,2,3,4][bar],base=[60,50,55,47,60,55,58][k],p=(b-j)*beat,bass=hz(base-12+degree(root));let env=(1-Math.exp(-p*55))*Math.exp(-p/(beat*(k===2||k===6?1:.4)))*Math.min(1,(beat-p)*60);
 const melody=hz(base+12+degree((phrases[k][(j+bar)%8]+(bar%2?root:0))%10));if((j+bar)%7!==5)x+=.30*env*(S(melody*p)+.23*S(melody*p*2)+(k===5?.17:0)*S(3*melody*p));
 x+=.22*env*S(bass*p);
 for(let d of [0,2,4]){let q=(b%4)*beat,f=hz(base+degree(root+d));x+=.065*S(f*q)*Math.min(1,q*10,(4*beat-q)*9)}
 if([1,3,4,5].includes(k)){x+=(j%2===0?.3*S(52*p+1-Math.exp(-p*33)):.16*(noise-mid))*Math.exp(-p*27);x+=.04*(noise-mid)*Math.exp(-(p%(beat/2))*68)}
 }else if(a.category==='ambience'){
 const swell=.68+.24*S(u*2)+.08*S(u*5);if(k===0)x=.55*mid+.065*(noise-mid)+.10*lo;else if(k===1)x=3.3*lo*swell+.14*mid*swell*swell;else if(k===2)x=.17*S(47*t+.13*S(u*4))+.06*S(94*t)+.55*lo;else if(k===3){let step=Math.floor(t*2),p=t%0.5;x=(.70*S((75+step%2*12)*p)*Math.exp(-p*32)+mid*.7*Math.exp(-p*16))*(1-Math.exp(-p*200))}else x=.48*lo+.035*S(50*t)+.014*S(100*t);
 }else if(a.category==='game'&&k<4){let f=[92,61,130,910][k];x=(.63*S(f*t+1.3*(1-Math.exp(-45*t)))+.34*mid)*Math.exp(-u*6);if(k===2)x+=.7*noise*Math.exp(-u*13);if(k===3)x+=.35*S(2210*t)*Math.exp(-u*16);
 }else{const notes=a.category==='cue'?jingles[k]:a.category==='system'?[[79],[72,79],[72,65],[64,64],[79,86]][k]:k===4?[72,76,79]:[76,79,83,88];let z=u*notes.length,h=Math.min(notes.length-1,Math.floor(z)),p=(z-h)*a.seconds/notes.length,f=hz(notes[h]);x=(.65*S(f*p)+.18*S(2*f*p)+.08*S(3*f*p))*Math.exp(-2.9*(z-h))*Math.min(1,p*320,(1-z+h)*50)}
 x*=Math.min(1,i/(a.loop?330:60),(n-1-i)/(a.loop?330:100));let sample=Math.round(27000*Math.tanh(x));peak=Math.max(peak,Math.abs(sample));energy+=sample*sample;v.setInt16(44+2*i,sample,true)
 }if(peak<100||energy/n<10)throw Error(a.id+' silent');return out
}