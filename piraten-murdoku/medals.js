// Each board size keeps its own count and fastest finish in this browser.
const medals = (() => {
  const key = 'piraten-murdoku.medals.v1';
  const goldMinutes = {8:5, 9:6, 10:8, 11:10, 12:12, 13:14, 14:16, 15:19, 16:22};
  const names = ['Nog geen medaille','Brons','Zilver','Goud'];
  const levels = [1,2,3];
  const limit = (size,level) => 60 * (goldMinutes[size] + 2*(3-level));
  const speed = (size,time) => [3,2,1].find(level => time <= limit(size,level)) || 0;
  const format = seconds => Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  const byId = id => document.getElementById(id);
  let saved = true;
  let records = {};
  let boardSize, started, timer, finished, result;

  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(key)) || {};
      for (const n of sizes) {
        const entry = data[n];
        if (!Number.isSafeInteger(entry?.count) || entry.count < 0) continue;
        if (entry.count && (!Number.isSafeInteger(entry.best) || entry.best < 1)) continue;
        // Versions 6 and 7 only counted completions.
        const played = Number.isSafeInteger(entry.played) ? Math.max(entry.played,entry.count) : entry.count;
        records[n] = {count:entry.count, best:entry.count ? entry.best : null, played};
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

  function save() {
    try {
      localStorage.setItem(key,JSON.stringify(records));
      saved = true;
    } catch { saved = false; }
  }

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
    result = null;
    delete byId('goal').dataset.level;
    tick();
  }

  function begin() {
    if (started !== null || finished) return;
    if (saved) read();
    const entry = records[boardSize] ??= {count:0,best:null,played:0};
    entry.played++;
    save();
    started = performance.now();
    timer = setInterval(tick,250);
  }

  function finish() {
    if (finished || started === null) return '';
    finished = true;
    clearInterval(timer);
    const time = Math.max(1,tick());
    if (saved) read();
    const previous = records[boardSize] || {count:0,played:1};
    const count = previous.count+1;
    const best = Math.min(previous.best ?? Infinity,time);
    const played = Math.max(count,previous.played);
    records[boardSize] = {count,best,played};
    result = {time:format(time),played};
    save();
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
        <td><span>${medal(count ? speed(n,best) : 0)}${count ? format(best) : '–'}</span></td>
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
      <p>De klok loopt vanaf ‘Start puzzel’ tot je de schatdief vindt. Ook als je langer puzzelt, telt je oplossing mee.</p>
      <small>${saved ? 'Bewaard in deze browser op dit apparaat.' : 'Je browser kan de medailles niet bewaren.'}</small>
    </section>`;
  }
  return {
    reset,begin,finish,overview,
    get result(){ return result; },
    get running(){ return started !== null && !finished; }
  };
})();
