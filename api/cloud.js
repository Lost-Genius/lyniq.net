import postgres from 'postgres';import bcrypt from 'bcryptjs';import {performance} from 'node:perf_hooks';
import {COOKIE,MAX_BODY,STORAGE_LIMIT,hash,sessionToken,readSession,packCheckpoint,unpackCheckpoint} from '../server/contracts.mjs';
let connection;
const fail=(status,message)=>Object.assign(new Error(message),{status});
function database(){if(!process.env.DATABASE_URL||!process.env.NEXTAUTH_SECRET)throw fail(503,'Owner cloud storage is not configured. Local checkpoints remain available.');return connection??=postgres(process.env.DATABASE_URL,{max:1,idle_timeout:5,connect_timeout:8,prepare:false,connection:{statement_timeout:8000}});}
async function owner(sql,id){const rows=await sql`SELECT u.id,p.password_hash FROM newsroom.users u JOIN newsroom.user_passwords p ON p.user_id=u.id WHERE u.id=${id} AND (u.role='admin' OR EXISTS(SELECT 1 FROM newsroom.team_members t WHERE t.user_id=u.id AND t.role='owner'))`;return rows[0];}
async function throttle(sql,key,seconds,limit){const [row]=await sql`INSERT INTO economic_sandbox.rate_limits(key,window_start,count) VALUES(${key},now(),1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN economic_sandbox.rate_limits.window_start<now()-(${seconds}*interval '1 second') THEN 1 ELSE economic_sandbox.rate_limits.count+1 END,window_start=CASE WHEN economic_sandbox.rate_limits.window_start<now()-(${seconds}*interval '1 second') THEN now() ELSE economic_sandbox.rate_limits.window_start END RETURNING count`;if(row.count>limit)throw fail(429,'Cloud request limit reached. Keep the local checkpoint and retry later.');}
export default async function handler(req,res){const start=performance.now();res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  try{
    const action=new URL(req.url,'https://www.lyniq.net').searchParams.get('action')||'status';
    if(!['GET','POST'].includes(req.method))throw fail(405,'Method not allowed');
    if(req.method==='POST'){
      const origin=req.headers.origin,host=req.headers.host;if(!origin||origin!=='https://'+host)throw fail(403,'Same-origin request required');
      if(!String(req.headers['content-type']||'').startsWith('application/json'))throw fail(415,'JSON required');
    }
    const isPost=req.method==='POST';if(isPost&&!['login','logout','save','finding'].includes(action)||!isPost&&!['status','list','load','findings'].includes(action))throw fail(405,'Action does not support this method');
    const body=isPost?(typeof req.body==='string'?JSON.parse(req.body):req.body)||{}:{};
    if(Number(req.headers['content-length']||0)>MAX_BODY||Buffer.byteLength(JSON.stringify(body))>MAX_BODY)throw fail(413,'Checkpoint exceeds the 3.8 MB request budget. Export it locally.');
    if(action==='logout'){res.setHeader('Set-Cookie',`${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`);return res.status(200).json({signedIn:false});}
    const secret=process.env.NEXTAUTH_SECRET;
    if(action==='login'){
      if(typeof body.email!=='string'||body.email.length>254||typeof body.password!=='string'||body.password.length>128)throw fail(400,'Enter your existing owner email and password');
      const sql=database();await throttle(sql,'login-global',900,30);
      // Only a fixed, small set of existing owner accounts can create sessions.
      const rows=await sql`SELECT u.id,p.password_hash FROM newsroom.users u JOIN newsroom.user_passwords p ON p.user_id=u.id WHERE lower(u.email)=${body.email.trim().toLowerCase()} AND (u.role='admin' OR EXISTS(SELECT 1 FROM newsroom.team_members t WHERE t.user_id=u.id AND t.role='owner'))`;
      const u=rows[0];if(!u||!await bcrypt.compare(body.password,u.password_hash))throw fail(401,'Owner sign-in failed');
      res.setHeader('Set-Cookie',`${COOKIE}=${sessionToken(u,secret)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400`);
      return res.status(200).json({signedIn:true});
    }
    const token=String(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
    const claims=secret?readSession(token,secret):null;
    if(!claims){if(action==='status')return res.status(200).json({signedIn:false,configured:!!(secret&&process.env.DATABASE_URL)});throw fail(401,'Sign in with the existing Lyniq owner account');}
    const sql=database(),u=await owner(sql,claims.id);if(!u||hash(u.password_hash)!==claims.tag)throw fail(401,'Session expired; sign in again');
    await throttle(sql,'requests:'+u.id,3600,120);
    if(action==='status'){const [info]=await sql`SELECT current_database() AS database, coalesce(sum(octet_length(payload)),0)::bigint AS bytes FROM economic_sandbox.checkpoints`;return res.status(200).json({signedIn:true,database:info.database,storedBytes:Number(info.bytes),storageLimit:STORAGE_LIMIT});}
    if(action==='list'){const rows=await sql`SELECT id,run_id,month,model_version,data_version,sha256,created_at FROM economic_sandbox.checkpoints WHERE owner_id=${u.id} ORDER BY created_at DESC LIMIT 50`;return res.status(200).json({checkpoints:rows});}
    if(action==='load'){const id=new URL(req.url,'https://www.lyniq.net').searchParams.get('id');if(!/^\d{1,16}$/.test(id||''))throw fail(400,'Invalid checkpoint');const [row]=await sql`SELECT payload,sha256 FROM economic_sandbox.checkpoints WHERE id=${id} AND owner_id=${u.id}`;if(!row)throw fail(404,'Checkpoint not found');return res.status(200).json({checkpoint:unpackCheckpoint(row.payload,row.sha256),elapsedMs:performance.now()-start});}
    if(action==='save'){
      await throttle(sql,'writes:'+u.id,60,6);let packed;try{packed=packCheckpoint(body.checkpoint);}catch(e){throw fail(400,e.message);}
      const record=await sql.begin(async tx=>{await tx`SELECT pg_advisory_xact_lock(173118217)`;
        const [old]=await tx`SELECT id,sha256 FROM economic_sandbox.checkpoints WHERE owner_id=${u.id} AND run_id=${packed.runId} AND month=${packed.month}`;
        if(old){if(old.sha256!==packed.sha256)throw fail(409,'This run/month already has a different preserved checkpoint. Start a separately identified run.');return old;}
        const [usage]=await tx`SELECT coalesce(sum(octet_length(payload)),0)::bigint AS bytes FROM economic_sandbox.checkpoints`;
        if(Number(usage.bytes)+packed.payload.length>STORAGE_LIMIT)throw fail(507,'Cloud checkpoint budget is full. Existing results are preserved; export locally.');
        const [row]=await tx`INSERT INTO economic_sandbox.checkpoints(owner_id,run_id,month,model_version,data_version,sha256,payload) VALUES(${u.id},${packed.runId},${packed.month},${packed.version},${packed.dataVersion},${packed.sha256},${packed.payload}) RETURNING id,sha256`;return row;});
      return res.status(200).json({...record,storedBytes:packed.payload.length,elapsedMs:performance.now()-start});
    }
    if(action==='finding'){if(typeof body.note!=='string'||body.note.trim().length<1||body.note.length>4000||!/^\d{1,16}$/.test(String(body.checkpointId)))throw fail(400,'Choose a saved checkpoint and enter a note of 1–4,000 characters');await throttle(sql,'findings:'+u.id,86400,20);
      const rows=await sql`INSERT INTO economic_sandbox.findings(owner_id,checkpoint_id,note) SELECT ${u.id},id,${body.note.trim()} FROM economic_sandbox.checkpoints WHERE id=${body.checkpointId} AND owner_id=${u.id} RETURNING id`;if(!rows.length)throw fail(404,'Checkpoint not found');return res.status(200).json({id:rows[0].id});}
    if(action==='findings'){return res.status(200).json({findings:await sql`SELECT id,checkpoint_id,note,created_at FROM economic_sandbox.findings WHERE owner_id=${u.id} ORDER BY created_at DESC LIMIT 50`});}
  }catch(e){const status=e.status||(e instanceof SyntaxError?400:503);res.status(status).json({error:e.status?e.message:status===400?'Invalid JSON':'Cloud storage unavailable. Your local checkpoint remains available.'});}
}
