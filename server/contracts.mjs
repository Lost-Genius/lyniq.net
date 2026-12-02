import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';import {validateCheckpoint,VERSION} from '../sandbox/engine.mjs';
export const COOKIE='__Host-lyniq_econ',MAX_BODY=3800000,STORAGE_LIMIT=100000000;
export const hash=value=>createHash('sha256').update(value).digest('hex');
const sign=(body,secret)=>createHmac('sha256',secret+':economic-sandbox-v1').update(body).digest('base64url');
export function sessionToken(user,secret,now=Date.now()){const body=Buffer.from(JSON.stringify({id:user.id,tag:hash(user.password_hash),exp:Math.floor(now/1000)+86400})).toString('base64url');return body+'.'+sign(body,secret);}
export function readSession(token,secret,now=Date.now()){try{if(typeof token!=='string'||token.length>1024)return null;const [body,mac,...rest]=token.split('.');if(rest.length||!body||!mac)return null;const expected=Buffer.from(sign(body,secret)),actual=Buffer.from(mac);if(expected.length!==actual.length||!timingSafeEqual(expected,actual))return null;const p=JSON.parse(Buffer.from(body,'base64url'));if(!Number.isSafeInteger(p.id)||p.id<1||!Number.isInteger(p.exp)||p.exp<=now/1000||p.exp>now/1000+86401||!/^[a-f0-9]{64}$/.test(p.tag))return null;return p;}catch{return null;}}
export function packCheckpoint(c){
  if(!c||c.schema!==1||typeof c.runId!=='string'||! /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(c.runId))throw Error('Invalid checkpoint identifier');
  validateCheckpoint(c.scenario);validateCheckpoint(c.baseline);
  for(const k of ['households','seed','months'])if(c.scenario.parameters[k]!==c.baseline.parameters[k])throw Error('Mismatched baseline');
  if(c.scenario.parameters.households!==10000||c.scenario.month!==c.baseline.month)throw Error('Expected paired 10,000-household checkpoint');
  const normalized={schema:1,runId:c.runId,scenario:c.scenario,baseline:c.baseline};const raw=JSON.stringify(normalized);
  if(Buffer.byteLength(raw)>MAX_BODY)throw Error('Checkpoint exceeds free-service request budget');
  const payload=gzipSync(raw);if(payload.length>1500000)throw Error('Compressed checkpoint too large');
  return {payload,sha256:hash(raw),month:c.scenario.month,version:c.scenario.version,dataVersion:c.scenario.dataVersion,runId:c.runId};
}
export function unpackCheckpoint(payload,sha){const raw=gunzipSync(payload,{maxOutputLength:MAX_BODY}).toString();if(hash(raw)!==sha)throw Error('Stored checkpoint integrity failure');return JSON.parse(raw);}
