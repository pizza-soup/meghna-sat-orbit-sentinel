# Meghna-Sat 1 — Orbit Sentinel

**Live demo:** [Open Orbit Sentinel](https://pizza-soup.github.io/meghna-sat-orbit-sentinel/)

A responsive, five-section decision-support demonstrator for the Meghna-Sat 1 conjunction scenario.

## Pages
- Mission overview
- Conjunction monitor
- Risk assessment
- Decision center
- Scenario simulator

## Run locally
No build step or package installation is required. Open `index.html` in a browser, or serve this folder with any static web server.

## Project files
- `index.html` — page structure and navigation
- `style.css` — responsive dark dashboard styling
- `app.js` — navigation, simulator and Decision screen
- `logic.js` — decision rules
- `test.js` — checks for the rules (optional: `node test.js`, needs Node.js)
- `art.jpg` — illustration cropped from the Figma design

## Important limitations
This is an educational prototype. Orbital diagrams are illustrative, the simulator uses simplified threshold logic, and no live tracking/CDM feed or orbital mechanics engine is connected. It does not generate maneuver commands and must not be used for real spacecraft operations. All thresholds and recommendations must be validated against the competition brief and mission assumptions before presentation.

## Design
The interface follows the five Figma screen concepts supplied for this project: overview, conjunction, risk, decision, and simulator.

Figma design link: https://www.figma.com/design/NUSYL2FMiqhvac33aDyisZ/Meghna-sat-OrbitSentinel?node-id=0-1

## How the tool decides
1. Upload deadline passed: escalate to the flight director.
2. Collision probability below 1 in 10,000: monitor only.
3. Probability 1 in 1,000 or higher: immediate avoidance burn.
4. In between: burn if fresh radar is already in, or radar arrives less than 2 hours before the upload deadline. Otherwise prep and wait for fresh radar.

**Common case (CDM-2026-884):** probability 8.5 × 10⁻⁴ is above the planning threshold, the 420 m miss is inside the ±650 m uncertainty, and radar arrives in 5 hours, leaving 9 hours before the upload deadline. Result: **Prep and wait for fresh radar**.

## Assumptions
- The 1 in 10,000 threshold and 12 hour upload rule come from the camp documents. The 1 in 1,000 tier and 2 hour buffer are this project's own assumptions.
- Miss distance, uncertainty, fuel and the mission pass are explained to the operator but do not change the verdict on their own.
- The timing of a burn and its effect on the flood-mapping pass are not modelled.
- Overview, Conjunction and Risk screens show the common case. The Simulator and Decision screens follow the entered values.

## AI and tool disclosure
- **ChatGPT (OpenAI):** helped write the first version of the dashboard.
- **Claude (Anthropic):** wrote the decision logic, tests and later updates to the app and README, under the team's direction.
- **Figma:** interface design.
- **GitHub and GitHub Pages:** version history and live demo.
