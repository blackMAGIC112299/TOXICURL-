const plans=[
  ["1 HOUR", "FREE", "FREE", "1 hour", 1],
  ["5 HOURS", "FREE", "FREE", "5 hours", 5],
  ["12 HOURS", "₹50", "$0.54", "12 hours", 12],
  ["1 DAY", "₹100", "$1.08", "1 day", 24],
  ["3 DAYS", "₹200", "$2.15", "3 days", 72],
  ["7 DAYS", "₹500", "$5.39", "7 days", 168],
  ["15 DAYS", "₹800", "$8.62", "15 days", 360],
  ["1 MONTH", "₹1,500", "$16.16", "30 days", 720],
  ["FULL SEASON", "₹2,800", "$30.17", "Full season", 0]
];
let keys=[
{key:"TXC-1D-A7K9-Q2",plan:"1 DAY",price:"₹100",status:"active",expires:"2026-12-05",deviceLimit:1,device:"Unbound"},
{key:"TXC-7D-P4M8-R6",plan:"7 DAYS",price:"₹500",status:"active",expires:"2026-12-11",deviceLimit:1,device:"Unbound"},
{key:"TXC-MO-X2N5-B1",plan:"1 MONTH",price:"₹1,500",status:"inactive",expires:"2027-01-03",deviceLimit:1,device:"Unbound"},
{key:"TXC-SE-C8V3-D9",plan:"FULL SEASON",price:"₹2,800",status:"blocked",expires:"2027-03-04",deviceLimit:1,device:"Unbound"},
{key:"TXC-3D-H6J1-W8",plan:"3 DAYS",price:"₹200",status:"active",expires:"2026-12-07",deviceLimit:1,device:"Unbound"},
{key:"TXC-15-Z9F2-L3",plan:"15 DAYS",price:"₹800",status:"active",expires:"2026-12-19",deviceLimit:1,device:"Unbound"}
];
let users=[{name:"Demo User 01",email:"user01@example.com",ref:"TOXIC-REF7",brand:"Sample brand",model:"Sample device",status:"active"},{name:"Demo User 02",email:"user02@example.com",ref:"TOXIC-REF2",brand:"Sample brand",model:"Sample device",status:"blocked"},{name:"Demo User 03",email:"user03@example.com",ref:"—",brand:"—",model:"Not connected",status:"active"}];
const $=id=>document.getElementById(id);
function status(s){return `<span class="status ${s}">${s.toUpperCase()}</span>`}
function renderKeys(){const rows=keys.map((k,i)=>`<tr><td class="key">${k.key}</td><td>${k.plan}</td><td>${k.price}</td><td>${status(k.status)}</td><td>${k.expires}</td><td><button class="action" onclick="toggleKey(${i})">${k.status==="active"?"Deactivate":k.status==="blocked"?"Unblock":"Activate"}</button> <button class="action" onclick="blockKey(${i})">Block</button></td></tr>`).join("");$("keyRows").innerHTML=rows;$("recentRows").innerHTML=keys.slice(0,5).map((k,i)=>`<tr><td class="key">${k.key}</td><td>${k.plan}</td><td>${status(k.status)}</td><td>${k.expires}</td><td><button class="action" onclick="toggleKey(${i})">Toggle</button></td></tr>`).join("");$("totalKeys").textContent=12+Math.max(0,keys.length-6);$("activeKeys").textContent=keys.filter(k=>k.status==="active").length+5}
function toggleKey(i){if(keys[i].status==="blocked"){keys[i].status="active"}else if(keys[i].status==="active"){keys[i].status="inactive"}else{keys[i].status="active"}renderKeys();toast("Demo key status updated.")}
function blockKey(i){keys[i].status="blocked";renderKeys();toast("Demo key blocked.")}
function makeKey(){const prefix=(($("keyPrefix")?.value||"TOXIC").trim().toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,12)||"TOXIC");const p=plans[Number($("planSelect").value)||0];const key=prefix+"-"+Math.random().toString(36).slice(2,6).toUpperCase()+"-"+Math.random().toString(36).slice(2,6).toUpperCase()+"-"+Math.random().toString(36).slice(2,4).toUpperCase();const expiry=p[4]===0?"Season end (set by owner)":"";keys.unshift({key,plan:p[0],price:p[1],status:"active",expires:expiry||(""+p[3]+" from activation"),deviceLimit:1,device:"Not bound yet"});renderKeys();toast("Single-device demo key created: "+key)}
function generate(){makeKey()}
function renderUsers(){$("userRows").innerHTML=users.map((u,i)=>`<tr><td>${u.name}</td><td>${u.email}</td><td>${u.ref}</td><td>${u.brand}</td><td>${u.model}</td><td>${status(u.status)}</td><td><button class="action" onclick="toggleUser(${i})">${u.status==="blocked"?"Unblock":"Block"}</button></td></tr>`).join("");$("blockedUsers").textContent=users.filter(u=>u.status==="blocked").length}
function toggleUser(i){users[i].status=users[i].status==="blocked"?"active":"blocked";renderUsers();toast("Demo user status updated.")}
function renderPrices(){$("priceGrid").innerHTML=plans.map(p=>`<div class="price-card"><div class="plan">TOXIC ${p[0]}</div><h2>${p[1]} <small style="font-size:13px;font-weight:500">/ ${p[3]}</small></h2><small>${p[2]} USD approx.</small><p>Premium access license · Single device</p></div>`).join("");$("planSelect").innerHTML=plans.map((p,i)=>`<option value="${i}">${p[0]} — ${p[1]} (${p[2]})</option>`).join("")}
function toast(t){const el=$("toast");el.textContent=t;el.style.display="block";setTimeout(()=>el.style.display="none",2600)}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".nav").forEach(n=>n.classList.remove("active"));b.classList.add("active");document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));$(b.dataset.view).classList.remove("hidden");$("pageTitle").textContent=b.querySelector("span").textContent}));
$("createSelected").addEventListener("click",makeKey);
renderKeys();renderUsers();renderPrices();