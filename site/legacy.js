// Only add tab stops when a formula or table genuinely scrolls. Recheck
// after typesetting, opening a proof, or changing the viewport.
(() => {
  const panes = [
    ...document.querySelectorAll('.eq,.table-wrap,.math-display,.formula,.chartbox .cs,.tbl-wrap'),
  ].filter((node) => !node.hasAttribute('tabindex'));
  function sync() {
    for (const el of panes) {
      const overflow = el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1;
      if (overflow && /auto|scroll/.test(getComputedStyle(el).overflowX)) el.tabIndex = 0;
      else el.removeAttribute('tabindex');
    }
  }
  let task;
  const schedule = () => {
    cancelAnimationFrame(task);
    task = requestAnimationFrame(sync);
  };
  sync();
  window.addEventListener('load', schedule);
  document.fonts.ready.then(schedule);
  document.addEventListener('toggle', schedule, true);
  window.addEventListener('resize', schedule);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(schedule);
    for (const el of panes) observer.observe(el);
  }
})();
