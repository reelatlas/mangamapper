(() => {
// Presses each call's filter and each card's button once, and counts what is drawn against the data. Ends with PROBE ok.
try {
  const drawn = () => document.querySelectorAll('#rows tbody tr').length;
  console.log('start |', $('sum').textContent, '|', $('tally').textContent, '|', drawn(), 'rows in', document.querySelectorAll('#rows .list').length, 'groups');
  if (drawn() !== DATA.rows.length) throw new Error('rows drawn ' + drawn() + ', in the data ' + DATA.rows.length);
  let total = 0;
  for (const c of DATA.calls) {
    const want = DATA.rows.filter((r) => r.call === c[0]).length;
    const b = $('filter').querySelector('[data-call="' + c[0] + '"]');
    if (!want) { if (b) throw new Error(c[0] + ': a filter with no rows'); continue; }
    b.click();
    if (drawn() !== want) throw new Error(c[0] + ': drawn ' + drawn() + ', in the data ' + want);
    total += drawn();
  }
  const none = DATA.rows.filter((r) => !r.call).length;
  if (total + none !== DATA.rows.length) throw new Error('the calls hold ' + total + ' rows and ' + none + ' have no call, the data holds ' + DATA.rows.length);
  $('filter').querySelector('[data-call="all"]').click();
  const cards = $('calls').querySelectorAll('.list').length;
  if (cards !== DATA.calls.length) throw new Error('cards drawn ' + cards + ', in the data ' + DATA.calls.length);
  for (const c of DATA.calls) {
    const parts = document.getElementById(c[0]).querySelectorAll('dt').length;
    if (parts < 6) throw new Error(c[0] + ': a card with ' + parts + ' parts');
  }
  const show = $('calls').querySelector('[data-show="W1"]');
  show.click();
  if (drawn() !== DATA.rows.filter((r) => r.call === 'W1').length) throw new Error('the card button of W1 did not filter the rows');
  $('filter').querySelector('[data-call="all"]').click();
  const stays = DATA.rows.filter((r) => r.now === r.after).length;
  const cont = $('cont').querySelectorAll('tbody tr').length, fw = $('foodwars').querySelectorAll('tbody tr').length, drafts = $('drafts').querySelectorAll('tbody tr').length;
  if (cont !== DATA.cont.length + 1 || fw !== DATA.foodwars.length || drafts !== DATA.drafts.length) throw new Error('a table is short: cases ' + cont + ', Food Wars ' + fw + ', drafts ' + drafts);
  const points = DATA.cont.reduce((a, c) => a + c.n, 0);
  if (points + DATA.no_point !== DATA.positions) throw new Error('the cases hold ' + points + ' points and ' + DATA.no_point + ' have none, the data holds ' + DATA.positions);
  console.log('cards', cards, '| rows under a call', total, '| rows with no call', none, '| label stays', stays, 'changes', DATA.rows.length - stays, '| continue cases', cont, 'over', points, 'points | drafts', drafts);
  console.log('PROBE ok');
} catch (e) { console.log('PROBE-ERR', e.stack); }
})();
