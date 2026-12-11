const localMode=document.documentElement.dataset.mode==='local';
const $=s=>document.querySelector(s);
let chats=[],active=null,busy=false,controller=null;
try{const saved=JSON.parse(localStorage.getItem('kotha.wordpress.chats')||'[]');if(Array.isArray(saved))chats=saved.filter(c=>typeof c.id==='string'&&typeof c.title==='string'&&Array.isArray(c.messages)&&c.messages.every(m=>['user','assistant'].includes(m.role)&&typeof m.content==='string'));}catch{}
try{if(localStorage.getItem('kotha.wordpress.theme')==='light')document.body.classList.add('light');}catch{}
const current=()=>chats.find(c=>c.id===active);
const note=t=>$('#notice').textContent=t;
function save(){try{localStorage.setItem('kotha.wordpress.chats',JSON.stringify(chats));}catch{note('Browser storage is full or unavailable. Download this chat to keep a copy.');}}
function history(){const box=$('#history');box.replaceChildren();const filtered=chats.filter(c=>c.title.toLowerCase().includes($('#search').value.toLowerCase()));if(!filtered.length){const p=document.createElement('div');p.className='empty-history';p.textContent=chats.length?'No matching conversations.':'A fresh start. Your conversations will appear here.';box.append(p);}
 for(const c of filtered){const row=document.createElement('div');row.className='history-row'+(c.id===active?' active':'');const open=document.createElement('button');open.className='open-chat';open.textContent=c.title;open.disabled=busy;open.onclick=()=>{active=c.id;note('');render();document.body.classList.remove('sidebar-open');};const del=document.createElement('button');del.className='delete-chat';del.textContent='×';del.ariaLabel='Delete '+c.title;del.disabled=busy;del.onclick=()=>{if(!confirm('Delete this conversation?'))return;chats=chats.filter(x=>x.id!==c.id);if(active===c.id)active=null;save();render();};row.append(open,del);box.append(row);}}
