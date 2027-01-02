// Use individual transform properties to preserve the artwork's original tilt.
const idleMotion = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const popup = document.getElementById('popup');
  const played = new WeakSet();
  let last, active, timer;

  const motions = {
    palm: {rotate: ['0deg','4deg','-3deg','0deg']},
    compass: {rotate: ['0deg','-12deg','8deg','0deg']},
    crab: {translate: ['0 0','-4% 0','3% 0','0 0']},
    chest: {rotate: ['0deg','10deg','-6deg','0deg'], scale: ['1','1.06','1']},
    mascot: {rotate: ['0deg','-6deg','-6deg','0deg'], scale: ['1','1.05','1']}
  };
  const pirateMoves = [
    {rotate: ['0deg','-8deg','-8deg','0deg']},
    {rotate: ['0deg','7deg','-3deg','0deg']},
    {translate: ['0 0','0 4%','0 -3%','0 0'], rotate: ['0deg','-3deg','0deg']}
  ];

  function visible(element) {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 &&
      rect.top + rect.height/2 > 0 && rect.top + rect.height/2 < innerHeight &&
      rect.left + rect.width/2 > 0 && rect.left + rect.width/2 < innerWidth;
  }

  function play() {
    if (reduced.matches || document.hidden || popup.open) return;
    const visibleArt = [...document.querySelectorAll(
      '.tile .art, .card .portrait, .mascot'
    )].filter(visible);
    // Give each visible illustration a turn, even when the board changes.
    let pool = visibleArt.filter(el => !played.has(el));
    if (!pool.length) {
      visibleArt.forEach(el => played.delete(el));
      pool = visibleArt.filter(el => el !== last);
    }
    const el = pool[Math.floor(Math.random()*pool.length)];
    if (el) {
      played.add(el);
      last = el;
      const name = el.closest('[data-prop]')?.dataset.prop ||
        (el.matches('.mascot') ? 'mascot' : 'pirate');
      const frames = motions[name] || pirateMoves[Math.floor(Math.random()*pirateMoves.length)];
      active = el.animate({...frames, easing:'ease-in-out'}, {
        duration: 850, id:'idle'
      });
    }
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    if (!reduced.matches && !document.hidden && !popup.open) {
      timer = setTimeout(play, 2700 + Math.random()*1000);
    }
  }

  function reset() {
    active?.cancel();
    schedule();
  }
  reduced.addEventListener('change', reset);
  document.addEventListener('visibilitychange', reset);
  popup.addEventListener('close', reset);
  schedule();
  return {reset};
})();
