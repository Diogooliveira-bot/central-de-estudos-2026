import crypto from 'node:crypto';

// Reference adapter for Node 20+ on the Windows Léo process.
// No CLI, no automatic startup, no direct WhatsApp Web dependency.
// The existing local service must inject an approved transport after homologation.
export function createLeoBridgeClient({endpoint,key,fetcher=fetch,now=Date.now,nonce=crypto.randomUUID}){
  const url=new URL(endpoint);
  if(url.protocol!=='https:'||url.username||url.password||url.hash||
     url.pathname!=='/api/auth'||url.search!=='?bc_api=leo-bridge')throw Error('Invalid bridge endpoint');
  if(!/^[a-f0-9]{64}$/i.test(key))throw Error('Invalid bridge key');
  async function request(scope,body){
    const rawBody=JSON.stringify(body),timestamp=String(now()),id=nonce();
    const digest=crypto.createHash('sha256').update(rawBody).digest('hex');
    const signature=crypto.createHmac('sha256',Buffer.from(key,'hex')).update(['BC-LEO-V1',scope,timestamp,id,digest].join('\n')).digest('hex');
    const response=await fetcher(url.href,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({scope,rawBody,timestamp,nonce:id,signature}),redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('Bridge HTTP '+response.status);
    return response.json();
  }
  let busy=false;
  async function tick({transportReady=false,sendApprovedMessage,allowRealSend=false}={}){
    if(busy)return {status:'busy'};
    busy=true;
    try{
      const ready=transportReady===true&&typeof sendApprovedMessage==='function'&&allowRealSend===true;
      const heartbeat=await request('leo:heartbeat',{transportReady:ready});
      if(!heartbeat.dryRun&&!ready)return {status:'transport_unavailable'};
      const claim=await request('leo:outbox:claim',{});
      if(!claim.job)return {status:'empty'};
      const {eventId,leaseId}=claim.job,ids={eventId,leaseId};
      if(!claim.dryRun&&!ready){
        await request('leo:outbox:ack',{...ids,result:'not_started'});
        return {status:'transport_unavailable'};
      }
      // A lost begin response must NEVER cause a send. Server expires it as unknown.
      const begin=await request('leo:outbox:begin',ids);
      let result='unknown';
      if(begin.dryRun===true)result='simulated';
      else if(begin.ok===true&&ready&&/^55[1-9]\d{9,10}$/.test(begin.to||'')&&typeof begin.text==='string'){
        try{
          const accepted=await sendApprovedMessage({to:begin.to,text:begin.text,eventId});
          // Adapter must return an explicit positive acknowledgement. Exceptions may mean the send happened.
          if(accepted===true)result='sent';
        }catch{}
      }
      // Acknowledgements can be retried with new nonces, but the transport never is.
      for(let i=0;i<2;i++){
        try{await request('leo:outbox:ack',{...ids,result});return {status:result}}
        catch(error){if(i===1)return {status:'ack_unconfirmed'}}
      }
    }finally{busy=false}
  }
  return {tick};
}
