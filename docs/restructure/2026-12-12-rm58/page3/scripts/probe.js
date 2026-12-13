(() => {
// Presses each filter once and prints what the page shows. Ends with PROBE ok.
try {
  const labels = () => [...document.querySelectorAll('#sections table')].filter((t) => t.querySelector('thead th').textContent === 'Label').reduce((k, t) => k + t.querySelectorAll('tbody tr').length, 0);
  const count = () => document.querySelectorAll('#sections .list').length + ' lists, ' + labels() + ' labels, ' + document.querySelectorAll('#sections .rec').length + ' recommendations';
  console.log('start |', $('sum').textContent, '|', count());
  for (const b of [...$('filter').querySelectorAll('button')]) { $('filter').querySelector('[data-show="' + b.dataset.show + '"]').click(); console.log(b.dataset.show, '|', count(), '| panels', document.querySelectorAll('#sections .panel').length); }
  $('filter').querySelector('[data-show="all"]').click();
  if (labels() !== DATA.labels) throw new Error('labels drawn ' + labels() + ', in the data ' + DATA.labels);
  $('rows').querySelector('[data-rows="changes"]').click(); console.log('only changes |', count(), '|', $('recs').textContent);
  if (labels() !== DATA.labels - DATA.recs.keep) throw new Error('changes drawn ' + labels() + ', in the data ' + (DATA.labels - DATA.recs.keep));
  $('rows').querySelector('[data-rows="all"]').click();
  console.log('names', $('names').querySelectorAll('.row').length, '| recap', $('recap').querySelectorAll('.row').length, '| structure', $('shape').querySelectorAll('.list').length, 'blocks', $('shape').querySelectorAll('.row').length, 'questions |', $('shape-said').textContent, '| goes', $('goes').querySelectorAll('li').length, '| together', $('together').querySelectorAll('.row').length);
  console.log('first list:', document.querySelector('#sections .list').textContent.slice(0, 260));
  console.log('PROBE ok');
} catch (e) { console.log('PROBE-ERR', e.stack); }
})();
