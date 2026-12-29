const ICONS = {
  droplet: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7l5.7 6.3a8 8 0 1 1-11.4 0z"/></svg>',
  sun: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="M4.9 4.9l1.4 1.4"/><path d="M17.7 17.7l1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M6.3 17.7l-1.4 1.4"/><path d="M19.1 4.9l-1.4 1.4"/></svg>',
  compass: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/></svg>',
  heart: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.4-9-9a5.5 5.5 0 0 1 9-5.8A5.5 5.5 0 0 1 21 12c-2 4.6-9 9-9 9z"/><path d="M8.5 12h2l1.2-2.5 1.8 5 1.2-2.5H16"/></svg>',
  radio: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1a10 10 0 0 1 0-14.2"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4"/><circle cx="12" cy="12" r="1.5"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4"/><path d="M19.1 4.9a10 10 0 0 1 0 14.2"/></svg>',
  zap: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  checklist: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><path d="M4 6l1.5 1.5L7.5 5"/><path d="M4 12l1.5 1.5L7.5 11"/><path d="M4 18l1.5 1.5L7.5 17"/></svg>',
  play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  stop: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>',
  maximize: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>',
  search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13"/><path d="M9 7V4h6v3"/></svg>',
  download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M4 19h16"/></svg>',
  save: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/></svg>',
};

const MORSE = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-',
  5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', ' ': '/',
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

const NATO = [
  ['A', 'Alfa'], ['B', 'Bravo'], ['C', 'Charlie'], ['D', 'Delta'], ['E', 'Echo'], ['F', 'Foxtrot'],
  ['G', 'Golf'], ['H', 'Hotel'], ['I', 'India'], ['J', 'Juliett'], ['K', 'Kilo'], ['L', 'Lima'],
  ['M', 'Mike'], ['N', 'November'], ['O', 'Oscar'], ['P', 'Papa'], ['Q', 'Quebec'], ['R', 'Romeo'],
  ['S', 'Sierra'], ['T', 'Tango'], ['U', 'Uniform'], ['V', 'Victor'], ['W', 'Whiskey'], ['X', 'X-ray'],
  ['Y', 'Yankee'], ['Z', 'Zulu'],
];

const RADIO_FREQS = [
  { cat: 'Emergency', service: 'NOAA Weather', channel: 'WX1 – WX7', freq: '162.400 – 162.550 MHz FM', use: 'Continuous official weather, hazard & civil emergency broadcasts' },
  { cat: 'Personal', service: 'FRS / GMRS', channel: 'Ch 1 / Ch 3', freq: '462.5625 / 462.6125 MHz FM', use: 'Wilderness Protocol & family disaster calling (no CTCSS tone)' },
  { cat: 'Personal', service: 'FRS / GMRS', channel: 'Ch 20 (GMRS)', freq: '462.6750 MHz FM', use: 'Traditional GMRS highway emergency & traveler assistance (141.3 Hz)' },
  { cat: 'Personal', service: 'MURS (VHF)', channel: 'Ch 1 – Ch 5', freq: '151.820 – 154.600 MHz FM', use: 'License-free 2W VHF — stronger foliage penetration than FRS' },
  { cat: 'Personal', service: 'CB Radio', channel: 'Ch 9 / Ch 19', freq: '27.065 / 27.185 MHz AM', use: 'Ch 9 Emergency & Traveler Assistance · Ch 19 Highway traffic' },
  { cat: 'Marine & Air', service: 'Marine VHF', channel: 'Channel 16', freq: '156.800 MHz FM', use: 'International Maritime Distress, Safety & Calling (monitored 24/7)' },
  { cat: 'Marine & Air', service: 'Aviation Guard', channel: 'VHF Guard', freq: '121.500 MHz AM', use: 'International aeronautical emergency & ELT distress frequency' },
  { cat: 'Amateur', service: 'Amateur 2m VHF', channel: 'Simplex Calling', freq: '146.520 MHz FM', use: 'National VHF simplex calling & local emergency coordination' },
  { cat: 'Amateur', service: 'Amateur 70cm UHF', channel: 'Simplex Calling', freq: '446.000 MHz FM', use: 'National UHF simplex calling & urban line-of-sight links' },
  { cat: 'Amateur', service: 'Amateur 40m HF', channel: 'Regional NVIS', freq: '7.240 / 7.268 MHz LSB', use: 'Day/night regional emergency traffic (0–400 mi NVIS propagation)' },
  { cat: 'Amateur', service: 'Amateur 20m HF', channel: 'Hurricane / Maritime', freq: '14.300 / 14.325 MHz USB', use: 'Intercontinental Emergency Net & Hurricane Watch Net' },
  { cat: 'Time & HF', service: 'WWV / WWVH', channel: 'Time Standard', freq: '2.5, 5, 10, 15, 20 MHz AM', use: 'Exact UTC clock sync & solar/geomagnetic propagation bulletins' },
];

const BURN_REGIONS = [
  { id: 'head', label: 'Head & Neck', pct: 9, group: 'Head' },
  { id: 'torso_ant', label: 'Anterior Trunk (Chest & Abdomen)', pct: 18, group: 'Torso' },
  { id: 'torso_post', label: 'Posterior Trunk (Back)', pct: 18, group: 'Torso' },
  { id: 'arm_l', label: 'Left Arm (Entire)', pct: 9, group: 'Arms' },
  { id: 'arm_r', label: 'Right Arm (Entire)', pct: 9, group: 'Arms' },
  { id: 'leg_l_ant', label: 'Left Leg — Front', pct: 9, group: 'Legs' },
  { id: 'leg_l_post', label: 'Left Leg — Back', pct: 9, group: 'Legs' },
  { id: 'leg_r_ant', label: 'Right Leg — Front', pct: 9, group: 'Legs' },
  { id: 'leg_r_post', label: 'Right Leg — Back', pct: 9, group: 'Legs' },
  { id: 'perineum', label: 'Perineum / Groin', pct: 1, group: 'Other' },
];

const DEFAULT_CHECKLIST = [
  { id: 'c1', text: 'Drinking water: 1 gallon (3.8 L) per person per day (3–14 day supply)', done: false },
  { id: 'c2', text: 'Water filter + unscented 6% bleach + metal boiling pot', done: false },
  { id: 'c3', text: 'Non-perishable food + manual can opener (72h minimum)', done: false },
  { id: 'c4', text: 'Trauma & first-aid kit (tourniquet, gauze, antiseptic, prescriptions)', done: false },
  { id: 'c5', text: 'NOAA weather radio + FRS/GMRS radios + spare batteries', done: false },
  { id: 'c6', text: 'Headlamps, flashlights, candles, ferrocerium rod & lighter', done: false },
  { id: 'c7', text: 'Emergency shelter (tarp, paracord, Mylar blankets, sleeping bag)', done: false },
  { id: 'c8', text: 'Cash (small bills), physical ID copies & Offline Toolbox USB backup', done: false },
];

const TABS = [
  { id: 'water', label: 'Water Purification', icon: ICONS.droplet },
  { id: 'solar', label: 'Solar & Battery', icon: ICONS.zap },
  { id: 'sun', label: 'Sun & Field Nav', icon: ICONS.compass },
  { id: 'medical', label: 'Medical Calculators', icon: ICONS.heart },
  { id: 'morse', label: 'Morse & NATO', icon: ICONS.sun },
  { id: 'radio', label: 'Radio Frequencies', icon: ICONS.radio },
  { id: 'checklist', label: '72h Checklist & Log', icon: ICONS.checklist },
];

