const navButtons=[...document.querySelectorAll('.nav-btn')];
const pages=[...document.querySelectorAll('.page')];
function showPage(name){pages.forEach(p=>p.classList.toggle('active',p.id==='page-'+name));navButtons.forEach(b=>b.classList.toggle('active',b.dataset.page===name));window.scrollTo({top:0,behavior:'smooth'});}
navButtons.forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.go)));
const el=id=>document.getElementById(id);
const fmtProb=v=>v<25?'1.2 × 10⁻⁵':v<55?'2.8 × 10⁻⁴':v<85?'8.5 × 10⁻⁴':'2.1 × 10⁻³';
function simulate(){
 const p=Number(el('prob').value), miss=Number(el('miss').value), unc=Number(el('unc').value), fuel=Number(el('fuel').value);
 el('probValue').textContent=fmtProb(p);el('missValue').textContent=miss+' m';el('uncValue').textContent='±'+unc+' m';el('fuelValue').textContent=fuel+'%';
 let level='ELEVATED',title='Prep and wait for fresh radar',copy='Probability is above the illustrative planning threshold. Reassess with fresh radar before the upload deadline.';
 if(p<25&&miss>unc){level='LOW';title='Monitor and reassess';copy='The selected probability is low and the miss distance is outside the uncertainty margin. Continue monitoring and verify with updated tracking.';}
 if(p>=85|| (miss<150&&p>=55)){level='CRITICAL';title='Urgent mission-team review';copy='The selected inputs indicate a high-risk scenario. Escalate for validated analysis and mission-authority review; this prototype cannot issue a maneuver command.';}
 if(fuel<8&&level!=='LOW'){copy+=' Fuel is very limited, so any maneuver trade-off needs careful mission review.';}
 el('riskTag').textContent=level;el('riskTag').className='tag '+(level==='LOW'?'': 'warning');el('decisionTitle').textContent=title;el('decisionTitle').style.color=level==='LOW'?'#41e0a2':level==='CRITICAL'?'#ff667a':'#ffbd45';el('decisionText').textContent=copy;el('marginText').textContent=miss<=unc?'Miss distance is within the uncertainty margin.':'Miss distance is outside the uncertainty margin.';
}
['prob','miss','unc','fuel'].forEach(id=>el(id).addEventListener('input',simulate));
el('reset').addEventListener('click',()=>{el('prob').value=78;el('miss').value=420;el('unc').value=650;el('fuel').value=18;simulate();});
simulate();