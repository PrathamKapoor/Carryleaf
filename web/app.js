const $=s=>document.querySelector(s), el=(t,txt,cls)=>{let n=document.createElement(t);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
let token=location.hash.slice(1)||sessionStorage.getItem('carryleaf-token');if(location.hash){sessionStorage.setItem('carryleaf-token',token);history.replaceState(null,'',location.pathname)}
let state, transient='', proposals=[], activeGrant=null;
async function api(path,data={}){let r=await fetch('/api/'+path,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(data)});let j=await r.json();if(!r.ok)throw Error(j.error||'Request failed');return j}
function report(msg){$('#message').textContent=msg}
function button(label,fn,cls='secondary'){let b=el('button',label,cls);b.onclick=async()=>{try{await fn()}catch(e){report(e.message);if(state)await reload().catch(()=>{})}};return b}
async function reload(){state=await api('state');render()}
async function change(op,field,value,role,rev=state.versions[field]||0){state=await api('change',{op,field,value,role,rev});render();report(op==='forget'?'Forgotten. Previous external copies may still exist.':'Saved. Future requests use the new state.')}
function render(){
 const root=$('#facts');root.replaceChildren();let fs=Object.values(state.facts);
 if(!fs.length)root.append(el('div','No saved facts yet. Review a note to get started.','empty'));
 fs.forEach(f=>{const row=el('div',undefined,'fact'),name=el('div');name.append(el('strong',f.field),el('div',f.shared.length?'Shared with '+f.shared.join(', '):'Private','sub'));let v=el('div',f.value,'value');v.append(el('small',' · '),button('Edit',()=>edit(f.field),'delete'));const perms=el('div',undefined,'permissions');
 for(let role of ['tutor','planner'])if(state.roles[role].includes(f.field)){let b=button(role,()=>change(f.shared.includes(role)?'revoke':'share',f.field,null,role,f.rev),'permission');b.setAttribute('aria-pressed',String(f.shared.includes(role)));b.setAttribute('aria-label',(f.shared.includes(role)?'Revoke ':'Share ')+f.field+' '+role);perms.append(b)}
 perms.append(button('Forget',()=>{if(confirm('Forget '+f.field+' and remove its grants?'))return change('forget',f.field,null,null,f.rev)},'delete'));row.append(name,v,perms);root.append(row)});
 const chosen=$('#practice-topic').value;$('#practice-topic').replaceChildren(...state.topics.map(t=>el('option',t)));if(state.topics.includes(chosen))$('#practice-topic').value=chosen;
 const held=$('#withhold').value;$('#withhold').replaceChildren(new Option('Show actual grants',''),...Object.keys(state.facts).map(f=>new Option(f,f)));if(Object.keys(state.facts).includes(held))$('#withhold').value=held;
 $('#events').replaceChildren(...state.events.map(x=>{let r=el('div',undefined,'event');r.append(el('strong',x.action+' · '+x.role),el('small',new Date(x.stamp*1000).toLocaleString()));return r}));
}
function edit(field){let cur=$('#field');cur.replaceChildren(...Object.keys(state.options).map(f=>el('option',f)));cur.value=field||'Language';cur.disabled=!!field;fillValues();$('#edit').showModal()}
function fillValues(){let f=$('#field').value;$('#val').replaceChildren(...state.options[f].map(v=>el('option',v)));if(state.facts[f])$('#val').value=state.facts[f].value}
$('#field').onchange=fillValues;$('#add').onclick=()=>edit();
$('#save').onclick=async()=>{try{await change('save',$('#field').value,$('#val').value);$('#edit').close()}catch(e){report(e.message);$('#edit').close();await reload()}};
$('#sample').onclick=()=>{$('#statement').value='I struggle with AVL rotations. I prefer Hindi explanations. I am preparing for GATE CS.'};
function showProposals(){let root=$('#proposals');root.replaceChildren();if(!proposals.length)return;for(let p of proposals){let row=el('div',undefined,'proposal'),label=el('div');label.append(el('strong',p.field+' · '+p.value),el('small',p.once?'One request only':state.facts[p.field]?'Current: '+state.facts[p.field].value+(state.facts[p.field].shared.length?' · existing grants remain: '+state.facts[p.field].shared.join(', '):' · private'):'New private fact'));row.append(label,button(p.once?'Use once':'Approve',async()=>{if(p.once){transient=p.value;$('#once').value=transient;report('One-use preference queued');}else await change('save',p.field,p.value,null,p.rev);proposals=proposals.filter(x=>x!==p);showProposals()}),button('Dismiss',()=>{proposals=proposals.filter(x=>x!==p);showProposals()}));root.append(row)}}
$('#review').onclick=async()=>{try{const result=await api('extract',{text:$('#statement').value});proposals=result.map(p=>({...p,rev:state.versions[p.field]||0}));showProposals();report(proposals.length?proposals.length+' candidates to review':'No supported facts found. Add a fact manually.')}catch(e){report(e.message)}};
async function compare(){let args={task:$('#task').value,budget:Number($('#budget').value)},root=$('#apps');root.replaceChildren();for(let role of ['tutor','planner']){let params={...args,role,once:role==='tutor'?($('#once').value||null):null,grant:activeGrant?.role===role?activeGrant.grant:null};const withheld=$('#withhold').value||null;let p=await api('preview',{...params,withheld}),article=el('article',undefined,'app');article.append(el('h2',role==='tutor'?'Tutor':'Revision planner'),el('small',p.size+' bytes · exact recipient packet'),el('pre',JSON.stringify(p.packet,null,2)));let dl=el('dl');for(let [k,v] of Object.entries(p.reasons))dl.append(el('dt',k),el('dd',v));article.append(el('small','Preview decisions (before the next request)'),dl);let outcome=el('div','Ready to run','action');article.append(button('Run fresh request',async()=>{let run=await api('agent-run',params), current=run.packet;article.querySelector('pre').textContent=JSON.stringify(current,null,2);article.querySelector('small').textContent=new TextEncoder().encode(JSON.stringify(current)).length+' bytes · fresh recipient packet';dl.hidden=true;dl.previousElementSibling.textContent='Refresh comparison to see current decisions.';outcome.textContent=current.activity?'Next activity: '+current.activity:'No topic action available. Ask for more context.';let old=article.querySelector('.agent-output');if(old)old.remove();const output=el('div',undefined,'agent-output'), result=run.output;
output.append(el('h3',result.title),el('small',result.personalized?'Personalized action':'General action · no topic memory used'));
if(result.prompt){output.append(el('p',result.prompt));const list=el('ol');result.options.forEach(x=>list.append(el('li',x)));output.append(list);if(result.hint)output.append(el('p','Hint: '+result.hint,'notice'));output.append(el('small',result.language_note));}
else if(result.steps){const list=el('ol');result.steps.forEach(x=>list.append(el('li',x)));output.append(list,el('small','Next review in '+result.review_in_days+' day(s) · suggested interval'));if(result.goal)output.append(el('p','Goal: '+result.goal,'notice'))}
else if(result.text)output.append(el('p',result.text));article.append(output);
if(role==='tutor'){transient='';$('#once').value='';params.once=null}await reload()},'primary'),outcome);root.append(article)}}
$('#compare').onclick=()=>compare().catch(e=>report(e.message));document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-current',x===b?'page':'false'));document.querySelectorAll('.screen').forEach(x=>x.hidden=x.id!==b.dataset.tab);if(b.dataset.tab==='handoff')compare().catch(e=>report(e.message));if(b.dataset.tab==='log')reload().catch(e=>report(e.message));if(b.dataset.tab==='practice')refreshEvidence().catch(e=>report(e.message))});
reload().catch(e=>report(e.message+' — open the owner URL printed by server.py.'));