export async function renderUtilities(ctx) {
  let activeTab = TABS.some((t) => t.id === ctx.param?.tab) ? ctx.param.tab : 'water';
  let savedChecklist = (await ctx.api('/api/kv/prep_checklist')).value || DEFAULT_CHECKLIST.map((x) => ({ ...x }));
  let savedScratchpad =
    (await ctx.api('/api/kv/scratchpad')).value ||
    '# Offline Field Logbook\n\nRecord radio check-ins, supply counts, or medical observations here.\n';

  let activeTabCleanup = null;
  const runTabCleanup = () => {
    if (typeof activeTabCleanup === 'function') {
      try {
        activeTabCleanup();
      } catch {
        // ignore
      }
      activeTabCleanup = null;
    }
  };
  ctx.onCleanup(runTabCleanup);

  function render() {
    runTabCleanup();
    ctx.main.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Utilities</h1>
      </div>

      <div class="pill-row">
        ${TABS.map(
          (t) =>
            `<button class="pill ${activeTab === t.id ? 'active' : ''}" data-utab="${t.id}" style="display:inline-flex;align-items:center;gap:6px">${t.icon}<span>${t.label}</span></button>`
        ).join('')}
      </div>

      <div id="utilPane"></div>
    `;

    ctx.main.querySelectorAll('[data-utab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.utab;
        ctx.replaceUrlState?.('utilities', { tab: activeTab });
        render();
      });
    });

    const pane = document.getElementById('utilPane');
    if (activeTab === 'water') renderWaterCalc(pane);
    else if (activeTab === 'solar') renderSolarCalc(pane);
    else if (activeTab === 'sun') renderSunNav(pane);
    else if (activeTab === 'medical') renderMedicalCalc(pane);
    else if (activeTab === 'morse') activeTabCleanup = renderMorseTool(pane, ctx);
    else if (activeTab === 'radio') renderRadioRef(pane, ctx);
    else if (activeTab === 'checklist') {
      renderChecklist(pane, ctx, savedChecklist, savedScratchpad, (nextList) => {
        savedChecklist = nextList;
      }, (nextScratch) => {
        savedScratchpad = nextScratch;
      });
    }
  }

  render();
}

// 1. WATER PURIFICATION + WHO ORS SCALER
function renderWaterCalc(pane) {
  pane.innerHTML = `
    <div class="grid-2" style="align-items:start">
      <div class="card">
        <h3 style="margin:0 0 12px">Bleach Disinfection &amp; Boiling Protocol</h3>
        <div style="display:flex;flex-direction:column;gap:12px">
          <label style="font-size:13px;font-weight:500">Water Volume (US Gallons)
            <input type="number" id="wGal" class="input mt-1 mono" value="5" min="0.25" step="0.25" style="font-variant-numeric:tabular-nums" />
          </label>
          <label style="font-size:13px;font-weight:500">Unscented Bleach Strength (Sodium Hypochlorite %)
            <select id="wPct" class="select mt-1">
              <option value="5.25">5.25% (Older household bleach)</option>
              <option value="6" selected>6.0% (Standard household bleach)</option>
              <option value="7.5">7.5% (Modern regular bleach)</option>
              <option value="8.25">8.25% (Concentrated germicidal bleach)</option>
            </select>
          </label>
          <label style="font-size:13px;font-weight:500">Water Clarity
            <select id="wCloudy" class="select mt-1">
              <option value="1" selected>Clear / Pre-filtered</option>
              <option value="2">Cloudy or Cold (&lt;10°C / 50°F — double dose)</option>
            </select>
          </label>
          <label style="font-size:13px;font-weight:500">Elevation (Feet above sea level)
            <input type="number" id="wAlt" class="input mt-1 mono" value="1000" min="0" step="500" style="font-variant-numeric:tabular-nums" />
          </label>
        </div>

        <div id="waterResult" class="mt-2" style="padding-top:14px;border-top:1px solid var(--border)"></div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 6px">WHO Oral Rehydration Solution (ORS) Scaler</h3>
        <p class="muted" style="font-size:12.5px;margin:0 0 14px">
          Replaces electrolytes lost to severe diarrhea, heat exhaustion, or vomiting. Always use boiled or purified water.
        </p>
        <label style="font-size:13px;font-weight:500">Batch Size (Liters of Safe Water)
          <div class="flex-row mt-1">
            <input type="range" id="orsRange" min="0.5" max="10" step="0.5" value="1" style="flex:1;accent-color:var(--accent)" />
            <input type="number" id="orsLiters" class="input mono" value="1" min="0.5" max="50" step="0.5" style="width:92px;font-variant-numeric:tabular-nums" />
          </div>
        </label>
        <div id="orsResult" class="mt-2"></div>
      </div>
    </div>
  `;

  const calcWater = () => {
    const gal = Math.max(0.1, Number(document.getElementById('wGal').value || 1));
    const pct = Number(document.getElementById('wPct').value);
    const mult = Number(document.getElementById('wCloudy').value);
    const alt = Math.max(0, Number(document.getElementById('wAlt').value || 0));
    const liters = gal * 3.78541;
    const dropsPerGal = 8 * (6 / pct) * mult;
    const totalDrops = Math.round(dropsPerGal * gal);
    const tsp = (totalDrops / 98).toFixed(2);
    const ml = (totalDrops * 0.05).toFixed(1);
    const boilMin = alt >= 6500 ? 3 : 1;

    document.getElementById('waterResult').innerHTML = `
      <div class="callout-info" style="font-variant-numeric:tabular-nums">
        <strong>Batch Volume:</strong> ${gal.toFixed(2)} US gal (${liters.toFixed(1)} L)
      </div>
      <div class="grid-2" style="gap:12px">
        <div style="padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
          <div class="stat-label">Bleach Dosage</div>
          <div class="stat-value mono" style="font-size:22px;font-variant-numeric:tabular-nums">${totalDrops} drops</div>
          <div class="mono muted" style="font-size:12px;font-variant-numeric:tabular-nums">${tsp} tsp · ${ml} mL</div>
          <div class="muted" style="font-size:12px;margin-top:6px">Stir well and let stand <strong>30 minutes</strong> (faint chlorine odor expected).</div>
        </div>
        <div style="padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
          <div class="stat-label">Rolling Boil (${alt.toLocaleString()} ft)</div>
          <div class="stat-value mono" style="font-size:22px;font-variant-numeric:tabular-nums">${boilMin} ${boilMin === 1 ? 'minute' : 'minutes'}</div>
          <div class="muted" style="font-size:12px;margin-top:6px">${alt >= 6500 ? 'Above 6,500 ft (2,000 m): lower boiling point requires 3 full minutes.' : 'Below 6,500 ft: 1 minute rolling boil neutralizes bacteria, viruses, and protozoa.'}</div>
        </div>
      </div>
    `;
  };

  const calcOrs = () => {
    const liters = Math.max(0.25, Number(document.getElementById('orsLiters').value || 1));
    const sugarTsp = 6 * liters;
    const sugarTbsp = sugarTsp / 3;
    const sugarGrams = 25.2 * liters;
    const saltTsp = 0.5 * liters;
    const saltGrams = 2.6 * liters;
    const quarts = liters * 1.05669;

    document.getElementById('orsResult').innerHTML = `
      <table class="data-table" style="font-variant-numeric:tabular-nums">
        <thead><tr><th>Ingredient</th><th>Household Measure</th><th>Weight / Volume</th></tr></thead>
        <tbody>
          <tr><td><strong>Safe Drinking Water</strong></td><td class="mono">${quarts.toFixed(2)} US qt</td><td class="mono">${liters.toFixed(1)} L</td></tr>
          <tr><td><strong>Granulated Sugar</strong></td><td class="mono">${sugarTsp.toFixed(1)} level tsp (${sugarTbsp.toFixed(1)} tbsp)</td><td class="mono">${sugarGrams.toFixed(1)} g</td></tr>
          <tr><td><strong>Table Salt (NaCl)</strong></td><td class="mono">${saltTsp.toFixed(2)} level tsp</td><td class="mono">${saltGrams.toFixed(1)} g</td></tr>
        </tbody>
      </table>
      <div class="callout-warn mt-2" style="margin-bottom:0;font-size:12.5px">
        <strong>Safety Check:</strong> Taste before serving — solution must be <strong>no saltier than tears</strong>. Excess salt worsens dehydration. Discard unused ORS after 24 hours.
      </div>
    `;
  };

  ['wGal', 'wPct', 'wCloudy', 'wAlt'].forEach((id) => document.getElementById(id).addEventListener('input', calcWater));
  const orsRange = document.getElementById('orsRange');
  const orsLiters = document.getElementById('orsLiters');
  orsRange.addEventListener('input', () => {
    orsLiters.value = orsRange.value;
    calcOrs();
  });
  orsLiters.addEventListener('input', () => {
    orsRange.value = Math.min(10, Math.max(0.5, Number(orsLiters.value) || 1));
    calcOrs();
  });

  calcWater();
  calcOrs();
}

// 2. SOLAR & BATTERY SIZER (LiFePO4 vs AGM)
function renderSolarCalc(pane) {
  pane.innerHTML = `
    <div class="grid-2" style="align-items:start">
      <div class="card">
        <h3 style="margin:0 0 12px">Off-Grid Power Load Parameters</h3>
        <div style="display:flex;flex-direction:column;gap:12px">
          <label style="font-size:13px;font-weight:500">Average Load (Watts — e.g. Laptop 45W + LED 10W + Radio 5W)
            <input type="number" id="sWatts" class="input mt-1 mono" value="60" min="1" style="font-variant-numeric:tabular-nums" />
          </label>
          <label style="font-size:13px;font-weight:500">Usage Hours Per Day
            <input type="number" id="sHours" class="input mt-1 mono" value="6" min="0.5" max="24" step="0.5" style="font-variant-numeric:tabular-nums" />
          </label>
          <label style="font-size:13px;font-weight:500">Peak Sun Hours / Day (Winter: 2.5–3.5 | Summer: 5–6)
            <input type="number" id="sSun" class="input mt-1 mono" value="4" min="1" max="10" step="0.5" style="font-variant-numeric:tabular-nums" />
          </label>
          <div class="grid-2" style="gap:10px">
            <label style="font-size:13px;font-weight:500">Days of Autonomy
              <input type="number" id="sDays" class="input mt-1 mono" value="2" min="1" max="14" style="font-variant-numeric:tabular-nums" />
            </label>
            <label style="font-size:13px;font-weight:500">System Voltage
              <select id="sVolt" class="select mt-1 mono">
                <option value="12.8" selected>12V nominal</option>
                <option value="25.6">24V nominal</option>
                <option value="51.2">48V nominal</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 12px">System Sizing &amp; Battery Chemistry Comparison</h3>
        <div id="solarResult"></div>
      </div>
    </div>
  `;

  const calc = () => {
    const w = Math.max(0, Number(document.getElementById('sWatts').value || 0));
    const h = Math.max(0, Number(document.getElementById('sHours').value || 0));
    const sun = Math.max(0.5, Number(document.getElementById('sSun').value || 4));
    const days = Math.max(1, Number(document.getElementById('sDays').value || 2));
    const vNom = Number(document.getElementById('sVolt').value || 12.8);
    const vAgm = vNom === 12.8 ? 12 : vNom === 25.6 ? 24 : 48;

    const dailyWh = Math.round(w * h);
    const panelWatts = Math.ceil((dailyWh / sun) * 1.3);
    const usableBankWh = dailyWh * days;

    // LiFePO4: 80% usable DoD, ~110 Wh/kg
    const lfpWh = Math.ceil(usableBankWh / 0.8);
    const lfpAh = Math.ceil(lfpWh / vNom);
    const lfpKg = (lfpWh / 110).toFixed(1);

    // AGM / Lead-Acid: 50% usable DoD, ~35 Wh/kg
    const agmWh = Math.ceil(usableBankWh / 0.5);
    const agmAh = Math.ceil(agmWh / vAgm);
    const agmKg = (agmWh / 35).toFixed(1);

    document.getElementById('solarResult').innerHTML = `
      <div class="grid-2 mb-2" style="gap:10px;font-variant-numeric:tabular-nums">
        <div style="padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
          <div class="stat-label">Daily Energy Demand</div>
          <div class="stat-value mono" style="font-size:22px">${dailyWh.toLocaleString()} Wh</div>
          <div class="muted" style="font-size:12px">${days}-day reserve: ${usableBankWh.toLocaleString()} Wh usable</div>
        </div>
        <div style="padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
          <div class="stat-label">Minimum Solar Array</div>
          <div class="stat-value mono" style="font-size:22px">${panelWatts.toLocaleString()} W</div>
          <div class="muted" style="font-size:12px">Includes 30% MPPT/wiring/heat derating</div>
        </div>
      </div>

      <table class="data-table" style="font-variant-numeric:tabular-nums">
        <thead>
          <tr><th>Metric</th><th>LiFePO4 (80% DoD)</th><th>AGM / Lead-Acid (50% DoD)</th></tr>
        </thead>
        <tbody>
          <tr><td>Total Bank Energy</td><td class="mono"><strong>${lfpWh.toLocaleString()} Wh</strong></td><td class="mono">${agmWh.toLocaleString()} Wh</td></tr>
          <tr><td>Capacity (${vAgm}V)</td><td class="mono" style="color:var(--accent)"><strong>${lfpAh} Ah</strong></td><td class="mono">${agmAh} Ah</td></tr>
          <tr><td>Est. Battery Weight</td><td class="mono">~${lfpKg} kg</td><td class="mono">~${agmKg} kg</td></tr>
          <tr><td>Cycle Life (typical)</td><td>3,000–5,000 cycles</td><td>400–700 cycles</td></tr>
          <tr><td>Cold Charging</td><td>Requires &gt;0°C (32°F)</td><td>Charges below freezing</td></tr>
        </tbody>
      </table>
    `;
  };

  ['sWatts', 'sHours', 'sSun', 'sDays', 'sVolt'].forEach((id) => document.getElementById(id).addEventListener('input', calc));
  calc();
}

// 3. SUN & FIELD NAVIGATION (PURE OFFLINE SOLAR AZIMUTH & ELEVATION)
function computeSolarPosition(latDeg, lonDeg, dateStr, timeStr, tzOffsetHours) {
  const [yr, mo, dy] = dateStr.split('-').map(Number);
  const [hr, mn] = timeStr.split(':').map(Number);
  if (!yr || !mo || !dy || Number.isNaN(hr) || Number.isNaN(mn)) return null;

  const startOfYear = Date.UTC(yr, 0, 1);
  const currentDay = Date.UTC(yr, mo - 1, dy);
  const dayOfYear = Math.floor((currentDay - startOfYear) / 86400000) + 1;
  const isLeap = (yr % 4 === 0 && yr % 100 !== 0) || yr % 400 === 0;
  const daysInYear = isLeap ? 366 : 365;

  // NOAA fractional year (radians)
  const gamma = ((2 * Math.PI) / daysInYear) * (dayOfYear - 1 + (hr + mn / 60 - 12) / 24);

  // Equation of time (minutes)
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  // Solar declination (radians)
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const timeOffset = eqTime + 4 * lonDeg - 60 * tzOffsetHours;
  const tst = hr * 60 + mn + timeOffset; // True Solar Time (minutes)
  const haDeg = tst / 4 - 180; // Hour Angle (degrees)
  const ha = (haDeg * Math.PI) / 180;
  const lat = (latDeg * Math.PI) / 180;

  const cosZenith = Math.max(
    -1,
    Math.min(1, Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha))
  );
  const zenith = Math.acos(cosZenith);
  const elevation = 90 - (zenith * 180) / Math.PI;

  const sinZenith = Math.sin(zenith);
  let azimuth = 0;
  if (sinZenith > 1e-6) {
    const cosAz = Math.max(
      -1,
      Math.min(1, (Math.sin(decl) - Math.sin(lat) * cosZenith) / (Math.cos(lat) * sinZenith))
    );
    let azDeg = (Math.acos(cosAz) * 180) / Math.PI;
    azimuth = haDeg > 0 ? (360 - azDeg) % 360 : azDeg % 360;
  }

  // Approximate sunrise, solar noon, sunset (local minutes)
  const solarNoonMin = 720 - 4 * lonDeg - eqTime + tzOffsetHours * 60;
  const zenSun = (90.833 * Math.PI) / 180;
  const cosHaSun = Math.cos(zenSun) / (Math.cos(lat) * Math.cos(decl)) - Math.tan(lat) * Math.tan(decl);
  let sunriseMin = null;
  let sunsetMin = null;
  if (cosHaSun >= -1 && cosHaSun <= 1) {
    const haSunDeg = (Math.acos(cosHaSun) * 180) / Math.PI;
    sunriseMin = solarNoonMin - 4 * haSunDeg;
    sunsetMin = solarNoonMin + 4 * haSunDeg;
  }

  return {
    azimuth,
    elevation,
    shadowBearing: (azimuth + 180) % 360,
    declDeg: (decl * 180) / Math.PI,
    solarNoonMin,
    sunriseMin,
    sunsetMin,
  };
}

function degToCompass16(deg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];
}

function fmtMinutesHHMM(mins) {
  if (mins == null || Number.isNaN(mins)) return '—';
  const m = ((Math.round(mins) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function renderSunNav(pane) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const defaultDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const defaultTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const defaultTz = -(now.getTimezoneOffset() / 60);

  const savedLat = localStorage.getItem('ot_sun_lat') || '39.7392';
  const savedLon = localStorage.getItem('ot_sun_lon') || '-104.9903';

  pane.innerHTML = `
    <div class="grid-2" style="align-items:start">
      <div class="card">
        <div class="flex-between mb-2">
          <h3 style="margin:0">Solar Position &amp; Compass-Free Navigation</h3>
          <button class="btn btn-sm" id="btnSunNow">Use Current Time</button>
        </div>
        <p class="muted" style="font-size:12.5px;margin:0 0 14px">
          Calculates exact solar azimuth and shadow bearing offline using NOAA astronomical equations. Use when you have no magnetic compass.
        </p>
        <div class="grid-2" style="gap:10px">
          <label style="font-size:13px;font-weight:500">Latitude (°N positive, °S negative)
            <input type="number" id="sunLat" class="input mt-1 mono" value="${savedLat}" min="-89.9" max="89.9" step="0.01" style="font-variant-numeric:tabular-nums" />
          </label>
          <label style="font-size:13px;font-weight:500">Longitude (°E positive, °W negative)
            <input type="number" id="sunLon" class="input mt-1 mono" value="${savedLon}" min="-180" max="180" step="0.01" style="font-variant-numeric:tabular-nums" />
          </label>
          <label style="font-size:13px;font-weight:500">Date
            <input type="date" id="sunDate" class="input mt-1 mono" value="${defaultDate}" />
          </label>
          <label style="font-size:13px;font-weight:500">Local Time (24h)
            <input type="time" id="sunTime" class="input mt-1 mono" value="${defaultTime}" />
          </label>
        </div>
        <label style="font-size:13px;font-weight:500;display:block;margin-top:10px">UTC Offset (Hours — e.g. -6 for MDT, -5 for EST, +1 for CET)
          <input type="number" id="sunTz" class="input mt-1 mono" value="${defaultTz}" min="-12" max="14" step="0.5" style="max-width:160px;font-variant-numeric:tabular-nums" />
        </label>
        <div id="sunGuidance" class="mt-2"></div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 12px">Azimuth &amp; Shadow Dial</h3>
        <div id="sunDialOutput"></div>
      </div>
    </div>
  `;

  const update = () => {
    const lat = Number(document.getElementById('sunLat').value);
    const lon = Number(document.getElementById('sunLon').value);
    const dateStr = document.getElementById('sunDate').value;
    const timeStr = document.getElementById('sunTime').value;
    const tz = Number(document.getElementById('sunTz').value || 0);
    if (!Number.isNaN(lat)) localStorage.setItem('ot_sun_lat', String(lat));
    if (!Number.isNaN(lon)) localStorage.setItem('ot_sun_lon', String(lon));

    const pos = computeSolarPosition(lat, lon, dateStr, timeStr, tz);
    if (!pos) return;

    const az = pos.azimuth;
    const el = pos.elevation;
    const sh = pos.shadowBearing;
    const isDay = el > 0;
    const azDir = degToCompass16(az);
    const shDir = degToCompass16(sh);

    // SVG coordinates (center 110,110; radius 82; 0 deg = North = top)
    const cx = 110;
    const cy = 110;
    const r = 80;
    const azRad = ((az - 90) * Math.PI) / 180;
    const shRad = ((sh - 90) * Math.PI) / 180;
    // Distance from center scaled by zenith angle (overhead = center, horizon = rim)
    const sunR = isDay ? r * (1 - Math.min(90, el) / 90) * 0.82 + 12 : r;
    const sx = cx + Math.cos(azRad) * sunR;
    const sy = cy + Math.sin(azRad) * sunR;
    const shx = cx + Math.cos(shRad) * (r * 0.78);
    const shy = cy + Math.sin(shRad) * (r * 0.78);

    const turnToNorth = az <= 180
      ? `Turn ${az.toFixed(0)}° counter-clockwise (left) from the sun to face True North.`
      : `Turn ${(360 - az).toFixed(0)}° clockwise (right) from the sun to face True North.`;

    document.getElementById('sunDialOutput').innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:18px;justify-content:center">
        <svg width="220" height="220" viewBox="0 0 220 220" style="flex-shrink:0">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface-alt)" stroke="var(--border)" stroke-width="1.5" />
          <circle cx="${cx}" cy="${cy}" r="${r * 0.5}" fill="none" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3" />
          <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}" stroke="var(--border)" stroke-width="1" />
          <line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="var(--border)" stroke-width="1" />
          <text x="${cx}" y="${cy - r - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">N 0°</text>
          <text x="${cx + r + 14}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-muted)">E</text>
          <text x="${cx}" y="${cy + r + 16}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-muted)">S 180°</text>
          <text x="${cx - r - 14}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-muted)">W</text>
          ${
            isDay
              ? `<line x1="${cx}" y1="${cy}" x2="${shx.toFixed(1)}" y2="${shy.toFixed(1)}" stroke="var(--text-muted)" stroke-width="2" stroke-dasharray="4 3" />
                 <line x1="${cx}" y1="${cy}" x2="${sx.toFixed(1)}" y2="${sy.toFixed(1)}" stroke="var(--warn)" stroke-width="2" />
                 <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="7" fill="var(--warn)" stroke="var(--surface)" stroke-width="2" />`
              : `<line x1="${cx}" y1="${cy}" x2="${sx.toFixed(1)}" y2="${sy.toFixed(1)}" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="3 4" />
                 <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="5" fill="none" stroke="var(--text-muted)" stroke-width="1.5" />`
          }
          <circle cx="${cx}" cy="${cy}" r="3" fill="var(--text)" />
        </svg>

        <div style="flex:1;min-width:190px;display:flex;flex-direction:column;gap:10px;font-variant-numeric:tabular-nums">
          <div style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
            <div class="stat-label">Solar Azimuth (True)</div>
            <div class="stat-value mono" style="font-size:22px">${az.toFixed(1)}° <span style="font-size:14px;color:var(--accent)">${azDir}</span></div>
          </div>
          <div style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
            <div class="stat-label">Solar Elevation</div>
            <div class="stat-value mono" style="font-size:22px;color:${isDay ? 'var(--text)' : 'var(--text-muted)'}">${el.toFixed(1)}°</div>
            <div class="muted" style="font-size:11.5px">${isDay ? 'Above horizon (daylight)' : 'Below horizon (night / twilight)'}</div>
          </div>
          <div style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
            <div class="stat-label">Vertical Stick Shadow</div>
            <div class="mono" style="font-size:16px;font-weight:700">${isDay ? `${sh.toFixed(1)}° (${shDir})` : 'No direct shadow'}</div>
          </div>
        </div>
      </div>

      <table class="data-table mt-2" style="font-variant-numeric:tabular-nums">
        <thead><tr><th>Sunrise</th><th>Solar Noon</th><th>Sunset</th><th>Declination</th></tr></thead>
        <tbody>
          <tr>
            <td class="mono">${fmtMinutesHHMM(pos.sunriseMin)}</td>
            <td class="mono"><strong>${fmtMinutesHHMM(pos.solarNoonMin)}</strong></td>
            <td class="mono">${fmtMinutesHHMM(pos.sunsetMin)}</td>
            <td class="mono">${pos.declDeg >= 0 ? '+' : ''}${pos.declDeg.toFixed(1)}°</td>
          </tr>
        </tbody>
      </table>
    `;

    document.getElementById('sunGuidance').innerHTML = isDay
      ? `<div class="callout-info" style="margin-bottom:0;font-size:12.5px">
          <strong>Find True North now:</strong> Face the sun (${az.toFixed(0)}° ${azDir}). ${turnToNorth} A vertical stick's shadow currently points toward <strong>${sh.toFixed(0)}° (${shDir})</strong>.
         </div>`
      : `<div class="callout-warn" style="margin-bottom:0;font-size:12.5px">
          <strong>Sun below horizon:</strong> Use Polaris (Northern Hemisphere) or Southern Cross (Southern Hemisphere) for night navigation, or adjust time to daylight hours.
         </div>`;
  };

  ['sunLat', 'sunLon', 'sunDate', 'sunTime', 'sunTz'].forEach((id) => document.getElementById(id).addEventListener('input', update));
  document.getElementById('btnSunNow').addEventListener('click', () => {
    const n = new Date();
    document.getElementById('sunDate').value = `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`;
    document.getElementById('sunTime').value = `${pad(n.getHours())}:${pad(n.getMinutes())}`;
    document.getElementById('sunTz').value = -(n.getTimezoneOffset() / 60);
    update();
  });
  update();
}

