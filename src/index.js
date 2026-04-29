import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { createNodeWebSocket } from "@hono/node-ws";

const app = new Hono();
const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({ app });

let hostConnected = false;
let isSessionOpen = false;
let secretNumber = 0;

const clients = new Map();

app.use("/client", serveStatic({ path: "./public/index.html" }));

app.get("/", c => c.text("Server Aktif"));

app.get("/ws", upgradeWebSocket(() => {

return {

onOpen(_, ws){

clients.set(ws.raw,{
ws,
username:"Anon",
role:"player"
});

console.log("Client masuk");
},

onMessage(event, ws){

const client = clients.get(ws.raw);
const data = JSON.parse(event.data);

console.log("DATA:", data);


// JOIN
if(data.type==="JOIN"){

client.username = data.username;
client.role = data.role;

if(client.role==="host"){
if(hostConnected){
ws.send(JSON.stringify({
type:"INFO",
message:"Host sudah ada"
}));
return;
}
hostConnected = true;
}

broadcast({
type:"INFO",
message:client.username + " masuk"
});
}


// START
if(data.type==="START_SESSION"){

if(client.role!=="host") return;

secretNumber = parseInt(data.number);
isSessionOpen = true;

console.log("ANGKA:", secretNumber);

broadcast({
type:"SESSION_STARTED"
});
}


// GUESS
if(data.type==="GUESS"){

if(client.role!=="player") return;
if(!isSessionOpen) return;

const guess = parseInt(data.number);

console.log("TEBAKAN:", guess);

if(guess < secretNumber){

ws.send(JSON.stringify({
type:"HINT",
message:"📉 Terlalu rendah!"
}));

}
else if(guess > secretNumber){

ws.send(JSON.stringify({
type:"HINT",
message:"📈 Terlalu tinggi!"
}));

}
else{

isSessionOpen = false;

broadcast({
type:"WINNER",
winner:client.username,
number:secretNumber
});

}

}

},

onClose(_,ws){
clients.delete(ws.raw);
}

};

}));

function broadcast(data){

const payload = JSON.stringify(data);

clients.forEach(client=>{
client.ws.send(payload);
});

}

const server = serve({
fetch: app.fetch,
port:3000
}, info=>{
console.log("Jalan:", info.port);
});

injectWebSocket(server);