let activeQuestion=null, selection=null, assisted=false, currentReceipt=null, privateMode=false;
async function openQuestion(index=0){
  const topic=$('#practice-topic').value;privateMode=$('#private-practice').checked;
  activeQuestion=await api('practice/question',{topic,index});selection=null;assisted=false;currentReceipt=null;
  $('#question-card').hidden=false;$('#question-meta').textContent='Question '+(index+1)+' of '+activeQuestion.count+(privateMode?' · Private':'');
  $('#question-prompt').textContent=activeQuestion.prompt;$('#hint-text').hidden=true;$('#feedback').hidden=true;$('#save-evidence').hidden=true;
  $('#check-answer').disabled=true;$('#show-hint').disabled=false;
  $('#answer-options').replaceChildren(...activeQuestion.options.map((answer,i)=>{
    const b=button(String.fromCharCode(65+i)+'. '+answer,()=>{selection=i;$('#check-answer').disabled=false;$('#answer-options').querySelectorAll('button').forEach((other,j)=>other.setAttribute('aria-pressed',String(i===j)))},'answer-option');b.setAttribute('aria-pressed','false');return b;
  }));
}
$('#start-practice').onclick=()=>openQuestion().catch(e=>report(e.message));
$('#practice-topic').onchange=()=>{$('#question-card').hidden=true;activeQuestion=null;currentReceipt=null};
$('#private-practice').onchange=()=>{$('#question-card').hidden=true;activeQuestion=null;currentReceipt=null};
$('#show-hint').onclick=()=>{if(activeQuestion){assisted=true;$('#hint-text').textContent=activeQuestion.hint;$('#hint-text').hidden=false}};
$('#check-answer').onclick=async()=>{try{
  if(!activeQuestion||selection===null)return;const item=activeQuestion;$('#check-answer').disabled=true;$('#show-hint').disabled=true;
  $('#answer-options').querySelectorAll('button').forEach(b=>b.disabled=true);
  const r=await api('practice/grade',{id:item.id,selection,assisted,private:privateMode});
  if(activeQuestion!==item)return;
  currentReceipt=r.receipt;$('#feedback').hidden=false;$('#feedback-title').textContent=r.correct?'Correct.':'Not quite.';
  $('#feedback-explanation').textContent=r.explanation+(privateMode?' Nothing has been recorded.':r.receipt?' Save this result only if you want it included in your evidence.':' Save a topic memory first if you want to record results.');
  $('#save-evidence').hidden=!r.receipt;$('#save-evidence').disabled=false;
  $('#answer-options').children[r.answer].classList.add('correct-answer');
}catch(e){report(e.message)}};
$('#save-evidence').onclick=async()=>{try{
  if(!currentReceipt)return;$('#save-evidence').disabled=true;await api('practice/save',{receipt:currentReceipt});currentReceipt=null;$('#save-evidence').hidden=true;report('Result saved privately. Review the proposed status before sharing.');await refreshEvidence();
}catch(e){report(e.message);$('#save-evidence').disabled=false}};
$('#next-question').onclick=()=>{if(activeQuestion)openQuestion((activeQuestion.index+1)%activeQuestion.count).catch(e=>report(e.message))};
async function refreshEvidence(){
 const data=await api('practice/evidence'), root=$('#evidence-list');root.replaceChildren();
 for(const [topic,e] of Object.entries(data)){const item=el('article',undefined,'review-item'), heading=el('div',undefined,'line');
  heading.append(el('strong',topic),el('span',e.review_due?'Review due':e.attempts?'Review scheduled':'No evidence','tag'));item.append(heading);
  if(e.attempts){item.append(el('p',e.correct+' / '+e.independent+' distinct unaided questions correct · '+e.attempts+' saved attempts','notice'));
   const progress=el('progress');progress.max=4;progress.value=e.correct;progress.setAttribute('aria-label','Distinct correct questions out of four');item.append(progress);
   if(e.due)item.append(el('small','Next review: '+new Date(e.due*1000).toLocaleDateString()));
   if(e.recommendation){item.append(el('p','Suggested memory: '+e.recommendation,'suggestion'));
    const f=state.facts[topic];if(f){item.append(button('Approve recommendation',async()=>{state=await api('practice/approve',{field:topic,rev:f.rev,expected:e.recommendation});render();report('Approved. Future authorized handoffs reflect this progress.');await refreshEvidence()},'secondary'))}
   }
  }else{item.append(el('p','Try a practice question to collect evidence.','notice'))}
  root.append(item);
 }
}
$('#refresh-evidence').onclick=()=>refreshEvidence().catch(e=>report(e.message));