// 4. MEDICAL CALCULATORS (RULE OF NINES + PARKLAND + HYDRATION/CALORIES)
function renderMedicalCalc(pane) {
  const selectedRegions = new Set();

  pane.innerHTML = `
    <div class="grid-2 mb-2" style="align-items:start">
      <div class="card">
        <div class="flex-between mb-2">
          <div>
            <h3 style="margin:0">Adult Burn Surface Area (Rule of Nines)</h3>
            <div class="muted" style="font-size:12px;margin-top:2px">Click affected partial- or full-thickness (2nd/3rd degree) body regions.</div>
          </div>
          <button class="btn btn-sm" id="btnClearBurns">Clear</button>
        </div>

        <div id="burnRegionGrid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px"></div>

        <div class="flex-between mt-2" style="padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt);font-variant-numeric:tabular-nums">
          <div>
            <div class="stat-label">Estimated Burn Area (TBSA)</div>
            <div id="burnTbsaVal" class="stat-value mono" style="font-size:24px">0%</div>
          </div>
          <div id="burnSeverityBadge"></div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 6px">Parkland Fluid Resuscitation Formula</h3>
        <p class="muted" style="font-size:12.5px;margin:0 0 14px">
          Standard crystalloid (Lactated Ringer's) estimate for adult burns &ge;20% TBSA: <span class="mono">4 mL × kg × %TBSA</span> over 24 hours.
        </p>
        <div class="grid-2" style="gap:10px">
          <label style="font-size:13px;font-weight:500">Patient Weight
            <div class="flex-row mt-1" style="flex-wrap:nowrap;gap:6px">
              <input type="number" id="medWeight" class="input mono" value="75" min="10" max="250" style="font-variant-numeric:tabular-nums" />
              <select id="medWeightUnit" class="select" style="width:74px">
                <option value="kg" selected>kg</option>
                <option value="lb">lb</option>
              </select>
            </div>
          </label>
          <label style="font-size:13px;font-weight:500">Burn % TBSA (synced or manual)
            <input type="number" id="medTbsaInput" class="input mt-1 mono" value="0" min="0" max="100" style="font-variant-numeric:tabular-nums" />
          </label>
        </div>

        <div id="parklandOut" class="mt-2"></div>
      </div>
    </div>

    <div class="card">
      <h3 style="margin:0 0 12px">Group Daily Hydration &amp; Calorie Estimator</h3>
      <div class="grid-3" style="gap:12px;align-items:end">
        <label style="font-size:13px;font-weight:500">Adults
          <input type="number" id="calAdults" class="input mt-1 mono" value="2" min="0" max="50" style="font-variant-numeric:tabular-nums" />
        </label>
        <label style="font-size:13px;font-weight:500">Children
          <input type="number" id="calChildren" class="input mt-1 mono" value="1" min="0" max="50" style="font-variant-numeric:tabular-nums" />
        </label>
        <label style="font-size:13px;font-weight:500">Duration (Days)
          <input type="number" id="calDays" class="input mt-1 mono" value="3" min="1" max="365" style="font-variant-numeric:tabular-nums" />
        </label>
        <label style="font-size:13px;font-weight:500">Activity Level
          <select id="calActivity" class="select mt-1">
            <option value="rest">Shelter / Resting</option>
            <option value="mod" selected>Moderate (Camp / Walking)</option>
            <option value="heavy">Heavy Labor / Evacuation</option>
          </select>
        </label>
        <label style="font-size:13px;font-weight:500">Climate Conditions
          <select id="calClimate" class="select mt-1">
            <option value="temp" selected>Temperate (10–25°C)</option>
            <option value="hot">Hot / Arid (&gt;28°C)</option>
            <option value="cold">Cold (&lt;5°C)</option>
          </select>
        </label>
        <div id="calSummaryInline" style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt);font-variant-numeric:tabular-nums"></div>
      </div>
      <div id="calDetailOut" class="mt-2"></div>
    </div>
  `;

  function updateParkland() {
    const rawW = Math.max(1, Number(document.getElementById('medWeight').value || 70));
    const unit = document.getElementById('medWeightUnit').value;
    const kg = unit === 'lb' ? rawW * 0.453592 : rawW;
    const tbsa = Math.max(0, Math.min(100, Number(document.getElementById('medTbsaInput').value || 0)));

    const total24 = Math.round(4 * kg * tbsa);
    const first8 = Math.round(total24 / 2);
    const next16 = total24 - first8;
    const rate8 = Math.round(first8 / 8);
    const rate16 = Math.round(next16 / 16);

    document.getElementById('parklandOut').innerHTML = `
      <table class="data-table" style="font-variant-numeric:tabular-nums">
        <thead><tr><th>Phase</th><th>Volume</th><th>Hourly Rate</th></tr></thead>
        <tbody>
          <tr><td><strong>Total 24 Hours</strong></td><td class="mono"><strong>${total24.toLocaleString()} mL</strong> (${(total24 / 1000).toFixed(2)} L)</td><td class="mono muted">—</td></tr>
          <tr><td>First 8 hrs (from burn time)</td><td class="mono" style="color:var(--accent)"><strong>${first8.toLocaleString()} mL</strong></td><td class="mono"><strong>${rate8.toLocaleString()} mL/hr</strong></td></tr>
          <tr><td>Next 16 hrs</td><td class="mono">${next16.toLocaleString()} mL</td><td class="mono">${rate16.toLocaleString()} mL/hr</td></tr>
        </tbody>
      </table>
      <div class="muted mt-1" style="font-size:11.5px;line-height:1.45">
        Weight used: ${kg.toFixed(1)} kg. Field reference only — clinical resuscitation titrates to adult urine output of 0.5 mL/kg/hr (30–50 mL/hr).
      </div>
    `;
  }

  function renderBurnRegions() {
    const grid = document.getElementById('burnRegionGrid');
    grid.innerHTML = BURN_REGIONS.map((r) => {
      const active = selectedRegions.has(r.id);
      return `
        <button type="button" data-burn="${r.id}" style="text-align:left;padding:9px 11px;border-radius:8px;border:1px solid ${active ? 'var(--danger)' : 'var(--border)'};background:${active ? 'var(--danger-soft)' : 'var(--surface)'};color:var(--text);cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px">
          <span style="font-size:12.5px;font-weight:${active ? '600' : '500'}">${r.label}</span>
          <span class="mono" style="font-size:12px;font-weight:700;color:${active ? 'var(--danger)' : 'var(--text-muted)'};font-variant-numeric:tabular-nums">${r.pct}%</span>
        </button>`;
    }).join('');

    let total = 0;
    for (const r of BURN_REGIONS) {
      if (selectedRegions.has(r.id)) total += r.pct;
    }

    document.getElementById('burnTbsaVal').textContent = `${total}%`;
    document.getElementById('medTbsaInput').value = String(total);
    const badge = document.getElementById('burnSeverityBadge');
    if (total >= 20) {
      badge.innerHTML = '<span class="badge badge-critical">Major Burn (&ge;20%) — Urgent Fluid Resuscitation</span>';
    } else if (total >= 10) {
      badge.innerHTML = '<span class="badge badge-high">Moderate Burn (10–19%) — Medical Care Needed</span>';
    } else if (total > 0) {
      badge.innerHTML = '<span class="badge badge-low">Minor Area (&lt;10%) — Assess Airway/Face/Hands</span>';
    } else {
      badge.innerHTML = '<span class="muted" style="font-size:12px">Select regions above</span>';
    }

    grid.querySelectorAll('[data-burn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.burn;
        if (selectedRegions.has(id)) selectedRegions.delete(id);
        else selectedRegions.add(id);
        renderBurnRegions();
      });
    });

    updateParkland();
  }

  function updateHydrationCalories() {
    const adults = Math.max(0, Number(document.getElementById('calAdults').value || 0));
    const children = Math.max(0, Number(document.getElementById('calChildren').value || 0));
    const days = Math.max(1, Number(document.getElementById('calDays').value || 1));
    const activity = document.getElementById('calActivity').value;
    const climate = document.getElementById('calClimate').value;

    const waterActMult = activity === 'heavy' ? 1.45 : activity === 'mod' ? 1.15 : 1.0;
    const waterClimMult = climate === 'hot' ? 1.4 : climate === 'cold' ? 1.1 : 1.0;
    const dailyWaterL = (adults * 3.0 + children * 1.8) * waterActMult * waterClimMult;
    const totalWaterL = dailyWaterL * days;

    const calActBase = activity === 'heavy' ? 3000 : activity === 'mod' ? 2350 : 1900;
    const calClimMult = climate === 'cold' ? 1.15 : 1.0;
    const dailyKcal = Math.round((adults * calActBase + children * (calActBase * 0.65)) * calClimMult);
    const totalKcal = dailyKcal * days;

    document.getElementById('calSummaryInline').innerHTML = `
      <div class="stat-label">Group Size</div>
      <div class="mono" style="font-size:15px;font-weight:700">${adults + children} people · ${days} day${days === 1 ? '' : 's'}</div>
    `;

    document.getElementById('calDetailOut').innerHTML = `
      <div class="grid-2" style="gap:12px;font-variant-numeric:tabular-nums">
        <div style="padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
          <div class="stat-label">Drinking Water Requirement</div>
          <div class="stat-value mono" style="font-size:21px">${dailyWaterL.toFixed(1)} L/day <span class="muted" style="font-size:14px">(${(dailyWaterL * 0.264172).toFixed(1)} gal)</span></div>
          <div class="mono muted" style="font-size:12.5px">${days}-day total: <strong>${totalWaterL.toFixed(1)} L</strong> (${(totalWaterL * 0.264172).toFixed(1)} US gal)</div>
        </div>
        <div style="padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
          <div class="stat-label">Food Energy Requirement</div>
          <div class="stat-value mono" style="font-size:21px">${dailyKcal.toLocaleString()} kcal/day</div>
          <div class="mono muted" style="font-size:12.5px">${days}-day total: <strong>${totalKcal.toLocaleString()} kcal</strong></div>
        </div>
      </div>
    `;
  }

  document.getElementById('btnClearBurns').addEventListener('click', () => {
    selectedRegions.clear();
    renderBurnRegions();
  });
  ['medWeight', 'medWeightUnit', 'medTbsaInput'].forEach((id) =>
    document.getElementById(id).addEventListener('input', updateParkland)
  );
  ['calAdults', 'calChildren', 'calDays', 'calActivity', 'calClimate'].forEach((id) =>
    document.getElementById(id).addEventListener('input', updateHydrationCalories)
  );

  renderBurnRegions();
  updateHydrationCalories();
}

