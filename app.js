const el = id => document.getElementById(id);
const money = n => 'RM ' + n.toLocaleString('en-US',{maximumFractionDigits:2});
const stages = ['待跟进','已联系','已成交','已关闭'];
const messages = ['您好，想了解一下您目前最希望解决的问题，方便聊几分钟吗？','您好，上次聊到的方案还有哪些细节需要补充？','感谢您的信任！请问交付后使用体验如何？'];
function render(){
  const pending = leads.filter(x=>x.status===0);
  const sum = list => money(list.reduce((a,x)=>a+x.value,0));
  el('count').textContent = pending.length;
  el('openSum').textContent = sum(pending);
  el('won').textContent = sum(leads.filter(x=>x.status===2));
  el('rows').replaceChildren();
  leads.sort((a,b)=>b.value-a.value).forEach(x=>{
    const row = document.createElement('div');
    row.className = 'row';
    const name = document.createElement('strong');
    name.textContent = x.name;
    const price = document.createElement('span');
    price.textContent = money(x.value);
    const stage = document.createElement('select');
    stage.setAttribute('aria-label',x.name+' 状态');
    stages.forEach(s=>stage.add(new Option(s)));
    stage.selectedIndex = x.status;
    stage.onchange = ()=>{
      x.status = stage.selectedIndex;
      el('tip').textContent = x.name+' · '+stages[x.status];
      render();
    };
    const btn = document.createElement('button');
    btn.textContent = x.status===3?'停止跟进':'生成话术';
    btn.disabled = x.status===3;
    btn.onclick = ()=>el('tip').textContent = x.name+' · '+messages[x.status];
    row.append(name,price,stage,btn);
    el('rows').append(row);
  });
}
el('add').onsubmit = e=>{
  e.preventDefault();
  const name = el('client').value.trim();
  if(!name) return el('client').focus();
  leads.push({name,value:Number(el('amount').value),status:0});
  e.target.reset();
  render();
};
function calculate(){
  const fields = [...el('calc').querySelectorAll('input')];
  if(fields.some(f=>!f.value||!f.validity.valid)) return el('result').textContent='请填写有效的非负数，成交数须为整数。';
  const [n,g,c] = fields.map(f=>Number(f.value));
  const net = n*g-c;
  el('result').textContent = '净收益 '+money(net)+' ｜ ROI '+(c?(100*net/c).toFixed(1)+'%':'未定义（月投入为零）');
}
el('calc').oninput = calculate;
render();
calculate();