function fillGrant(){
 const field=$('#grant-field').value, fact=state.facts[field];
 $('#grant-role').replaceChildren(...Object.keys(state.roles).filter(r=>state.roles[r].includes(field)&&!fact.shared.includes(r)).map(r=>el('option',r)));
 $('#grant-topic').replaceChildren(...state.topics.filter(t=>!state.topics.includes(field)||t===field).map(t=>el('option',t)));
 $('#create-grant').disabled=!$('#grant-role').options.length;
}
$('#open-grant').onclick=()=>{const fields=Object.keys(state.facts).filter(f=>Object.keys(state.roles).some(r=>state.roles[r].includes(f)&&!state.facts[f].shared.includes(r)));
 if(!fields.length){report('No private fields available for one-use sharing.');return}
 $('#grant-field').replaceChildren(...fields.map(f=>el('option',f)));fillGrant();$('#grant-result').hidden=!activeGrant;if(activeGrant)$('#grant-token').textContent=activeGrant.grant;$('#grant-dialog').showModal();
};
$('#grant-field').onchange=fillGrant;
$('#create-grant').onclick=async()=>{try{
 const field=$('#grant-field').value;
 activeGrant=await api('grant-once',{field,role:$('#grant-role').value,topic:$('#grant-topic').value,rev:state.facts[field].rev});
 $('#grant-token').textContent=activeGrant.grant;$('#grant-result').hidden=false;$('#grant-active').hidden=false;
 $('#grant-active').textContent='One-use authorization (may have expired, been cancelled or spent): '+activeGrant.field+' → '+activeGrant.role+' for '+activeGrant.topic+'. A repeat request cannot spend it again.';
}catch(e){report(e.message)}};
$('#try-grant').onclick=()=>{if(!activeGrant)return;$('#task').value='Practice '+activeGrant.topic;$('#grant-dialog').close();document.querySelector('[data-tab="handoff"]').click()};
$('#cancel-grant').onclick=async()=>{try{
 if(!activeGrant)return;await api('cancel-once',{grant:activeGrant.grant});activeGrant=null;$('#grant-active').hidden=true;$('#grant-result').hidden=true;$('#grant-dialog').close();
}catch(e){report(e.message)}};

$('#export-memory').onclick=async()=>{try{
 const data=await api('export'),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 const a=el('a');a.href=url;a.download='carryleaf-memory.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);report('Exported current facts. Keep the file private; previously exported copies cannot be recalled.');
}catch(e){report(e.message)}};
$('#import-memory').onclick=()=>$('#import-file').click();
$('#import-file').onchange=async()=>{try{
 const f=$('#import-file').files[0];if(!f)return;if(f.size>6000)throw Error('Choose a Carryleaf JSON export under 6 KB.');
 await reload();proposals=await api('import',{data:JSON.parse(await f.text())});showProposals();report(proposals.length?proposals.length+' imported facts to review; nothing has been saved.':'No differing facts to review.');$('#proposals').scrollIntoView({block:'nearest'});
}catch(e){report(e.message)}finally{$('#import-file').value=''}};