// 5. MORSE & NATO (WPM SLIDER + SVG PLAY/STOP + FULLSCREEN VISUAL FLASHER)
function renderMorseTool(pane, ctx) {
  let wpm = 13;
  let playing = false;
  let stopRequested = false;
  let activeAc = null;
  let activeOsc = null;
  let flasherOpen = false;
  let flasherAudio = true;

  pane.innerHTML = `
    <div class="grid-2" style="align-items:start">
      <div class="card">
        <h3 style="margin:0 0 10px">Morse Encoder, Audio &amp; Visual Signaler</h3>
        <label style="font-size:13px;font-weight:500">Plain Text
          <input type="text" id="morseText" class="input mt-1" value="SOS NEED HELP" />
        </label>
        <label class="mt-2" style="display:block;font-size:13px;font-weight:500">Morse Output (or paste dots/dashes to decode)
          <textarea id="morseCode" class="textarea mono mt-1" style="min-height:82px"></textarea>
        </label>

        <div class="mt-2" style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
          <div class="flex-between" style="font-size:12.5px;margin-bottom:6px">
            <span style="font-weight:600">Transmission Speed</span>
            <span id="morseWpmLabel" class="mono" style="font-variant-numeric:tabular-nums">13 WPM · 92 ms dit</span>
          </div>
          <input type="range" id="morseWpm" min="5" max="25" step="1" value="13" style="width:100%;accent-color:var(--accent)" />
        </div>

        <div class="flex-row mt-2" style="gap:8px">
          <button class="btn btn-primary" id="btnPlayMorse">${ICONS.play} <span>Play Tone</span></button>
          <button class="btn btn-danger hidden" id="btnStopMorse">${ICONS.stop} <span>Stop</span></button>
          <button class="btn" id="btnFullscreenFlash">${ICONS.maximize} <span>Fullscreen Flasher</span></button>
          <button class="btn" id="btnDecodeMorse">Decode</button>
          <button class="btn" id="btnSosPreset">SOS</button>
        </div>

        <div id="morseLight" class="mono" style="margin-top:14px;height:40px;border-radius:8px;border:1px solid var(--border);background:#121315;display:flex;align-items:center;justify-content:center;color:#8a9096;font-size:12px;font-weight:700;letter-spacing:0.08em;transition:background 0.04s">SIGNAL LAMP IDLE</div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 10px">NATO Phonetic Alphabet</h3>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;font-size:13px">
          ${NATO.map(([l, w]) => `<div style="padding:4px 6px;border-radius:6px;background:var(--surface-alt);border:1px solid var(--border)"><strong class="mono">${l}</strong> <span class="muted">—</span> ${w}</div>`).join('')}
        </div>
      </div>
    </div>

    <div id="morseFlashOverlay" class="hidden" style="position:fixed;inset:0;z-index:140;background:#0a0b0c;color:#ffffff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;transition:background 0.03s">
      <div id="morseFlashSymbol" class="mono" style="font-size:56px;font-weight:800;letter-spacing:0.12em;margin-bottom:14px">READY</div>
      <div id="morseFlashSeq" class="mono" style="font-size:18px;opacity:0.8;max-width:760px;text-align:center;word-break:break-word;margin-bottom:28px"></div>
      <div class="flex-row" style="gap:10px;background:rgba(15,17,19,0.88);padding:10px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.2)">
        <button class="btn btn-primary btn-sm" id="btnOverlayStart">${ICONS.play} Transmit</button>
        <button class="btn btn-danger btn-sm" id="btnOverlayStop">${ICONS.stop} Stop</button>
        <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:#e5e7eb;cursor:pointer;padding:0 6px">
          <input type="checkbox" id="chkOverlayAudio" checked /> Audio tone
        </label>
        <button class="btn btn-sm" id="btnOverlayClose">Close (Esc)</button>
      </div>
    </div>
  `;

  const textEl = document.getElementById('morseText');
  const codeEl = document.getElementById('morseCode');
  const wpmEl = document.getElementById('morseWpm');
  const wpmLabel = document.getElementById('morseWpmLabel');
  const btnPlay = document.getElementById('btnPlayMorse');
  const btnStop = document.getElementById('btnStopMorse');
  const lamp = document.getElementById('morseLight');
  const overlay = document.getElementById('morseFlashOverlay');
  const overlaySymbol = document.getElementById('morseFlashSymbol');
  const overlaySeq = document.getElementById('morseFlashSeq');

  const encode = () => {
    codeEl.value = textEl.value
      .toUpperCase()
      .split('')
      .map((ch) => MORSE[ch] || '')
      .filter(Boolean)
      .join(' ');
    if (overlaySeq) overlaySeq.textContent = codeEl.value;
  };
  textEl.addEventListener('input', encode);
  encode();

  const updateWpm = () => {
    wpm = Number(wpmEl.value || 13);
    const unit = Math.round(1200 / wpm);
    wpmLabel.textContent = `${wpm} WPM · ${unit} ms dit`;
  };
  wpmEl.addEventListener('input', updateWpm);
  updateWpm();

  function stopSignal() {
    stopRequested = true;
    playing = false;
    if (activeOsc) {
      try {
        activeOsc.stop();
      } catch {
        // ignore
      }
      activeOsc = null;
    }
    if (activeAc) {
      try {
        activeAc.close();
      } catch {
        // ignore
      }
      activeAc = null;
    }
    btnPlay.classList.remove('hidden');
    btnStop.classList.add('hidden');
    lamp.style.background = '#121315';
    lamp.style.color = '#8a9096';
    lamp.textContent = 'SIGNAL LAMP IDLE';
    if (overlay) {
      overlay.style.background = '#0a0b0c';
      overlay.style.color = '#ffffff';
    }
    if (overlaySymbol) overlaySymbol.textContent = 'IDLE';
  }

  async function transmit({ withAudio = true, fullscreen = false } = {}) {
    const code = codeEl.value.trim();
    if (!code) return ctx.toast('Enter text or Morse code to transmit');
    if (playing) stopSignal();

    playing = true;
    stopRequested = false;
    btnPlay.classList.add('hidden');
    btnStop.classList.remove('hidden');

    const unit = Math.round(1200 / wpm);
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (withAudio && AudioCtx) {
      activeAc = new AudioCtx();
    }

    if (overlaySeq) overlaySeq.textContent = code;
    if (!fullscreen) ctx.toast(`Transmitting Morse at ${wpm} WPM`);

    for (const ch of code) {
      if (stopRequested) break;
      if (ch === '.' || ch === '-') {
        const dur = ch === '.' ? unit : unit * 3;
        if (withAudio && activeAc) {
          const osc = activeAc.createOscillator();
          const gain = activeAc.createGain();
          osc.frequency.value = 680;
          gain.gain.value = 0.22;
          osc.connect(gain);
          gain.connect(activeAc.destination);
          osc.start();
          activeOsc = osc;
        }
        lamp.style.background = '#f5f5f4';
        lamp.style.color = '#0a0b0c';
        lamp.textContent = ch === '.' ? 'DIT (.)' : 'DAH (-)';
        if (fullscreen && overlay) {
          overlay.style.background = '#ffffff';
          overlay.style.color = '#0a0b0c';
          overlaySymbol.textContent = ch === '.' ? 'DIT' : 'DAH';
        }
        await sleep(dur);
        if (activeOsc) {
          try {
            activeOsc.stop();
          } catch {
            // ignore
          }
          activeOsc = null;
        }
        lamp.style.background = '#121315';
        lamp.style.color = '#8a9096';
        if (fullscreen && overlay) {
          overlay.style.background = '#0a0b0c';
          overlay.style.color = '#ffffff';
        }
        if (stopRequested) break;
        await sleep(unit);
      } else if (ch === ' ') {
        await sleep(unit * 2);
      } else if (ch === '/') {
        await sleep(unit * 4);
      }
    }

    stopSignal();
  }

  document.getElementById('btnSosPreset').addEventListener('click', () => {
    textEl.value = 'SOS';
    encode();
  });

  document.getElementById('btnDecodeMorse').addEventListener('click', () => {
    textEl.value = codeEl.value
      .trim()
      .split(/\s+/)
      .map((sym) => MORSE_REV[sym] || '')
      .join('');
  });

  btnPlay.addEventListener('click', () => transmit({ withAudio: true, fullscreen: false }));
  btnStop.addEventListener('click', stopSignal);

  document.getElementById('btnFullscreenFlash').addEventListener('click', () => {
    flasherOpen = true;
    overlaySeq.textContent = codeEl.value.trim();
    overlaySymbol.textContent = 'READY';
    overlay.classList.remove('hidden');
  });

  document.getElementById('chkOverlayAudio').addEventListener('change', (e) => {
    flasherAudio = e.target.checked;
  });

  document.getElementById('btnOverlayStart').addEventListener('click', () => {
    transmit({ withAudio: flasherAudio, fullscreen: true });
  });

  document.getElementById('btnOverlayStop').addEventListener('click', stopSignal);

  const closeOverlay = () => {
    stopSignal();
    flasherOpen = false;
    overlay.classList.add('hidden');
  };
  document.getElementById('btnOverlayClose').addEventListener('click', closeOverlay);

  const onEsc = (e) => {
    if (e.key === 'Escape' && flasherOpen) closeOverlay();
  };
  document.addEventListener('keydown', onEsc);

  return () => {
    stopSignal();
    document.removeEventListener('keydown', onEsc);
  };
}

