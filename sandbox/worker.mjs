import {simulate,compare} from './engine.mjs';
self.onmessage=({data})=>{try{self.postMessage({id:data.id,result:data.kind==='ensemble'?compare(data.parameters):{scenario:simulate(data.parameters,{ledger:true}),baseline:simulate({seed:data.parameters.seed,months:data.parameters.months})}});}catch(e){self.postMessage({id:data.id,error:e.message});}};
