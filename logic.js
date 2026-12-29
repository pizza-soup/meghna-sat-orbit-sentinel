// Pure calculations (no screen code), so they can be tested on their own.
const PC_THRESHOLD = 1e-4;      // planning threshold from the Starter Pack
const UPLOAD_LEAD_HOURS = 12;   // commands must be uploaded 12 h before closest approach

const COMMON_CASE = {
  satellite: 'Meghna-Sat 1', intruder: 'SL-16 DEB', altitude: 540, size: 0.4,
  tca: 26, miss: 420, uncertainty: 650, pcBase: 8.5, pcExp: -4,
  radar: 5, deadline: 14, fuel: 18, burnCost: 2,
  mission: 'Coastal flood-mapping pass over southern Bangladesh', passIn: 18
};

function readAlert(a) {
  const pc = a.pcBase * Math.pow(10, a.pcExp);
  const out = [];
  out.push({ title: 'Collision probability', warn: pc >= PC_THRESHOLD,
    text: `About 1 in ${Math.round(1 / pc).toLocaleString('en-US')}, which is ${+(pc / PC_THRESHOLD).toFixed(2)} times the 1 in 10,000 planning threshold.` });
  out.push({ title: 'Miss distance and uncertainty', warn: a.miss <= a.uncertainty,
    text: a.miss <= a.uncertainty
      ? `The ${a.miss} m predicted miss is inside the ±${a.uncertainty} m uncertainty, so a collision cannot be ruled out.`
      : `The ${a.miss} m predicted miss is larger than the ±${a.uncertainty} m uncertainty.` });
  const spare = +(a.deadline - a.radar).toFixed(2);
  out.push({ title: 'Radar update and upload deadline', warn: spare <= 0,
    text: spare > 0
      ? `Radar arrives in ${a.radar} h, leaving ${spare} h to decide before the ${a.deadline} h upload deadline.`
      : `Radar arrives in ${a.radar} h, which is not before the ${a.deadline} h upload deadline.` });
  if (a.deadline !== a.tca - UPLOAD_LEAD_HOURS) {
    out.push({ title: 'Check the deadline', warn: true,
      text: `The 12 hour rule gives ${a.tca - UPLOAD_LEAD_HOURS} h from the closest approach time, but ${a.deadline} h is entered.` });
  }
  out.push({ title: 'Cost of a burn', warn: false,
    text: `Fuel remaining is ${a.fuel}%. One burn costs about ${a.burnCost} months of mission life.` });
  out.push({ title: 'Scheduled mission', warn: false,
    text: `${a.mission} in ${a.passIn} h, ${a.passIn > a.deadline ? 'after' : 'at or before'} the upload deadline.` });
  return out;
}

if (typeof module !== 'undefined') module.exports = { readAlert, COMMON_CASE };

const CRITICAL_PC = 1e-3;  // "critical" tier from the Figma design
const RADAR_BUFFER = 2;    // assumed hours needed to read new radar and prepare commands

function decide(a) {
  const pc = a.pcBase * Math.pow(10, a.pcExp);
  const level = pc >= CRITICAL_PC ? 'Critical' : pc >= PC_THRESHOLD ? 'Elevated' : 'Low';
  const r = (key, action, reason) => ({ key, action, level, reason });
  if (a.deadline <= 0) return r('burn', 'Escalate now: upload deadline passed', 'A burn can no longer be uploaded on schedule. Call the flight director.');
  if (level === 'Low') return r('monitor', 'Monitor only', 'Probability is below the 1 in 10,000 planning threshold. Keep watching new radar data.');
  if (level === 'Critical') return r('burn', 'Immediate avoidance burn', 'Probability is 1 in 1,000 or higher, too high to wait.');
  if (a.fresh) return r('burn', 'Immediate avoidance burn', 'Fresh radar is in and probability is still above the threshold.');
  if (a.deadline - a.radar < RADAR_BUFFER) return r('burn', 'Immediate avoidance burn', 'New radar will not arrive early enough before the upload deadline.');
  return r('wait', 'Prep and wait for fresh radar', `New data arrives in ${a.radar} h, leaving ${+(a.deadline - a.radar).toFixed(1)} h before the upload deadline.`);
}
if (typeof module !== 'undefined') module.exports.decide = decide;
