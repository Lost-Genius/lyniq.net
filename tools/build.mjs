import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for(const f of ['index.html','style.css','app.mjs','engine.mjs','worker.mjs','storage.mjs','cloud.mjs','findings.json'])await copyFile(`sandbox/${f}`,`dist/${f}`);
console.log('Built dist/: eight frontend files. Cloud API deployed separately; no build-time database access or migration.');
