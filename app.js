const navButtons=[...document.querySelectorAll('.nav-btn')];
const pages=[...document.querySelectorAll('.page')];
function showPage(name){pages.forEach(p=>p.classList.toggle('active',p.id==='page-'+name));navButtons.forEach(b=>b.classList.toggle('active',b.dataset.page===name));window.scrollTo({top:0,behavior:'smooth'});}
navButtons.forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.go)));
const el=id=>document.getElementById(id);
function simulate(){
 const n=id=>Number(el(id).value), pc=Math.pow(10,n('prob'));
 const miss=n('miss'), unc=n('unc'), fuel=n('fuel'), radar=n('radar'), deadline=n('deadline');
 const d=decide({...COMMON_CASE,pcBase:pc,pcExp:0,miss,uncertainty:unc,fuel,radar,deadline,fresh:el('fresh').checked});
 const [m,e]=pc.toExponential(1).split('e');
 el('probValue').textContent=m+' × 10'+[...String(+e)].map(c=>'⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]).join('');
 el('missValue').textContent=miss+' m';el('uncValue').textContent='±'+unc+' m';el('fuelValue').textContent=fuel+'%';
 el('radarValue').textContent=radar+' h';el('deadlineValue').textContent=deadline+' h';
 const color={monitor:'#41e0a2',wait:'#ffbd45',burn:'#ff667a'}[d.key];
 el('riskTag').textContent=d.level.toUpperCase();el('riskTag').className='tag '+(d.key==='monitor'?'':'warning');
 el('decisionTitle').textContent=d.action;el('decisionTitle').style.color=color;el('decisionText').textContent=d.reason;
 el('marginText').textContent=miss<=unc?'Miss distance is within the uncertainty margin.':'Miss distance is outside the uncertainty margin.';
 document.querySelectorAll('.risk-legend>div').forEach((box,i)=>box.classList.toggle('selected',i===['monitor','wait','burn'].indexOf(d.key)));
 const pill=document.querySelector('.mode-pill');pill.textContent=d.action.toUpperCase();
}
['prob','miss','unc','fuel','radar','deadline','fresh'].forEach(id=>el(id).addEventListener('input',simulate));
el('reset').addEventListener('click',()=>{const v={prob:Math.log10(8.5e-4),miss:420,unc:650,fuel:18,radar:5,deadline:14};for(const k in v)el(k).value=v[k];el('fresh').checked=false;simulate();});
simulate();