function format(el,text){el.replaceChildren();const pieces=text.split(/```[^\n]*\n([\s\S]*?)```/g);pieces.forEach((part,i)=>{if(i%2){const pre=document.createElement('pre'),code=document.createElement('code');code.textContent=part;pre.append(code);el.append(pre);}else{const parts=part.split(/\*\*([^*]+)\*\*/g);parts.forEach((p,j)=>{const node=j%2?document.createElement('strong'):document.createTextNode(p);if(j%2)node.textContent=p;el.append(node);});}});}
function render(){history();const msgs=current()?.messages||[];$('#welcome').hidden=!!msgs.length;$('#messages').hidden=!msgs.length;$('#messages').replaceChildren();for(const m of msgs){const article=document.createElement('article');article.className='message '+m.role;if(m.role==='assistant'){const author=document.createElement('div');author.className='author';author.textContent='✳  Kotha';article.append(author);}const content=document.createElement('div');content.className='content';format(content,m.content||'Thinking…');article.append(content);if(m.role==='assistant'&&m.content){const copy=document.createElement('button');copy.className='copy';copy.textContent='Copy answer';copy.onclick=async()=>{try{await navigator.clipboard.writeText(m.content);copy.textContent='Copied';setTimeout(()=>copy.textContent='Copy answer',1500);}catch{note('Copy unavailable. Select the answer text to copy it.');}};article.append(copy);}$('#messages').append(article);}}
function scroll(){const s=$('#scroll');s.scrollTop=s.scrollHeight;}
function busyState(value){busy=value;$('#send').hidden=value;$('#stop').hidden=!value;$('#newChat').disabled=value;$('#prompt').disabled=value;$('#clear').disabled=value;history();}
function newChat(){if(busy)return;active=null;note('');render();$('#prompt').focus();document.body.classList.remove('sidebar-open');}
$('#newChat').onclick=newChat;$('#search').oninput=history;$('#menu').onclick=()=>document.body.classList.toggle('sidebar-open');
$('#theme').onclick=()=>{document.body.classList.toggle('light');try{localStorage.setItem('kotha.wordpress.theme',document.body.classList.contains('light')?'light':'dark');}catch{}};
$('#settings').onclick=()=>$('#settingsDialog').showModal();
$('#clear').onclick=()=>{if(busy||!confirm('Permanently clear all conversations stored in this browser?'))return;chats=[];active=null;save();render();$('#settingsNote').textContent='All saved chats cleared.';};
$('#export').onclick=()=>{const c=current();if(!c){$('#settingsNote').textContent='Start or open a conversation first.';return;}const blob=new Blob(['# '+c.title+'\n\n'+c.messages.map(m=>'## '+(m.role==='user'?'You':'Kotha')+'\n\n'+m.content).join('\n\n')],{type:'text/markdown;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='kotha-conversation.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
$('#prompt').oninput=()=>{$('#prompt').style.height='auto';$('#prompt').style.height=Math.min($('#prompt').scrollHeight,170)+'px';};
$('#prompt').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#composer').requestSubmit();}};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();newChat();}});
document.querySelectorAll('[data-prompt]').forEach(b=>b.onclick=()=>{if(busy)return;$('#prompt').value=b.dataset.prompt;$('#prompt').focus();$('#prompt').dispatchEvent(new Event('input'));});
$('#stop').onclick=()=>controller?.abort();
$('#composer').onsubmit=async e=>{e.preventDefault();const text=$('#prompt').value.trim();if(!text||busy)return;note('');if(!current()){active=crypto.randomUUID();chats.unshift({id:active,title:text.slice(0,52),messages:[]});}const c=current();c.messages.push({role:'user',content:text});const input=c.messages.filter(m=>m.content);const answer={role:'assistant',content:''};c.messages.push(answer);$('#prompt').value='';$('#prompt').style.height='auto';busyState(true);render();scroll();controller=new AbortController();let completed=false;
 try{if(localMode){
  const reply=localReply(text);
  for(const chunk of reply.match(/.{1,16}/gs)||[]){
   controller.signal.throwIfAborted();answer.content+=chunk;
   format($('#messages').lastElementChild.querySelector('.content'),answer.content);scroll();
   await new Promise(resolve=>setTimeout(resolve,20));
  }
  return;
 }
 const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:input}),signal:controller.signal});if(!response.ok){const err=await response.json();throw Error(err.error||'Unable to send your message.');}const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='';
 const consume=packet=>{for(const line of packet.split('\n')){if(!line.startsWith('data:'))continue;const raw=line.slice(5).trim();if(raw==='[DONE]')continue;const event=JSON.parse(raw);if(event.type==='response.output_text.delta'||event.type==='response.refusal.delta'){answer.content+=event.delta;const last=$('#messages').lastElementChild?.querySelector('.content');if(last)format(last,answer.content);scroll();}if(event.type==='response.completed')completed=true;if(event.type==='response.failed'||event.type==='error')throw Error('The AI service could not finish this answer. Please try again.');if(event.type==='response.incomplete')throw Error('The answer reached its limit. Ask a follow-up to continue.');}};
 while(true){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true}).replace(/\r\n/g,'\n');let index;while((index=buffer.indexOf('\n\n'))>=0){consume(buffer.slice(0,index));buffer=buffer.slice(index+2);}}
 if(buffer.trim())consume(buffer);if(!completed)throw Error('Connection ended before the answer was complete. Please try again.');
 }catch(err){note(err.name==='AbortError'?'Response stopped.':err.message);if(!answer.content){c.messages=c.messages.filter(m=>m!==answer);c.messages.pop();$('#prompt').value=text;}}
 finally{busyState(false);save();render();scroll();$('#prompt').focus();controller=null;}
};
if(localMode){
 $('#mode').textContent='Local bot';
 $('#disclaimer').textContent='Rule-based replies · No AI model or API';
 $('#connectionInfo').textContent='Runs in your browser. Limited, rule-based answers; no external API or AI model.';
}else fetch('/api/status').then(r=>r.json()).then(s=>{$('#mode').textContent=s.mode==='demo'?'Demo mode':'AI connected';$('#disclaimer').textContent=s.mode==='demo'?'Demo mode uses prepared examples.':'AI can make mistakes.';$('#connectionInfo').textContent=s.mode==='demo'?'Demo mode is active. Replies are prepared examples until an AI key is configured.':'Connected to OpenAI · '+s.model;}).catch(()=>{$('#mode').textContent='Offline';note('Cannot reach the server. Please refresh.');});render();
