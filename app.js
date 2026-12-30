const navButtons=[...document.querySelectorAll('.nav-btn')];
const pages=[...document.querySelectorAll('.page')];
function showPage(name){pages.forEach(p=>p.classList.toggle('active',p.id==='page-'+name));navButtons.forEach(b=>b.classList.toggle('active',b.dataset.page===name));window.scrollTo({top:0,behavior:'smooth'});}
navButtons.forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.go)));
const el=id=>document.getElementById(id);
function simulate(){
 const n=id=>Number(el(id).value), pc=Math.pow(10,n('prob'));
 const miss=n('miss'), unc=n('unc'), fuel=n('fuel'), radar=n('radar'), deadline=n('deadline');
 const a={...COMMON_CASE,pcBase:pc,pcExp:0,miss,uncertainty:unc,fuel,radar,deadline,tca:26-Math.floor(window.simTime||0),passIn:18-Math.floor(window.simTime||0),fresh:el('fresh').checked};
 const d=decide(a);
 const color={monitor:'#41e0a2',wait:'#ffbd45',burn:'#ff667a'}[d.key];
 showDecision(a,d,color);
 const [m,e]=pc.toExponential(1).split('e');
 el('probValue').textContent=m+' × 10'+[...String(+e)].map(c=>'⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]).join('');
 el('missValue').textContent=miss+' m';el('uncValue').textContent='±'+unc+' m';el('fuelValue').textContent=fuel+'%';
 el('radarValue').textContent=radar+' h';el('deadlineValue').textContent=deadline+' h';
 el('riskTag').textContent=d.level.toUpperCase();el('riskTag').className='tag '+(d.key==='monitor'?'':'warning');
 el('decisionTitle').textContent=d.action;el('decisionTitle').style.color=color;el('decisionText').textContent=d.reason;
 el('marginText').textContent=miss<=unc?'Miss distance is within the uncertainty margin.':'Miss distance is outside the uncertainty margin.';
 document.querySelectorAll('.risk-legend>div').forEach((box,i)=>box.classList.toggle('selected',i===['monitor','wait','burn'].indexOf(d.key)));
 const pill=document.querySelector('.mode-pill');pill.textContent=d.action.toUpperCase();
}
['prob','miss','unc','fuel','radar','deadline','fresh'].forEach(id=>el(id).addEventListener('input',simulate));
el('reset').addEventListener('click',()=>{const v={prob:Math.log10(8.5e-4),miss:420,unc:650,fuel:18,radar:5,deadline:14};for(const k in v)el(k).value=v[k];el('fresh').checked=false;simulate();});

// Decision center: recommendation, reasons, timeline and next checks follow the simulator values.
const CHECKS={
 monitor:['Review the next radar update','Recheck collision probability','Keep the mission schedule'],
 wait:['Prepare avoidance burn options','Review the new radar solution','Recalculate collision probability','Reassess fuel and mission impact','Decide before the upload deadline'],
 burn:['Alert the flight director','Check the new path for other debris','Upload commands before the deadline','Reschedule affected imaging','Confirm the new orbit by radar']
};
let shownChecks='';
function showDecision(a,d,color){
 const page=document.querySelector('#page-decision'), q=s=>page.querySelector(s);
 const h=q('.recommendation h3');h.textContent=d.action;h.style.color=color;
 q('.recommendation p').textContent=d.reason;
 q('.decision-cols article:last-child .panel-label').textContent='WHY THIS RECOMMENDATION?';
 q('.body-copy').innerHTML=readAlert(a).map(r=>'<b>'+r.title+'.</b> '+r.text).join('<br><br>');
 if(shownChecks!==d.key){shownChecks=d.key;q('.checklist').innerHTML=CHECKS[d.key].map(c=>'<label><input type="checkbox"> '+c+'</label>').join('');}
 const events=[[0,'Now: prepare','Review the alert.'],[a.radar,'fresh radar','Recheck miss distance and probability.'],[a.deadline,'upload deadline','Send any burn commands before this time.'],[a.passIn,'mission pass','Flood mapping over southern Bangladesh.'],[a.tca,'closest approach','Debris passes Meghna-Sat 1.']];
 q('.decision-list').innerHTML=events.filter(x=>x[0]>=0).sort((x,y)=>x[0]-y[0]).map(([t,n,s])=>'<li><i></i><b>'+(t?'+'+t+' h: ':'')+n+'</b><small>'+s+'</small></li>').join('');
}
simulate();
