(() => {
// Presses each call's filter once and counts what is drawn against the data. Ends with PROBE ok.
try {
  const drawn = () => document.querySelectorAll('#rows tbody tr').length;
  console.log('start |', $('sum').textContent, '|', $('tally').textContent, '|', drawn(), 'rows in', document.querySelectorAll('#rows .list').length, 'groups');
  if (drawn() !== DATA.rows.length) throw new Error('rows drawn ' + drawn() + ', in the data ' + DATA.rows.length);
  let total = 0;
  for (const c of DATA.calls) {
    $('filter').querySelector('[data-call="' + c[0] + '"]').click();
    const want = DATA.rows.filter((r) => r.call === c[0]).length;
    if (drawn() !== want) throw new Error(c[0] + ': drawn ' + drawn() + ', in the data ' + want);
    total += drawn();
  }
  const none = DATA.rows.filter((r) => !r.call).length;
  if (total + none !== DATA.rows.length) throw new Error('the calls hold ' + total + ' rows and ' + none + ' have no call, the data holds ' + DATA.rows.length);
  $('filter').querySelector('[data-call="all"]').click();
  const calls = $('calls').querySelectorAll('.row').length;
  if (calls !== DATA.calls.length) throw new Error('calls drawn ' + calls + ', in the data ' + DATA.calls.length);
  console.log('calls', calls, '| rows under a call', total, '| rows with no call', none, '|', $('back').textContent);
  console.log('PROBE ok');
} catch (e) { console.log('PROBE-ERR', e.stack); }
})();
