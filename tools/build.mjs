import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for(const f of ['index.html','style.css','app.mjs','engine.mjs','engine-v2.mjs','tax.mjs','history.mjs','history-results.json','worker.mjs','storage.mjs','cloud.mjs','findings.json'])await copyFile(`sandbox/${f}`,`dist/${f}`);
console.log('Built dist/: frontend assets. Cloud API deployed separately; no build-time database access or migration.');