// 6. RADIO FREQUENCIES (LIVE FILTER + BAND PILLS)
function renderRadioRef(pane, ctx) {
  let radioQuery = '';
  let radioCat = 'All';
  const cats = ['All', ...new Set(RADIO_FREQS.map((r) => r.cat))];

  pane.innerHTML = `
    <div class="card">
      <div class="flex-between mb-2">
        <h3 style="margin:0">Emergency &amp; Off-Grid Radio Directory</h3>
        <span id="radioCount" class="mono muted" style="font-size:12.5px;font-variant-numeric:tabular-nums"></span>
      </div>
      <div style="position:relative;margin-bottom:10px">
        <span style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--text-muted);display:inline-flex;pointer-events:none">${ICONS.search}</span>
        <input type="search" id="radioFilterInput" class="input" style="padding-left:34px" placeholder="Filter by service, band, frequency (e.g. NOAA, 146.520, GMRS, marine, VHF)..." />
      </div>
      <div class="pill-row" id="radioCatPills" style="margin-bottom:12px">
        ${cats.map((c) => `<button class="pill ${c === radioCat ? 'active' : ''}" data-rcat="${ctx.escapeHtml(c)}">${ctx.escapeHtml(c)}</button>`).join('')}
      </div>
      <div style="overflow-x:auto">
        <table class="data-table">
          <thead><tr><th>Service</th><th>Band / Channel</th><th>Frequency</th><th>Use</th></tr></thead>
          <tbody id="radioTbody"></tbody>
        </table>
      </div>
    </div>
  `;

  const renderRows = () => {
    const q = radioQuery.trim().toLowerCase();
    const list = RADIO_FREQS.filter((r) => {
      if (radioCat !== 'All' && r.cat !== radioCat) return false;
      if (!q) return true;
      return (
        r.service.toLowerCase().includes(q) ||
        r.channel.toLowerCase().includes(q) ||
        r.freq.toLowerCase().includes(q) ||
        r.use.toLowerCase().includes(q) ||
        r.cat.toLowerCase().includes(q)
      );
    });
    document.getElementById('radioCount').textContent = `${list.length} of ${RADIO_FREQS.length} channels`;
    const tbody = document.getElementById('radioTbody');
    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="muted">No frequencies matching "${ctx.escapeHtml(radioQuery)}".</td></tr>`;
      return;
    }
    tbody.innerHTML = list
      .map(
        (r) => `
        <tr>
          <td><strong>${ctx.escapeHtml(r.service)}</strong></td>
          <td>${ctx.escapeHtml(r.channel)}</td>
          <td class="mono" style="white-space:nowrap;font-variant-numeric:tabular-nums">${ctx.escapeHtml(r.freq)}</td>
          <td>${ctx.escapeHtml(r.use)}</td>
        </tr>`
      )
      .join('');
  };

  document.getElementById('radioFilterInput').addEventListener('input', (e) => {
    radioQuery = e.target.value;
    renderRows();
  });
  document.getElementById('radioCatPills').querySelectorAll('[data-rcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      radioCat = btn.dataset.rcat;
      document.getElementById('radioCatPills').querySelectorAll('[data-rcat]').forEach((b) => {
        b.classList.toggle('active', b.dataset.rcat === radioCat);
      });
      renderRows();
    });
  });

  renderRows();
}

// 7. 72H CHECKLIST & LOGBOOK (PER-ITEM DELETE, PROGRESS BAR, EXPORT .MD)
function renderChecklist(pane, ctx, list, scratch, onListChange, onScratchChange) {
  pane.innerHTML = `
    <div class="grid-2" style="align-items:start">
      <div class="card">
        <div class="flex-between" style="margin-bottom:8px">
          <h3 style="margin:0">72-Hour Readiness Checklist</h3>
          <span class="badge badge-low mono" id="chkCount" style="font-variant-numeric:tabular-nums"></span>
        </div>
        <div style="height:6px;background:var(--surface-alt);border:1px solid var(--border);border-radius:999px;overflow:hidden;margin-bottom:14px">
          <div id="chkProgressFill" style="height:100%;width:0%;background:var(--accent);transition:width 0.2s"></div>
        </div>
        <div id="chkItems" style="display:flex;flex-direction:column;gap:7px"></div>
        <div class="flex-row mt-2">
          <input type="text" id="newChkInput" class="input" style="flex:1" placeholder="Add supply item..." />
          <button class="btn btn-primary" id="btnAddChk">Add</button>
        </div>
      </div>

      <div class="card">
        <div class="flex-between mb-2">
          <h3 style="margin:0">Offline Field Scratchpad</h3>
          <div class="flex-row" style="gap:6px">
            <button class="btn btn-sm" id="btnExportScratch">${ICONS.download} Export .md</button>
            <button class="btn btn-primary btn-sm" id="btnSaveScratch">${ICONS.save} Save Locally</button>
          </div>
        </div>
        <textarea id="scratchArea" class="textarea mono" style="min-height:330px;font-size:13px">${ctx.escapeHtml(scratch)}</textarea>
      </div>
    </div>
  `;

  const saveList = async () => {
    onListChange(list);
    await ctx.api('/api/kv/prep_checklist', { method: 'POST', body: JSON.stringify({ value: list }) });
  };

  const drawList = () => {
    const done = list.filter((x) => x.done).length;
    const pct = list.length ? Math.round((done / list.length) * 100) : 0;
    document.getElementById('chkCount').textContent = `${done} / ${list.length} READY (${pct}%)`;
    document.getElementById('chkProgressFill').style.width = `${pct}%`;

    const container = document.getElementById('chkItems');
    if (list.length === 0) {
      container.innerHTML = '<div class="muted" style="font-size:13px;padding:8px 0">No checklist items. Add items below.</div>';
      return;
    }

    container.innerHTML = list
      .map(
        (it, i) => `
      <div style="display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:var(--surface);${it.done ? 'opacity:0.65' : ''}">
        <label style="display:flex;align-items:center;gap:10px;flex:1;cursor:pointer;min-width:0">
          <input type="checkbox" data-chk="${i}" ${it.done ? 'checked' : ''} />
          <span style="font-size:13.5px;${it.done ? 'text-decoration:line-through' : ''}">${ctx.escapeHtml(it.text)}</span>
        </label>
        <button class="btn btn-sm" data-del-chk="${i}" title="Remove item" style="padding:4px 6px;color:var(--text-muted)">${ICONS.trash}</button>
      </div>`
      )
      .join('');

    container.querySelectorAll('[data-chk]').forEach((cb) => {
      cb.addEventListener('change', async () => {
        list[Number(cb.dataset.chk)].done = cb.checked;
        drawList();
        await saveList();
      });
    });

    container.querySelectorAll('[data-del-chk]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        list.splice(Number(btn.dataset.delChk), 1);
        drawList();
        await saveList();
      });
    });
  };
  drawList();

  const addItem = async () => {
    const inp = document.getElementById('newChkInput');
    const txt = inp.value.trim();
    if (!txt) return;
    list.push({ id: `c-${Date.now()}`, text: txt, done: false });
    inp.value = '';
    drawList();
    await saveList();
  };

  document.getElementById('btnAddChk').addEventListener('click', addItem);
  document.getElementById('newChkInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addItem();
  });

  document.getElementById('btnSaveScratch').addEventListener('click', async () => {
    const val = document.getElementById('scratchArea').value;
    onScratchChange(val);
    await ctx.api('/api/kv/scratchpad', { method: 'POST', body: JSON.stringify({ value: val }) });
    ctx.toast('Field logbook saved to local SQLite database');
  });

  document.getElementById('btnExportScratch').addEventListener('click', () => {
    const val = document.getElementById('scratchArea').value;
    const today = new Date().toISOString().slice(0, 10);
    const blob = new Blob([val], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `offline-field-log-${today}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    ctx.toast(`Exported offline-field-log-${today}.md`);
  });
}
