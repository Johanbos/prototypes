// Each board size keeps its own count and fastest finish in this browser.
const medals = (() => {
  const key = 'zebra-murdoku.medals.v1';
  const goldMinutes = {4:1, 6:3, 8:5, 10:8, 12:12};
  const names = ['Nog geen medaille','Brons','Zilver','Goud'];
  const levels = [1,2,3];
  const limit = (size,level) => 60 * (goldMinutes[size] + 2*(3-level));
  const speed = (size,time) => [3,2,1].find(level => time <= limit(size,level)) || 0;
  const format = seconds => Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  const byId = id => document.getElementById(id);
  let saved = true;
  let records = {};
  let boardSize, started, timer, finished;

  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(key)) || {};
      for (const n of sizes) {
        const entry = data[n];
        if (Number.isSafeInteger(entry?.count) && entry.count > 0 &&
            Number.isSafeInteger(entry.best) && entry.best > 0) {
          records[n] = {count:entry.count, best:entry.best};
        }
      }
    } catch { saved = false; }
  }
  read();
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) {
      records = {};
      read();
    }
  });

  function medal(level) {
    return `<svg class="medal level-${level}" role="img" aria-label="${names[level]}"><title>${names[level]}</title><use href="#medal"/></svg>`;
  }

  function tick() {
    const elapsed = started === null ? 0 : Math.ceil((performance.now()-started)/1000);
    const level = speed(boardSize,elapsed);
    byId('elapsed').textContent = format(elapsed);
    const goal = byId('goal');
    if (goal.dataset.level !== String(level)) {
      goal.dataset.level = level;
      goal.innerHTML = level ? medal(level)+format(limit(boardSize,level)) : 'Speel door!';
    }
    return elapsed;
  }

  function reset(size) {
    clearInterval(timer);
    boardSize = size;
    started = null;
    finished = false;
    delete byId('goal').dataset.level;
    tick();
  }

  function begin() {
    if (started !== null || finished) return;
    started = performance.now();
    timer = setInterval(tick,250);
  }

  function finish() {
    if (finished || started === null) return '';
    finished = true;
    clearInterval(timer);
    const time = Math.max(1,tick());
    if (saved) read();
    const previous = records[boardSize] || {count:0,best:Infinity};
    const count = previous.count+1;
    const best = Math.min(previous.best,time);
    records[boardSize] = {count,best};
    try {
      localStorage.setItem(key,JSON.stringify(records));
      saved = true;
    } catch { saved = false; }
    const rank = speed(boardSize,time);
    const progress = Math.min(3,count);
    const record = previous.count > 0 && time < previous.best;
    return `<div class="result">
      <div>${medal(progress)}<strong>${names[progress]}</strong>${count}× opgelost</div>
      <div>${medal(rank)}<strong>${rank ? names[rank] : 'Tijd'}</strong>${format(time)}</div>
    </div>
    ${record ? '<p class="record">Nieuwe persoonlijke toptijd!</p>' : ''}
    ${saved ? '' : '<p>Je browser kon je medailles niet bewaren.</p>'}`;
  }

  function overview() {
    const total = sizes.reduce((sum,n) => sum+(records[n]?.count || 0),0);
    const rows = sizes.map(n => {
      const {count,best} = records[n] || {count:0,best:Infinity};
      return `<tr${boardSize===n ? ' class="current"' : ''}>
        <th scope="row">${n}×${n}</th>
        <td><span>${medal(Math.min(count,3))}${count}×</span></td>
        <td><span>${medal(speed(n,best))}${count ? format(best) : '–'}</span></td>
      </tr>`;
    }).join('');
    return `<section class="collection">
      <p class="total">${total} ${total===1?'puzzel':'puzzels'} opgelost</p>
      <table aria-label="Mijn medailles per bord">
        <thead><tr><th>Bord</th><th>Opgelost</th><th>Beste tijd</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <h3>Zo verdien je medailles</h3>
      <table class="limits" aria-label="Aantal oplossingen en tijdslimieten">
        <thead><tr><th>Doel</th>${levels.map(l=>`<th>${medal(l)}${names[l]}</th>`).join('')}</tr></thead>
        <tbody>
          <tr><th scope="row">Aantal</th><td>1×</td><td>2×</td><td>3×</td></tr>
          ${sizes.map(n=>`<tr${boardSize===n ? ' class="current"' : ''}><th scope="row">${n}×${n}</th>${levels.map(l=>`<td>${format(limit(n,l))}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
      <p>De klok loopt vanaf ‘Start puzzel’ tot je de snoeper vindt. Ook als je langer puzzelt, telt je oplossing mee.</p>
      <small>${saved ? 'Bewaard in deze browser op dit apparaat.' : 'Je browser kan de medailles niet bewaren.'}</small>
    </section>`;
  }
  return {reset,begin,finish,overview, get running(){ return started !== null && !finished; }};
})();
