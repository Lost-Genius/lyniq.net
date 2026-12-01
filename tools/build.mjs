import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for(const f of ['index.html','style.css','app.mjs','engine.mjs','worker.mjs','storage.mjs','findings.json'])await copyFile(`sandbox/${f}`,`dist/${f}`);
console.log('Built dist/: seven static files. No dependencies, database access or migration.');
