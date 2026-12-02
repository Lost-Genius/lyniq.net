import test from 'node:test';import assert from 'node:assert/strict';import {Worker} from 'node:worker_threads';import {createSimulation,DEFAULTS} from './engine.mjs';
test('worker pauses, stops, restores and completes the same trajectory',{timeout:30000},async()=>{
  const url=new URL('./worker.mjs',import.meta.url).href;
  const worker=new Worker(new URL('data:text/javascript,'+encodeURIComponent(`import {parentPort} from 'node:worker_threads';globalThis.self={postMessage:m=>parentPort.postMessage(m)};await import(${JSON.stringify(url)});parentPort.on('message',data=>self.onmessage({data}));`)));
  const queue=[],waiters=[];worker.on('message',m=>{if(waiters.length)waiters.shift()(m);else queue.push(m);});
  const next=()=>queue.length?Promise.resolve(queue.shift()):new Promise(r=>waiters.push(r));
  const send=m=>worker.postMessage({id:1,...m});
  try{send({kind:'run',runId:'test',parameters:{...DEFAULTS,months:24},delay:10});let first=await next();assert.equal(first.checkpoint.scenario.month,0);send({kind:'saved'});
    let paused;for(;;){const m=await next();assert.ok(!m.error,m.error);if(m.progress===3)send({kind:'pause'});if(m.checkpoint){if(m.status==='paused'){paused=m.checkpoint;break;}send({kind:'saved'});}}
    assert.ok(paused.scenario.month>=3);send({kind:'stop'});let stopped=await next();assert.equal(stopped.status,'stopped');assert.equal(stopped.checkpoint.scenario.month,paused.scenario.month);
    send({kind:'restore',runId:'test',checkpoint:stopped.checkpoint});const restored=await next();assert.equal(restored.status,'paused');send({kind:'resume'});
    let final;for(;;){const m=await next();assert.ok(!m.error,m.error);if(m.checkpoint){if(m.status==='complete'){final=m.checkpoint;break;}send({kind:'saved'});}}
    const direct=createSimulation({...DEFAULTS,months:24});while(!direct.done)direct.step();assert.deepEqual(final.scenario,direct.snapshot());
    send({kind:'ensemble',parameters:{...DEFAULTS,households:240,months:12}});const comparison=await next();assert.equal(comparison.result.samples.length,5);assert.equal(comparison.result.mean,0);
  }finally{await worker.terminate();}
});
