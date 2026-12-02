import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';import {createSimulation,validateCheckpoint,csv} from '../sandbox/engine.mjs';
const directory='C:/Users/mahar/Desktop/ai/Trinidad Econ Simulation/';
const checkpoint=JSON.parse(await readFile(directory+'tt-sandbox-checkpoint.json','utf8'));
validateCheckpoint(checkpoint.scenario);validateCheckpoint(checkpoint.baseline);
const direct=createSimulation(checkpoint.scenario.parameters);while(!direct.done)direct.step();
assert.deepEqual(checkpoint.scenario,direct.snapshot());
assert.equal((await readFile(directory+'tt-sandbox-2026 (2).csv','utf8')).replace(/\r\n/g,'\n'),csv(checkpoint.scenario.rows));
console.log(JSON.stringify({verified:true,version:checkpoint.scenario.version,households:checkpoint.scenario.parameters.households,month:checkpoint.scenario.month,runId:checkpoint.runId,exactUninterruptedMatch:true,csvMatchesCheckpoint:true}));
