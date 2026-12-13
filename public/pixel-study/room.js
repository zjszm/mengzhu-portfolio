const room=document.querySelector('.room'), dialog=document.querySelector('dialog'), body=document.querySelector('#content'), heading=document.querySelector('#heading');
const stack=[],lines=['嗨！我是朱萌，你也可以叫我 Judy，很高兴认识你！','房间里有不少关于我的内容，想了解我的话，就四处看看吧！'];
let source,line=0;
function positionItem(){
 if(!dialog.open||dialog.dataset.kind!=='item')return;
 const r=source.getBoundingClientRect(),w=dialog.offsetWidth,h=dialog.offsetHeight;
 dialog.style.left=Math.max(12,Math.min(innerWidth-w-12,r.right+10))+'px';
 dialog.style.top=Math.max(12,Math.min(innerHeight-h-12,r.top))+'px';
}
function show(id,push=true){
 const tpl=document.getElementById(id);if(!tpl)return;
 if(push)stack.push(id);
 dialog.style.left=dialog.style.top='';heading.textContent=tpl.dataset.title;
 body.replaceChildren(tpl.content.cloneNode(true));
 const kind=['coffee','book','city'].includes(id)?'item':id==='girl'||tpl.dataset.talk?'talk':body.querySelector('[data-go]')?'choice':'letter';
 dialog.dataset.kind=kind;
 if(stack.length>1||kind==='choice'){const b=document.createElement('button');b.className='back';b.textContent=stack.length>1?'‹ 返回':id==='sofa'?'（起身）':'（离开）';b.onclick=back;body.append(b)}
 if(id==='girl'){line=0;body.querySelector('.speech').textContent=lines[0]}
 if(!dialog.open)dialog.showModal();
 positionItem();dialog.querySelector('.panel').scrollTop=0;
 (body.querySelector('button,a')||dialog.querySelector('.exit')).focus({preventScroll:true});
}
function back(){if(stack.length<2){dialog.close();return}stack.pop();show(stack.at(-1),false)}
room.addEventListener('click',e=>{const hit=e.target.closest('.hit');if(!hit)return;
 if(hit.dataset.id==='lamp'){hit.setAttribute('aria-pressed',String(room.classList.toggle('night')));return}
 source=hit;stack.length=0;show(hit.dataset.id)});
room.querySelector('[data-id=lamp]').setAttribute('aria-pressed','false');
dialog.addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(go)show(go.dataset.go);
 else if(e.target.matches('.exit')||e.target===dialog)dialog.close();
 else if(e.target.matches('.next')){if(++line===lines.length)dialog.close();else body.querySelector('.speech').textContent=lines[line]}});
dialog.addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown'].includes(e.key)||dialog.dataset.kind!=='choice')return;e.preventDefault();const items=[...body.querySelectorAll('button,a')];items[(items.indexOf(document.activeElement)+(e.key==='ArrowUp'?-1:1)+items.length)%items.length]?.focus()});
dialog.addEventListener('close',()=>source?.focus({preventScroll:true}));window.addEventListener('resize',positionItem);
