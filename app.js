'use strict';
const labels = {
 title:'销售工作台|Sales overview|Ringkasan jualan',
 add:'＋ 添加线索|＋ Add lead|＋ Tambah prospek',
 privacy:'仅供试用，请使用虚构数据。线索保存在当前浏览器，清除网站数据会丢失记录。|Demo only. Use fictional data. Clearing browser storage deletes your leads.|Demo sahaja. Gunakan data rekaan. Rekod akan hilang jika storan pelayar dikosongkan.',
 dist:'销售阶段分布|Leads by stage|Prospek mengikut peringkat',
 list:'客户线索|Leads|Prospek',
 rule:'优先分 = 待跟进 50 分或已联系 25 分，加上每满 RM 100 得 1 分（最多加 50 分）。成交或关闭后归零。|Priority = 50 for new or 25 for contacted, plus 1 per full RM 100 (up to 50 extra). Won and closed score zero.|Skor = 50 untuk baharu atau 25 untuk dihubungi, tambah 1 bagi setiap RM 100 penuh (maksimum 50 lagi). Jualan berjaya dan ditutup mendapat sifar.',
 download:'导出 CSV|Export CSV|Eksport CSV',upload:'导入 CSV|Import CSV|Import CSV',
 reset:'恢复示例|Restore samples|Pulihkan contoh',confirm:'将替换当前所有线索，继续吗？|Replace all current leads?|Gantikan semua prospek semasa?',
 roi:'月度 ROI 试算|Monthly ROI estimate|Anggaran ROI bulanan',
 deals:'新增成交数|Extra sales|Jualan tambahan',profit:'每单毛利 (RM)|Gross profit per sale (RM)|Untung kasar setiap jualan (RM)',
 cost:'月投入 (RM)|Monthly cost (RM)|Kos bulanan (RM)',net:'净收益|Net gain|Untung bersih',
 formula:'独立试算 · ROI =（新增成交数 × 每单毛利 − 月投入）÷ 月投入。零投入时 ROI 无定义。|Independent estimate · ROI = (extra sales × gross profit per sale − cost) ÷ cost. Undefined at zero cost.|Anggaran berasingan · ROI = (jualan tambahan × untung kasar seunit − kos) ÷ kos. Tidak ditakrif jika kos sifar.',
 name:'线索名称|Lead name|Nama prospek',amount:'商机金额 (RM)|Deal value (RM)|Nilai jualan (RM)',
 phone:'WhatsApp 国际号码（选填，含国家码）|WhatsApp with country code (optional)|WhatsApp dengan kod negara (pilihan)',
 save:'保存|Save|Simpan',cancel:'关闭|Close|Tutup',remove:'删除|Delete|Padam',edit:'编辑|Edit|Sunting',
 notice:'初始草稿来自模板，可编辑。点击 WhatsApp 会把号码和草稿传给 WhatsApp，需自行确认发送。|Editable template. Opening WhatsApp shares the number and draft with WhatsApp. Send manually.|Templat boleh disunting. Membuka WhatsApp berkongsi nombor dan draf dengan WhatsApp. Hantar secara manual.',
 missing:'先在编辑中填写国际号码。|Edit the lead to add an international number.|Sunting prospek untuk menambah nombor antarabangsa.',
 search:'搜索名称或号码|Search name or number|Cari nama atau nombor',all:'全部阶段|All stages|Semua peringkat',
 pending:'待跟进|New|Baharu',contact:'已联系|Contacted|Dihubungi',won:'已成交|Won|Berjaya',closed:'已关闭|Closed|Ditutup',
 open:'未成交商机金额（不含已关闭）|Open pipeline|Nilai prospek aktif',sales:'已成交金额|Won revenue|Nilai jualan berjaya',
 score:'优先分|Priority|Skor',draft:'跟进话术|Draft|Draf',none:'没有符合条件的线索|No matching leads|Tiada prospek sepadan',
 first:'您好！请问您目前最希望解决什么问题？方便聊几分钟吗？|Hello! What would you most like help with? Do you have a few minutes to chat?|Hai! Apakah perkara utama yang anda perlukan bantuan? Boleh kita berbual sebentar?',
 again:'您好，上次聊到的方案还有哪些细节需要补充？|Hi! Is there anything I can clarify about our proposal?|Hai! Ada apa-apa yang boleh saya jelaskan mengenai cadangan kita?',
 thanks:'感谢您的信任！使用体验如何？|Thanks for choosing us! How has your experience been?|Terima kasih kerana memilih kami! Bagaimana pengalaman anda?',
 memory:'无法保存，请导出 CSV 备份。|Storage unavailable. Export CSV to back up.|Storan gagal. Eksport CSV untuk sandaran.',
 invalid:'请检查名称、金额和国际号码（8–15 位数字）。|Check name, amount and international number (8–15 digits).|Semak nama, jumlah dan nombor antarabangsa (8–15 digit).',
 bad:'导入失败。请使用导出格式，最多 1000 行、1 MB。|Import failed. Use the exported format, max 1000 rows and 1 MB.|Import gagal. Ikut format eksport, maksimum 1000 baris dan 1 MB.',
 limit:'最多 1000 条线索|Maximum 1000 leads|Maksimum 1000 prospek'
};
const $ = id=>document.getElementById(id);
const stages=['pending','contact','won','closed'];
const key='leadrescue.v2';
let lang=0, data=leads.map(x=>({...x,phone:''})), editing, failed=false;
const t=k=>labels[k].split('|')[lang];
const money=v=>'RM '+v.toLocaleString('en-US',{maximumFractionDigits:2});
const score=x=>x.status>=2?0:(x.status?25:50)+Math.min(50,Math.floor(x.value/100));
function valid(x){
 return typeof x.name==='string' && x.name.trim() && x.name.length<=70 && !/[\r\n\0]/.test(x.name)
 && Number.isFinite(x.value) && x.value>=0 && x.value<=99999999 && Math.abs(x.value*100-Math.round(x.value*100))<0.00001
 && Number.isInteger(x.status) && x.status>=0 && x.status<=3 && typeof x.phone==='string' && /^(?:[1-9]\d{7,14})?$/.test(x.phone);
}
try{
 const raw=localStorage.getItem(key);
 if(raw!==null){
  const s=JSON.parse(raw);
  if(!Array.isArray(s.data)||!s.data.every(valid)||![0,1,2].includes(s.lang))throw Error();
  data=s.data;lang=s.lang;
 }
}catch{failed=true}
function save(){
 try{if(!failed)localStorage.setItem(key,JSON.stringify({lang,data}))}catch{failed=true}
 render();
}
function node(tag,text='',cls=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;
}
function button(key,fn){
 const n=node('button',t(key));n.onclick=fn;return n;
}
function choices(select,keys,index){
 select.replaceChildren(...keys.map(k=>new Option(t(k))));
 select.selectedIndex=index;
}
function render(){
 $('alert').textContent=failed?t('memory'):'';
 const count=stages.map((_,i)=>data.filter(x=>x.status===i).length);
 const sum=fn=>money(data.filter(fn).reduce((a,x)=>a+Math.round(x.value*100),0)/100);
 $('metrics').replaceChildren();
 [count[0],sum(x=>x.status<2),sum(x=>x.status===2)].forEach((v,i)=>{
  const card=node('article');card.append(node('small',t(['pending','open','sales'][i])),node('b',v));$('metrics').append(card);
 });
 $('total').textContent=t('list')+' · '+data.length;
 $('chart').replaceChildren();
 stages.forEach((k,i)=>{
  const block=node('div',t(k)+' · '+count[i]),track=node('i'),bar=node('em');
  bar.style.width=100*count[i]/(data.length||1)+'%';
  bar.style.background=['#4472d7','#e79e30','#078077','#8291a7'][i];
  track.append(bar);block.append(track);$('chart').append(block);
 });
 rows();
}
function rows(){
 const query=$('search').value.trim().toLowerCase(),filter=$('filter').selectedIndex;
 const visible=data.filter(x=>(!filter||x.status===filter-1)&&(x.name+' '+x.phone).toLowerCase().includes(query))
 .sort((a,b)=>score(b)-score(a)||b.value-a.value);
 $('rows').replaceChildren();
 if(!visible.length)$('rows').append(node('p',t('none')));
 for(const x of visible){
  const row=node('div','','item'),name=node('div',x.name,'grow'),stage=node('select');
  if(x.phone)name.append(node('small','+'+x.phone));
  choices(stage,stages,x.status);stage.setAttribute('aria-label',x.name+' · '+t('dist'));
  stage.onchange=()=>{x.status=stage.selectedIndex;save()};
  row.append(name,node('span',t('score')+' '+score(x),score(x)>=70?'badge hot':'badge'),node('strong',money(x.value)),stage,button('edit',()=>edit(x)));
  if(x.status!==3)row.append(button('draft',()=>draft(x)));
  $('rows').append(row);
 }
}
function edit(x){
 if(!x&&data.length>=1000)return alert(t('limit'));
 editing=x;
 $('heading').textContent=t(x?'edit':'add');
 $('client').value=x?x.name:'';
 $('value').value=x?x.value:'';
 $('phone').value=x&&x.phone?'+'+x.phone:'';
 $('remove').hidden=!x;
 $('editor').showModal();
}
function clearSearch(){$('filter').selectedIndex=0;$('search').value=''}
$('record').onsubmit=e=>{
 e.preventDefault();
 const x={name:$('client').value.trim(),value:$('value').valueAsNumber,phone:$('phone').value.replace(/[ ()-]/g,'').replace(/^\+/,''),status:editing?editing.status:0};
 if(!valid(x))return alert(t('invalid'));
 if(editing)Object.assign(editing,x);else data.push(x);
 $('editor').close();clearSearch();save();
};
$('remove').onclick=()=>{
 if(editing&&confirm(t('remove')+' '+editing.name+'?')){
  data=data.filter(x=>x!==editing);$('editor').close();save();
 }
};
function draft(x){
 $('recipient').textContent=x.name;
 $('message').value=t(['first','again','thanks'][x.status]);
 $('missing').textContent=x.phone?'':t('missing');
 $('send').hidden=!x.phone;
 $('message').oninput=()=>$('send').href=x.phone?'https://wa.me/'+x.phone+'?text='+encodeURIComponent($('message').value):'';
 $('message').oninput();$('draft').showModal();
 prepareAI(x.status);
}
$('add').onclick=()=>edit(null);
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('reset').onclick=()=>{if(confirm(t('confirm'))){data=leads.map(x=>({...x,phone:''}));clearSearch();save()}};
$('search').oninput=rows;$('filter').onchange=rows;
function calculate(){
 const [n,g,c]=Array.from($('calc').elements,f=>f.valueAsNumber);
 const net=(n*Math.round(g*100)-Math.round(c*100))/100;
 $('result').textContent=$('calc').checkValidity()?t('net')+' '+money(net)+' · ROI '+(c?(net/c*100).toFixed(1)+'%':'—'):'—';
}
$('calc').oninput=calculate;$('calc').onsubmit=e=>e.preventDefault();
function translate(){
 document.documentElement.lang=['zh-CN','en','ms'][lang];
 $('lang').selectedIndex=lang;
 document.querySelectorAll('[data-t]').forEach(n=>n.textContent=t(n.dataset.t));
 $('search').placeholder=t('search');$('search').setAttribute('aria-label',t('search'));
 $('filter').setAttribute('aria-label',t('dist'));
 choices($('filter'),['all',...stages],Math.max(0,$('filter').selectedIndex));
 calculate();render();
}
$('lang').onchange=()=>{lang=$('lang').selectedIndex;translate();save()};
const header='name,value,status,phone';
function csv(list){
 return [header,...list.map(x=>{
  const name=x.name.replace(/^([=+@'\-])/,"'$1").replace(/"/g,'""');
  return ['"'+name+'"',x.value,stages[x.status],x.phone].join(',');
 })].join('\r\n');
}
function parseCSV(text){
 const lines=text.trim().split(/\r?\n/);
 if(lines.shift()!==header||!lines.length||lines.length>1000)throw Error();
 return lines.map(line=>{
  const match=line.match(/^(?:"((?:[^"]|"")*)"|([^",]*)),(\d+(?:\.\d{1,2})?),(pending|contact|won|closed),([0-9]*)$/);
  if(!match)throw Error();
  const name=(match[1]??match[2]).replace(/""/g,'"').trim().replace(/^'(?=[=+@'\-])/,'');
  const x={name,value:Number(match[3]),status:stages.indexOf(match[4]),phone:match[5]};
  if(!valid(x))throw Error();
  return x;
 });
}
$('export').onclick=()=>{
 const a=node('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',csv(data)],{type:'text/csv;charset=utf-8'}));
 a.download='LeadRescue.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 e.target.value='';
 try{
  if(file.size>1000000)throw Error();
  const incoming=parseCSV(await file.text());
  if(confirm(incoming.length+' · '+t('confirm'))){data=incoming;clearSearch();save()}
 }catch{alert(t('bad'))}
};
Object.assign(labels,{
 assistant:'本机 AI · 英文|On-device AI · English|AI tempatan · Inggeris',
 toneWarm:'亲切|Friendly|Mesra',toneFormal:'专业|Professional|Profesional',toneBrief:'简短|Brief|Ringkas',
 generate:'生成英文建议|Generate in English|Jana dalam bahasa Inggeris',
 promptCopy:'复制提示词|Copy prompt|Salin arahan',
 finalText:'待发送草稿|Outgoing draft|Draf akhir',
 use:'用建议替换草稿|Replace draft with suggestion|Ganti draf dengan cadangan',
 ready:'仅使用销售阶段和语气。可复制提示词到 ChatGPT 生成当前界面语言的文案。|Uses stage and tone only. Copy the prompt to ChatGPT for an alternative.|Hanya peringkat dan nada digunakan. Salin arahan ke ChatGPT untuk bahasa paparan.',
 check:'正在检查设备…|Checking device…|Menyemak peranti…',
 unavailable:'本机模型不可用。可复制提示词，粘贴到 ChatGPT，再把回复填入草稿。|Local model unavailable. Copy the prompt into ChatGPT and paste the reply below.|Model tidak tersedia. Salin arahan ke ChatGPT dan tampal jawapan di bawah.',
 downloadAI:'点击生成将下载或继续下载本机模型，建议使用 Wi-Fi。|Generate starts or resumes a model download. Use Wi-Fi.|Penjanaan memuat turun model. Gunakan Wi-Fi.',
 working:'正在生成英文草稿…|Generating an English draft…|Menjana draf bahasa Inggeris…',
 review:'AI 建议，请核对后再采用。|Review the AI suggestion before using it.|Semak cadangan AI dahulu.',
 retry:'生成失败，原草稿已保留。可重试或复制提示词。|Generation failed. Draft preserved. Retry or copy prompt.|Gagal menjana. Draf asal disimpan. Cuba lagi atau salin arahan.',
 copied:'已复制，粘贴到 ChatGPT 即可。|Copied. Paste into ChatGPT.|Disalin. Tampal ke ChatGPT.',
 manual:'请手动复制下方提示词。|Copy the prompt manually.|Salin arahan secara manual.'
});
const optionsAI={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
function instruction(stage,tone,language){
 const goal=['Ask a new prospect about their main need.','Check if a prospect has questions about a proposal.','Thank a customer and ask for feedback.'][stage];
 return 'Write one '+['friendly','professional','very brief'][tone]+' WhatsApp message in '+['Simplified Chinese','English','Bahasa Melayu'][language]+'. '+goal+' Use at most two short sentences with one question. No placeholders, invented details, promises, links or pressure. Return only the message.';
}
let currentAI;
function stopAI(){
 if(currentAI)currentAI.abort();
 currentAI=null;
}
$('draft').onclose=stopAI;
async function prepareAI(stage){
 stopAI();
 const controller=currentAI=new AbortController(),signal=controller.signal;
 const tone=$('tone'),go=$('generate'),use=$('use'),preview=$('suggestion'),state=$('state');
 choices(tone,['toneWarm','toneFormal','toneBrief'],0);
 go.disabled=true;tone.disabled=false;
 function clear(){
  use.hidden=true;preview.textContent='';$('manual').hidden=true;$('copied').textContent='';
 }
 clear();
 state.textContent=t('check');
 $('promptCopy').onclick=async()=>{
  const text=instruction(stage,tone.selectedIndex,lang);
  try{
   await navigator.clipboard.writeText(text);
   if(!signal.aborted)$('copied').textContent=t('copied');
  }catch{
   if(signal.aborted)return;
   $('manual').value=text;$('manual').hidden=false;$('manual').select();$('copied').textContent=t('manual');
  }
 };
 use.onclick=()=>{
  $('message').value=preview.textContent;$('message').oninput();$('message').focus();
 };
 let hint=t('unavailable');
 tone.onchange=()=>{clear();state.textContent=hint};
 go.onclick=async()=>{
  clear();go.disabled=tone.disabled=true;
  let session;
  try{
   state.textContent=hint;
   session=await LanguageModel.create({...optionsAI,signal,monitor(m){
    m.addEventListener('downloadprogress',e=>{
     if(!signal.aborted)state.textContent=t('downloadAI')+' '+Math.round(e.loaded*100)+'%';
    });
   }});
   if(signal.aborted)return;
   hint=t('ready');state.textContent=t('working');
   const result=(await session.prompt(instruction(stage,tone.selectedIndex,1),{signal})).trim();
   if(signal.aborted)return;
   if(!result)throw Error();
   preview.textContent=result;use.hidden=false;state.textContent=t('review');
  }catch{
   if(!signal.aborted)state.textContent=t('retry');
  }finally{
   if(!signal.aborted)go.disabled=tone.disabled=false;
   if(session&&!signal.aborted)session.destroy();
  }
 };
 try{
  const status=await LanguageModel.availability(optionsAI);
  if(signal.aborted)return;
  if(['available','downloadable','downloading'].includes(status)){
   hint=t(status==='available'?'ready':'downloadAI');go.disabled=false;
  }
 }catch{}
 if(!signal.aborted)state.textContent=hint;
}
translate();
