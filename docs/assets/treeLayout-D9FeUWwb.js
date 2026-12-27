function o(c){const i=[];function n(s,t){s&&(n(s.left,t+1),s.x=i.length*32,s.y=t*70,i.push(s),n(s.right,t+1))}n(c,0);const f=c.x;for(const s of i)s.x-=f}export{o as a};
