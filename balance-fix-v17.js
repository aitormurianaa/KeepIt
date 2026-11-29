(()=>{
  const STORAGE_KEYS=['keepit-v13-data','keepit-data','keepit-v9-data'];
  const money=n=>Number(n||0).toLocaleString('es-ES',{style:'currency',currency:'EUR'});
  let refreshing=false;
  function activeKey(){return STORAGE_KEYS.find(k=>localStorage.getItem(k))||STORAGE_KEYS[0]}
  function read(){try{return JSON.parse(localStorage.getItem(activeKey())||'{}')}catch{return {}}}
  function write(d){localStorage.setItem(activeKey(),JSON.stringify(d))}
  function txAmount(t){return Number(t?.amount)||0}
  function flow(d,id,start=0){let v=0;(d.tx||[]).slice(start).forEach(t=>{let n=txAmount(t);if(t.type==='income'&&t.account===id)v+=n;else if(t.type==='expense'&&t.account===id)v-=n;else if(t.type==='transfer'){if(t.account===id)v-=n;if(t.dest===id||t.toAccount===id)v+=n}});return v}
  function accountBalance(d,a){if(Number.isFinite(Number(a.verifiedBalance))){return Number(a.verifiedBalance)+flow(d,a.id,Math.max(0,Number(a.verifiedTxCount)||0))}return (Number(a.opening)||0)+flow(d,a.id,0)}
  function setText(el,text){if(el&&el.textContent!==text)el.textContent=text}
  function refresh(){if(refreshing)return;refreshing=true;try{let d=read();if(!Array.isArray(d.accounts))return;let vals=d.accounts.map(a=>({a,value:accountBalance(d,a)}));setText(document.querySelector('#grandTotal'),money(vals.reduce((s,x)=>s+x.value,0)));[...document.querySelectorAll('#homeAccounts .acct')].forEach((card,i)=>{if(!vals[i])return;setText(card.querySelector('b'),money(vals[i].value))});[...document.querySelectorAll('#accountList .card')].forEach((card,i)=>{if(!vals[i])return;setText(card.querySelector('b'),money(vals[i].value));if(vals[i].a.verifiedDate)setText(card.querySelector('small'),`Saldo verificado por extracto · ${new Date(vals[i].a.verifiedDate).toLocaleDateString('es-ES')}`)})}finally{refreshing=false}}
  function bankFrom(text){return /trade republic/i.test(text)?'trade':/revolut/i.test(text)?'revolut':null}
  function finalFrom(text){let m=String(text).match(/SALDO FINAL\s+([\d.]+,\d{2})\s*€/i);return m?Number(m[1].replace(/\./g,'').replace(',','.')):NaN}
  function verifyFromImport(){let state=document.querySelector('#pdfState'),btn=document.querySelector('#importPdf');if(!state||!btn||btn.dataset.balanceFix17)return;btn.dataset.balanceFix17='1';btn.addEventListener('click',()=>{let snapshot=state.textContent||'',bank=bankFrom(snapshot),final=finalFrom(snapshot);if(!bank||!Number.isFinite(final))return;setTimeout(()=>{let d=read(),a=(d.accounts||[]).find(x=>x.id===bank||String(x.name||'').toLowerCase().includes(bank==='trade'?'trade republic':'revolut'));if(!a)return;a.verifiedBalance=final;a.verifiedTxCount=(d.tx||[]).length;a.verifiedDate=new Date().toISOString();a.balanceSource='extract';write(d);refresh();let toast=document.querySelector('#toast');if(toast){setText(toast,`Saldo ${a.name} actualizado: ${money(final)}`);toast.classList.add('on');setTimeout(()=>toast.classList.remove('on'),2600)}},500)},true)}
  function init(){verifyFromImport();refresh();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){verifyFromImport();refresh()}});document.addEventListener('click',e=>{if(e.target?.matches?.('[data-page], [data-page] *'))setTimeout(refresh,100)})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.KeepItBalanceV17={flow,accountBalance,bankFrom,finalFrom};
})();
