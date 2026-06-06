const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 8080 });
let players = {};
let mice = [];
function spawnMice() {
    mice = [];
    for (let i = 0; i < 30; i++) {
        mice.push({ id: i, x: Math.random()*2000-1000, y: Math.random()*2000-1000, vx: (Math.random()-0.5)*2, vy: (Math.random()-0.5)*2, dead: false });
    }
}
spawnMice();
setInterval(() => {
    mice.forEach(m => { if(!m.dead){ m.x+=m.vx; m.y+=m.vy; if(Math.random()<0.02){m.vx=(Math.random()-0.5)*2;m.vy=(Math.random()-0.5)*2;} m.x=Math.max(-1000,Math.min(1000,m.x)); m.y=Math.max(-1000,Math.min(1000,m.y)); }});
    broadcast({type:'state',players,mice});
}, 50);
function broadcast(d){const m=JSON.stringify(d);wss.clients.forEach(c=>{if(c.readyState===WebSocket.OPEN)c.send(m);});}
wss.on('connection', ws => {
    const id = Date.now()+Math.random();
    players[id] = {x:0,y:0,angle:0,color:`hsl(${Math.random()*360},70%,60%)`};
    ws.send(JSON.stringify({type:'init',id}));
    ws.on('message', raw => {
        try {
            const d = JSON.parse(raw);
            if(d.type==='move'&&players[id]){players[id].x=d.x;players[id].y=d.y;players[id].angle=d.angle;}
            if(d.type==='shoot'){mice.forEach(m=>{if(!m.dead&&Math.hypot(m.x-d.x,m.y-d.y)<30){m.dead=true;setTimeout(()=>{m.dead=false;m.x=Math.random()*2000-1000;m.y=Math.random()*2000-1000;},3000);}});}
        } catch(e){}
    });
    ws.on('close', () => { delete players[id]; });
});
console.log('Server running');
