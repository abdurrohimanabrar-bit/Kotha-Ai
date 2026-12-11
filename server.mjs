import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('./public/',import.meta.url));
export function validate(body){
 if(!Array.isArray(body.messages)||!body.messages.length||body.messages.length>100)throw Error('Send between 1 and 100 messages.');
 let size=0;
 const messages=body.messages.map(m=>{if(!['user','assistant'].includes(m.role)||typeof m.content!=='string'||!m.content.trim()||m.content.length>20000)throw Error('Invalid message.');size+=m.content.length;return {role:m.role,content:m.content};});
 if(size>120000)throw Error('This conversation is too long. Please start a new chat.');
 return messages;
}
export function demoReply(text){
 const prefix='Demo response · This is a prepared example, not a live AI answer.\n\n';
 if(/code|python|javascript|কোড/i.test(text))return prefix+'Here is a small Python example:\n\n```python\ndef greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("Kotha"))\n```\n\nConnect an AI model in server settings to get code tailored to your question.';
 if(/plan|routine|পরিকল্পনা|প্ল্যান/i.test(text))return prefix+'A simple learning plan\n\n1. Choose one small goal.\n2. Spend 25 minutes learning the basics.\n3. Practice with a real example.\n4. Review what you learned.\n\nConnect an AI model for a plan tailored to you.';
 return prefix+'হ্যালো! আমি Kotha AI। এখানে বাংলা, Banglish বা English-এ কথা বলা যাবে।\n\nএখন তুমি চ্যাট পাঠানো, আগের চ্যাট খোলা, উত্তর কপি এবং চ্যাট ডাউনলোড পরীক্ষা করতে পারো। নিজের প্রশ্নের আসল উত্তর পেতে সার্ভারে AI সংযোগ চালু করতে হবে।';
}
export function createApp(){return http.createServer(async(req,res)=>{
 const json=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj));};
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com https://chatgpt.site https://*.chatgpt.site");
 try{
 const path=new URL(req.url,'http://localhost').pathname;
 if(req.method==='GET'&&path==='/api/status')return json(200,{mode:process.env.OPENAI_API_KEY?'live':'demo',model:process.env.OPENAI_MODEL||'gpt-4.1-mini'});
 if(req.method==='POST'&&path==='/api/chat'){
  if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return json(403,{error:'Origin not allowed.'});
  let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>200000)return json(413,{error:'Conversation too large.'});}
  let messages;try{messages=validate(JSON.parse(raw));}catch(e){return json(400,{error:e.message});}
  const controller=new AbortController();res.on('close',()=>controller.abort());
  const headers={'Content-Type':'text/event-stream','Cache-Control':'no-cache','X-Accel-Buffering':'no'};
  const event=(data)=>res.write('data: '+JSON.stringify(data)+'\n\n');
  if(!process.env.OPENAI_API_KEY){
   res.writeHead(200,headers);const words=demoReply(messages.at(-1).content).match(/.{1,14}/gs)||[];
   for(const word of words){if(controller.signal.aborted)return;event({type:'response.output_text.delta',delta:word});await new Promise(r=>setTimeout(r,22));}
   event({type:'response.completed'});return res.end();
  }
  const upstream=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',instructions:'You are Kotha, a helpful AI assistant. Reply in the language and writing style of the user, including Bengali or Banglish. Be accurate and candid about uncertainty. Use readable Markdown. You have no web browsing or file tools; do not claim to have used them.',input:messages,stream:true,store:false,max_output_tokens:4096}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(90000)])});
  if(!upstream.ok){await upstream.body?.cancel();return json(upstream.status===429?429:502,{error:upstream.status===401?'AI credentials were rejected. Check the server API key.':upstream.status===429?'AI usage limit reached. Check billing or try again later.':'The AI service could not answer. Check the configured model and try again.'});}
  res.writeHead(200,headers);for await(const chunk of upstream.body){if(controller.signal.aborted)return;res.write(chunk);}return res.end();
 }
 if(req.method!=='GET')return json(405,{error:'Method not allowed.'});
 const files={'/':'index.html','/app.js':'app.js','/style.css':'style.css'};if(!files[path])return json(404,{error:'Not found.'});
 const data=await readFile(root+files[path]);res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html; charset=utf-8');res.end(data);
 }catch(e){if(res.destroyed)return;if(res.headersSent)res.end();else json(502,{error:e.name==='TimeoutError'?'The AI request timed out. Please try again.':'Unable to complete the request. Please try again.'});}
});}
if(process.argv[1]===fileURLToPath(import.meta.url))createApp().listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Kotha AI listening on port '+(process.env.PORT||3000)));
