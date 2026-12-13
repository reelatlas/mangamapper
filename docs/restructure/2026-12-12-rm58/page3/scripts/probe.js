(() => {
// Presses each filter once and prints what the page shows. Ends with PROBE ok.
try {
  const count = () => document.querySelectorAll('#sections .list').length + ' lists, ' + document.querySelectorAll('#sections .row').length + ' labels, ' + document.querySelectorAll('#sections .ask').length + ' asks';
  console.log('start |', $('sum').textContent, '|', count());
  for (const b of [...$('filter').querySelectorAll('button')]) { $('filter').querySelector('[data-show="' + b.dataset.show + '"]').click(); console.log(b.dataset.show, '|', count(), '| panels', document.querySelectorAll('#sections .panel').length); }
  $('filter').querySelector('[data-show="all"]').click();
  if (document.querySelectorAll('#sections .row').length !== DATA.labels) throw new Error('labels drawn ' + document.querySelectorAll('#sections .row').length + ', in the data ' + DATA.labels);
  console.log('names', $('names').querySelectorAll('.row').length, '| recap', $('recap').querySelectorAll('.row').length, '| shape', $('shape').querySelectorAll('.row').length, '| together', $('together').querySelectorAll('.row').length);
  console.log('first list:', document.querySelector('#sections .list').textContent.slice(0, 260));
  console.log('PROBE ok');
} catch (e) { console.log('PROBE-ERR', e.stack); }
})();
