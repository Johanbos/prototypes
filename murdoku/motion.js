// Use individual transform properties to preserve the artwork's original tilt.
const idleMotion = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const popup = document.getElementById('popup');
  const played = new WeakSet();
  let last, active, timer;

  const motions = {
    gift: {rotate: ['0deg','-6deg','6deg','-4deg','3deg','0deg'], translate: ['0 0','0 -4%','0 0']},
    stone: {rotate: ['0deg','-3deg','2deg','-1deg','0deg'], translate: ['0 0','-2% 0','2% 0','0 0']},
    umbrella: {rotate: ['0deg','-10deg','3deg','0deg'], translate: ['0 0','0 -4%','0 0']},
    tree: {rotate: ['0deg','4deg','-3deg','0deg']},
    flowers: {rotate: ['0deg','-7deg','6deg','-2deg','0deg']},
    cactus: {rotate: ['0deg','-5deg','4deg','0deg']},
    water: {scale: ['1','1.07 .94','.98 1.03','1']},
    cookie: {rotate: ['0deg','10deg','-6deg','0deg'], scale: ['1','1.06','1']},
    tent: {scale: ['1','1.04 .95','.98 1.04','1']},
    ball: {translate: ['0 0','0 3%','0 -9%','0 3%','0 -3%','0 0'],
           scale: ['1','1.06 .93','1','1.03 .96','1','1']},
    kite: {translate: ['0 0','4% -6%','-3% -2%','0 0'], rotate: ['0deg','7deg','-4deg','0deg']},
    banana: {rotate: ['0deg','-9deg','5deg','0deg']},
    apple: {translate: ['0 0','-4% 0','3% 0','0 0'], rotate: ['0deg','-7deg','5deg','0deg']},
    detective: {rotate: ['0deg','-6deg','-6deg','0deg'], scale: ['1','1.05','1']},
    leaves: {scale: ['1','1.025 .97','1']},
    rays: {scale: ['1','1.15','.96','1']}
  };
  const zebraMoves = [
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
      '.tile svg, .card .portrait svg, .mascot, .bottom, h1 svg'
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
        (el.matches('.mascot') ? 'detective' : el.matches('.bottom') ? 'leaves' : el.matches('h1 svg') ? 'rays' : 'zebra');
      const frames = motions[name] || zebraMoves[Math.floor(Math.random()*zebraMoves.length)];
      active = el.animate({...frames, easing:'ease-in-out'}, {
        duration: name === 'leaves' ? 1200 : 850, id:'idle'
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
