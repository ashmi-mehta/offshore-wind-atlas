const $ = selector => document.querySelector(selector);
const percent = value => value === null ? '—' : (value*100).toFixed(1)+'%';
const date = d => new Date(Date.UTC(2024,4,d+1)).toLocaleDateString('en-US',
  {month:'short',day:'numeric',timeZone:'UTC'});
let period = 0, selected, rows;
const place = (lon,lat) => [(lon+79.2)*50, (44.65-lat)*65];
const offset = {44065:[-16,-22],44025:[13,26],44008:[14,-9]};
function color(rate) {
  const t = Math.min(2,rate*4);
  const colors = [[105,142,172],[73,227,191],[245,239,128]];
  const i = t>=1 ? 1 : 0;
  return 'rgb('+colors[i].map((v,j)=>Math.round(v+(colors[i+1][j]-v)*(t-i))).join(',')+')';
}

function drawMap() {
  const background = `
  <defs>
    <pattern id="mesh" width="100" height="130" x="60" y="42.25" patternUnits="userSpaceOnUse">
      <path d="M0 130V0H100" stroke="#a2e9eb" opacity=".22" fill="none"/>
    </pattern>
    <radialGradient id="sea"><stop stop-color="#1b5866"/><stop offset="1" stop-color="#103b46"/></radialGradient>
  </defs>
  <rect width="700" height="600" fill="url(#sea)"/>
  <path fill="#d8e5d9" fill-rule="evenodd" stroke="#97b9ae" stroke-width="1" d="${coast}"/>
  <rect width="700" height="600" fill="url(#mesh)"/>
  <g fill="#4e7068" letter-spacing="3" font-size="14">
    <text x="85" y="170">NEW YORK</text><text x="34" y="305">PENNSYLVANIA</text>
    <text x="30" y="452">VIRGINIA</text><text x="402" y="43">MAINE</text>
  </g>
  <g fill="#a1cccf" text-anchor="middle" letter-spacing="5" font-size="15">
    <text x="445" y="418">ATLANTIC</text><text x="445" y="443">OCEAN</text>
  </g>
  <path d="M591 91l10-36 10 36-10-8z" fill="#fff"/><text x="601" y="47" text-anchor="middle" fill="white">N</text>`;
  $('#map').innerHTML = background + rows.map(s=>{
    const [x,y] = place(s.lon,s.lat), active = s.id===selected;
    const [dx,dy] = offset[s.id] || [17,5];
    return `<g role="button" tabindex="0" aria-label="${s.name}, ${percent(s.rate)}" aria-pressed="${active}" transform="translate(${x},${y})" data-id="${s.id}">
      ${active ? '<circle r="23" stroke="white" fill="white" fill-opacity=".14" stroke-opacity=".7"/>' : ''}
      <circle r="${active?12:9}" fill="${color(s.rate)}" stroke="#102e3c" stroke-width="2"/>
      <text x="${dx}" y="${dy}" text-anchor="${dx<0?'end':'start'}" stroke="#113e49" stroke-width="4" stroke-linejoin="round" paint-order="stroke" fill="white" font-weight="600">${s.name}</text>
    </g>`;
  }).join('');
}

function detail(s) {
  $('#station').textContent = s.name+' · '+s.id;
  $('#source').href = 'https://www.ndbc.noaa.gov/station_page.php?station='+s.id;
  const stats = [['Match rate',percent(s.rate)],['Wind mean',s.wind.toFixed(1)+' m/s'],
    ['Wave mean',s.wave.toFixed(2)+' m'],['Matches / pairs',s.matches+' / '+s.n]];
  $('#stats').innerHTML = stats.map(([key,value])=>`<div><span class="label">${key}</span><b>${value}</b></div>`).join('');
  $('#hover').textContent = 'Select a bar for daily counts';
  $('#plot').innerHTML = s.days.map(d=>{
    const label = date(d.day)+' · '+percent(d.rate)+' · '+d.hits+' of '+d.count;
    return `<span tabindex="0" aria-label="${label}"><b style="height:${100*d.rate}%"></b></span>`;
  }).join('');
  $('#dates').innerHTML = [0,.25,.5,.75,1].map(t=>'<span>'+date(s.days[Math.round((s.days.length-1)*t)].day)+'</span>').join('');
}
function render() {
  const wind = Number($('#wind').value), wave = Number($('#wave').value);
  $('#speed').textContent = wind.toFixed(1)+' m/s';
  $('#height').textContent = wave.toFixed(2)+' m';
  for (const b of document.querySelectorAll('[data-month]')) b.setAttribute('aria-pressed', Number(b.dataset.month)===period);
  rows = rank(stations,period,wind,wave);
  selected ??= rows[0].id;
  const scale = rows[0].rate || 1;
  $('#ranks').innerHTML = rows.map((s,i)=>`<button data-id="${s.id}" aria-pressed="${s.id===selected}">
    <small>${i+1}</small><span>${s.name}</span><i><b style="width:${100*s.rate/scale}%"></b></i><strong>${percent(s.rate)}</strong></button>`).join('');
  drawMap();
  detail(rows.find(s=>s.id===selected));
}
function select(e) {
  const item = e.target.closest('[data-id]');
  if (!item) return;
  selected = item.dataset.id;
  render();
  e.currentTarget.querySelector('[data-id="'+selected+'"]').focus({preventScroll:true});
}
$('#map').onclick = $('#ranks').onclick = select;
$('#map').onkeydown = e => {
  if (['Enter',' '].includes(e.key)) { e.preventDefault(); select(e); }
};
$('#plot').onpointerover = $('#plot').onfocusin = e => {
  const bar = e.target.closest('span');
  if (bar) $('#hover').textContent = bar.getAttribute('aria-label');
};
$('#wind').oninput = $('#wave').oninput = render;
$('#period').onclick = e => {
  if (e.target.dataset.month) { period = Number(e.target.dataset.month); render(); }
};
$('#reset').onclick = () => {
  $('#wind').value=6; $('#wave').value=1.5; period=0; selected=null; render();
};
$('#about').onclick = () => $('dialog').showModal();
$('#save').onclick = () => {
  const csv = ['buoy_id,name,period_2024,min_wind_ms,max_wave_m,matches,valid_pairs,match_pct,mean_wind_ms,mean_wave_m',
    ...rows.map(s=>[s.id,s.name,['May-Jul','May','Jun','Jul'][period],$('#wind').value,$('#wave').value,
      s.matches,s.n,(100*s.rate).toFixed(3),s.wind.toFixed(3),s.wave.toFixed(3)].join(','))];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv.join('\n')],{type:'text/csv'}));
  a.download='offshore-conditions.csv'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
render();
