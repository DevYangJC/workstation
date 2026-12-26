const fs=require('fs');
(async()=>{
 const pages=await (await fetch('http://127.0.0.1:9223/json/list')).json();
 const page=pages.find(p=>p.type==='page'&&p.url.includes('index.html'));
 if(!page)throw Error('Browser page unavailable');
 const ws=new WebSocket(page.webSocketDebuggerUrl);let seq=0;const pending=new Map();const errors=[];
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}}};
 await new Promise(r=>ws.onopen=r);
 const cmd=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await cmd('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const check=(v,msg)=>{if(!v)throw Error(msg);console.log('PASS',msg);};
 const shot=async name=>{await ev('new Promise(r=>setTimeout(r,300))');const r=await cmd('Page.captureScreenshot',{format:'png'});fs.writeFileSync(name,Buffer.from(r.data,'base64'));};
 await cmd('Runtime.enable');await cmd('Page.enable');await cmd('Page.reload',{ignoreCache:true});
 await new Promise(r=>setTimeout(r,500));
 check(await ev('!!App.D.biz'),'application initializes with business data');
 await ev('closeDrawer(); App.D.nav="home";renderAll()');
 check(await ev('Object.keys(BIZ_DEF).filter(k=>k!=="home").every(k=>bizCardStat(k).risk<=bizCardStat(k).total)'),'risk count does not exceed distinct records');
 console.log('stats',await ev('JSON.stringify(["wh","supply","process"].map(k=>({module:k,...bizCardStat(k)})))'));
 await shot('docs/screenshot-factory-home.png');
 for(const mod of ['sales','purchase','rd','process','pmc','supply','wh','maint','prod','qc']){
  await ev(`App.D.nav=${JSON.stringify(mod)};renderAll()`);
  check(await ev('document.querySelectorAll("#page tbody tr").length>0 && !/undefined|NaN/.test(document.querySelector("#page").textContent)'),mod+' page renders records');
 }
 await ev('App.D.nav="sales";renderAll();document.querySelector("[data-bizrow]").click()');
 console.log('timeline',await ev('JSON.stringify([...document.querySelectorAll(".dr-tl .tl-row")].map(e=>({width:e.getBoundingClientRect().width,cols:getComputedStyle(e).gridTemplateColumns,label:e.querySelector(".tl-n").getBoundingClientRect().width})))'));
 check(await ev('[...document.querySelectorAll(".tl-n")].every(e=>e.getBoundingClientRect().width>60&&e.getBoundingClientRect().height<30)'),'drawer state labels remain horizontal');
 await shot('docs/screenshot-business-drawer.png');
 await ev('closeDrawer();App.D.nav="ws";renderAll()');
 check(await ev('getComputedStyle(document.querySelector("#stageInner")).transform==="none"&&document.querySelector("#stageInner svg").getBoundingClientRect().width>0'),'workshop uses visible SVG without CSS scaling');
 await shot('docs/screenshot-workshop-hd.png');
 check(await ev('zoomActual();App.Z.s===1'),'1:1 workshop scale');
 check(await ev('focusZone(App.D.zones[0].id);Number.isFinite(App.Z.s)&&App.Z.s>0'),'workshop area focus');
 await shot('docs/screenshot-workshop-focus.png');
 check(await ev('(function(){var old=App.Z.s;zoomAt(1.1);return App.Z.s>old;})()'),'anchored zoom');
 check(await ev('(function(){var d=lightData(App.D);return !!d.biz&&Object.keys(d.biz).length===10;})()'),'business data included in save');
 const old=await ev('(function(){var d=lightData(App.D);delete d.biz;d.ver=4;var n=normalizeD(d);return Object.keys(n.biz).length===10;})()');check(old,'v4 data migration');
 const flow=await ev(`(function(){
 var original=App.D, saved=save;var result={};App.D=normalizeD(JSON.parse(JSON.stringify(lightData(original))));save=function(){};
 try {
 var po=bizList('purchase','po').find(x=>!x.received&&x.status!=='已入库');
 var sum=()=>bizList('wh','item').reduce((n,x)=>n+(+x.qty||0),0), before=sum(), count=bizList('qc','insp').length;
 bizAct('in','purchase','po',po.id);bizAct('in','purchase','po',po.id);
 result.receiptProtected=sum()===before&&bizList('qc','insp').length===count+1;
 var iq=bizList('qc','insp').find(x=>x.sourceId===po.id&&x.sourceMod==='purchase');
 bizAct('pass','qc','insp',iq.id);var after=sum();bizAct('pass','qc','insp',iq.id);
 result.inboundOnce=after===before+(+po.qty)&&sum()===after&&po.status==='已入库';
 result.finalQualityStable=bizNextStatus('qc','insp',iq)===null;
 var prior= bizList('qc','insp').length;bizDel('qc','insp',iq.id);result.linkedInspectionProtected=bizList('qc','insp').length===prior;
 var wo=bizList('prod','wo').find(x=>x.status==='待开工');bizAdvance('prod','wo',wo.id);bizAdvance('prod','wo',wo.id);bizAdvance('prod','wo',wo.id);
 result.qualityGate=wo.status==='待检验'&&wo.done!==wo.qty;
 var oq=bizList('qc','insp').find(x=>x.sourceId===wo.id&&x.sourceMod==='prod');before=sum();bizAct('pass','qc','insp',oq.id);after=sum();bizAct('pass','qc','insp',oq.id);
 result.productionClosed=wo.status==='已完工'&&wo.done===wo.qty&&after===before+(+wo.qty)&&sum()===after;
 var seed=bizList('maint','wo').find(x=>x.status!=='已完成');var machines=JSON.stringify(App.D.machines);bizAct('finish','maint','wo',seed.id);result.noWrongMachine=JSON.stringify(App.D.machines)===machines;
 var one=bizNumber('prod','wo','MO-');bizOf('prod').wo.push(br(one,'test','',1,'片',todayStr(),'待开工',''));var two=bizNumber('prod','wo','MO-');result.uniqueNumbers=one!==two;
 return result;
 } finally {App.D=original;save=saved;renderAll();}
 })()`);
 for(const [name,value] of Object.entries(flow))check(value,name);
 check(errors.length===0,'no uncaught browser exceptions');
 await ev('App.D.nav="home";renderAll()');
 for(const width of [1440,1080]) {
  await cmd('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
  await ev('App.D.nav="home";renderAll()');
  check(await ev('document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll(".modcard")].every(e=>e.getBoundingClientRect().right<=innerWidth+1)'),width+'px homepage fits viewport');
 }
 await cmd('Emulation.clearDeviceMetricsOverride');
 ws.close();console.log('VERIFIED');
})().catch(e=>{console.error(e);process.exit(1)});
