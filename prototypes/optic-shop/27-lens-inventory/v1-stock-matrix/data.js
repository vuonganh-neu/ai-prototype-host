const lensCatalog = [
 {name:'Chemi U2 1.56',sku:'TR-CHM-156',tiers:[[-3,0,-1.5,0],[-6,-3.25,-2,0]],min:3},
 {name:'Essilor Crizal Rock 1.60',sku:'LNS-ESS-160-ROCK',tiers:[[-8,-6.25,-4,-2.25],[-8,-6.25,-2,0],[-6,-4.25,-2,0],[-4,0,-2,0],[.25,2,-2,0]],min:2},
 {name:'Hoya 1.67 · Phân bên',sku:'TR-HOY-167',tiers:[[-3,0,-1,0],[-6,-3.25,-1,0]],min:2,sided:true}
];
const essilor = {'-7,-3':8,'-7,-1':12,'-5,-1':28,'-3,-1':17,'-2.5,-0.75':30,'1,0':20};
function makeCells(){
 const cells=[];
 lensCatalog.forEach((p,i)=>p.tiers.forEach(([a,b,c,d],t)=>{
   for(const side of p.sided?['R','L']:['U']) for(let s=a;s<=b;s+=.25)for(let y=c;y<=d;y+=.25){
     const k=Math.abs(s*4)*17+Math.abs(y*4)*31+i*5+t+(side==='L'?3:0);
     const qty=i===1?essilor[[s,y]]||0:(k*7+3)%11;
     const policy=i===1&&!qty?'ask':k%23===0&&!qty?'off':k%13===1?'ask':'keep';
     cells.push({id:cells.length,i,t,s,y,side,qty,policy,wait:policy==='keep'&&qty<2&&k%3===0?2:0});
   }
 }));
 return {cells,log:[]};
}
