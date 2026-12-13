(() => {
// Presses each filter and the rows switch once and prints what the page shows. Ends with PROBE ok.
try {
  const drawn = () => document.querySelectorAll('#map tbody tr').length;
  const count = () => document.querySelectorAll('#map .list').length + ' lists, ' + drawn() + ' labels';
  console.log('start |', $('sum').textContent, '|', $('who').textContent, '|', count());
  if (drawn() !== DATA.rows.length) throw new Error('labels drawn ' + drawn() + ', in the data ' + DATA.rows.length);
  let total = 0;
  for (const b of [...$('filter').querySelectorAll('button')]) {
    $('filter').querySelector('[data-show="' + b.dataset.show + '"]').click();
    console.log(b.dataset.show, '|', count());
    if (b.dataset.show !== 'all') total += drawn();
  }
  if (total !== DATA.rows.length) throw new Error('the sections add up to ' + total + ', the data holds ' + DATA.rows.length);
  $('filter').querySelector('[data-show="all"]').click();
  $('rows').querySelector('[data-rows="changes"]').click();
  const want = DATA.rows.filter((r) => r.change !== 'same' && r.change !== 'kept').length;
  console.log('only changes |', count());
  if (drawn() !== want) throw new Error('changes drawn ' + drawn() + ', in the data ' + want);
  $('rows').querySelector('[data-rows="all"]').click();
  const q = $('questions').querySelectorAll('.row').length;
  if (q !== DATA.questions.length) throw new Error('questions drawn ' + q + ', in the data ' + DATA.questions.length);
  const open = DATA.calls.filter((x) => x.state !== 'answered').length;
  $('which').querySelector('[data-which="open"]').click();
  if ($('calls').querySelectorAll('.list').length !== open) throw new Error('open calls drawn ' + $('calls').querySelectorAll('.list').length + ', in the data ' + open);
  $('which').querySelector('[data-which="all"]').click();
  const c = $('calls').querySelectorAll('.list').length;
  if (c !== DATA.calls.length) throw new Error('calls drawn ' + c + ', in the data ' + DATA.calls.length);
  const picks = $('calls').querySelectorAll('.chip[data-tone="good"]').length;
  console.log('calls |', $('calls-said').textContent, '| open drawn', open, '| every call', c, '| option rows', [...$('calls').querySelectorAll('.row-name')].filter((x) => x.textContent.startsWith('Option')).length);
  $('which').querySelector('[data-which="open"]').click();
  console.log('questions', q, '| blocks', $('questions').querySelectorAll('.list').length, '|', $('questions-said').textContent, '| looks', $('looks').querySelectorAll('tr').length,
    '| faults', $('faults').querySelectorAll('.row').length, '| sites', DATA.sites ? $('sites').querySelectorAll('tr').length : 'hidden', '| calls', c);
  console.log('PROBE ok');
} catch (e) { console.log('PROBE-ERR', e.stack); }
})();
