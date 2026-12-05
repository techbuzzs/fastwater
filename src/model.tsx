import { useEffect,useState } from "react";
import { amount,choices,metric } from "./types";
import {dayKey,daysFrom} from "./common";
import type {Inputs,Model} from "./types";
import {trackEvent} from "./lib/track";
const protocols=["14:10","16:8","18:6","20:4","23:1"];
function localTime(date=new Date()){return dayKey(date)+"T"+[date.getHours(),date.getMinutes()].map(n=>String(n).padStart(2,"0")).join(":");}
function hydration(v:Inputs):Record<string,number>{
 const w:unknown=JSON.parse(v.history);
 if(!w||typeof w!=="object"||Object.entries(w).some(([k,n])=>!/^\d{4}-\d{2}-\d{2}$/.test(k)||typeof n!=="number"||!Number.isFinite(n)||n<0||n>20000))throw Error("Invalid hydration history.");
 return w as Record<string,number>;
}
function Wheel({start,target}:{start:number;target:number}){
 const [now,setNow]=useState(Date.now);
 useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id);},[]);
 const done=Math.max(0,now-start),needed=target*3600000,p=Math.min(1,done/needed),remain=Math.max(0,needed-done);
 return <div className="bench-label"><svg className="bench-chart" viewBox="0 0 220 140" role="img" aria-label="Fasting interval progress"><circle cx="110" cy="62" r="46" stroke="var(--border)" strokeWidth="8" fill="none"/><circle cx="110" cy="62" r="46" transform="rotate(-90 110 62)" stroke="var(--accent)" strokeWidth="8" fill="none" pathLength="100" strokeDasharray={String(p*100)+" 100"}/><text x="110" y="67" textAnchor="middle" fontSize="15" fill="var(--text-primary)">{Math.round(p*100)}%</text><text x="110" y="128" textAnchor="middle" fontSize="12" fill="var(--text-primary)">{(remain/3600000).toFixed(2)} h remaining</text></svg><p>{(done/3600000).toFixed(2)} h elapsed · {now<start?"Scheduled":p===1?"Eating window may begin":"Fasting timer active"}</p></div>;
}
function milestone(water:number,goal:number,opens:Date){
 const canvas=document.createElement("canvas");canvas.width=960;canvas.height=440;const ctx=canvas.getContext("2d");if(!ctx)return;
 const theme=getComputedStyle(document.documentElement),pick=(name:string)=>theme.getPropertyValue(name).trim();
 ctx.fillStyle=pick("--bg-canvas");ctx.fillRect(0,0,960,440);ctx.fillStyle=pick("--text-primary");ctx.font="bold 43px system-ui";ctx.fillText("Fasting & hydration log",45,82);
 ctx.font="34px system-ui";ctx.fillText(water+" / "+goal+" mL recorded today",45,160);ctx.font="27px system-ui";ctx.fillText("Target window: "+opens.toLocaleString(),45,226,860);
 ctx.fillStyle=pick("--border");ctx.fillRect(45,284,870,24);ctx.fillStyle=pick("--accent");ctx.fillRect(45,284,Math.min(1,water/goal)*870,24);
 ctx.fillStyle=pick("--text-primary");ctx.font="21px system-ui";ctx.fillText(location.hostname,45,374);
 canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="hydration-milestone.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);trackEvent("share");trackEvent("activate");});
}
export const model:Model={initial:{plan:"16:8",start:localTime(),goal:"3000",history:"{}"},autoSave:true,
 fields:[{key:"plan",label:"Timing protocol (hours)",kind:"select",options:choices(protocols)},{key:"start",label:"Local fasting start (YYYY-MM-DDTHH:MM)"},{key:"goal",label:"Your daily water goal (mL)",kind:"number"}],
 actions:[{label:"Start now",apply:v=>({...v,start:localTime()})},...[250,500,750].map(n=>({label:"Add "+n+" mL",apply:(v:Inputs)=>{const history=hydration(v),today=dayKey();history[today]=Math.min(20000,(history[today]??0)+n);return {...v,history:JSON.stringify(Object.fromEntries(Object.entries(history).filter(([day])=>day>=daysFrom(today,-365))))};}}))],
 run(v){
  const start=+new Date(v.start),hours=Number(v.plan.split(":")[0]),goal=amount(v.goal,1,20000),today=dayKey(),water=hydration(v);
  if(!Number.isFinite(start)||!protocols.includes(v.plan))throw Error("Enter a valid local start time.");
  const end=new Date(start+hours*3600000),dates=Array.from({length:14},(_,i)=>daysFrom(today,i-13)),todayWater=water[today]??0;
  return{metrics:[metric("Target opens",end.toLocaleString()),metric("Today",todayWater+" / "+goal+" mL")],view:<><Wheel start={start} target={hours}/><svg className="bench-chart" viewBox="0 0 420 148" role="img" aria-label="Daily water intake for the last 14 days"><path d="M18 118H405" stroke="var(--border)"/>{dates.map((day,i)=>{const height=90*(water[day]??0)/Math.max(goal,...dates.map(d=>water[d]??0));return <rect key={day} x={20+i*27} y={118-height} width="20" height={height} fill="var(--accent)"><title>{day}: {water[day]??0} mL</title></rect>;})}<text x="18" y="139" fill="var(--text-primary)" fontSize="11">{dates[0]}</text><text x="341" y="139" fill="var(--text-primary)" fontSize="11">{today}</text></svg><button type="button" className="button-outline" onClick={()=>milestone(todayWater,goal,end)}>Download milestone card</button></>,text:"Today's water: "+todayWater+" mL · Chosen goal: "+goal+" mL\nTarget window: "+end.toLocaleString(),copyLabel:"Copy milestone",
  caption:"This is a timing and logging tool. Its timer cannot identify ketosis, autophagy, or other personal metabolic changes."};
 }
};
