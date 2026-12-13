// Builds index.html: inlines the engine and the probe results into page.html.
const fs=require('fs'),d=__dirname;
const eng=fs.readFileSync(d+'/engine.cjs','utf8').replace(/^module\.exports=.*$/m,'');
const res=JSON.stringify(JSON.parse(fs.readFileSync(d+'/probe_results.json','utf8')));
fs.writeFileSync(d+'/index.html',fs.readFileSync(d+'/page.html','utf8').replace('/*ENGINE*/',()=>eng).replace('/*RESULTS*/',()=>res));
console.log('built',fs.statSync(d+'/index.html').size,'bytes');
