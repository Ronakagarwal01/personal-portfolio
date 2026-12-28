import worker from './worker.js'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:'); db.exec(readFileSync('schema.sql','utf8'))
const env={DB:{prepare:q=>({bind:(...args)=>{let stmt=db.prepare(q),a=args.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x);return {first:()=>stmt.get(...a),run:()=>{let r=stmt.run(...a);return {meta:{changes:r.changes,last_row_id:r.lastInsertRowid}}}}}})}}
let calls=0
global.fetch=async()=>Response.json({success:++calls>1})
const site='https://ronakagarwal.tech'
const send=(path,body)=>worker.fetch(new Request(site+'/api/'+path,{method:'POST',headers:{Origin:site,'Content-Type':'application/json','X-Contact-Version':'2'},body}),env)
const msg=opts=>send('message',JSON.stringify({sender:'Test',subject:'test',email:'test@example.org',body:'test',...opts}))
assert.equal((await msg({website:'spam'})).status,400)
let r=await msg();assert.equal(r.status,202)
const {receipt}=await r.json()
assert.equal((await send('receipt',receipt)).status,200)
assert.equal((await msg()).status,200)
assert.equal(calls,1)
assert.equal((await msg({body:'second'})).status,200)
assert.equal((await send('event','resume_click')).status,200)
assert.equal((await send('event','personal data')).status,400)
assert.equal(db.prepare('select total from activity').get().total,1)
console.log('passed')
