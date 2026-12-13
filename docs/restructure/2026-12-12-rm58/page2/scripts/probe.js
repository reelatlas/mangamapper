(() => {
// Presses each control once and prints what the page says. Ends with PROBE ok.
const tell = (label) => console.log(label, '|', $('said').textContent, '|', $('cell-said').textContent.slice(0, 90));
const set = (sel, value) => { sel.value = value; sel.dispatchEvent(new window.Event('change', { bubbles: true })); };
try {
  tell('start');
  console.log('filters', [...$('filter').querySelectorAll('button')].map((b) => b.textContent).join(' ; '));
  console.log('out', [...$('out').querySelectorAll('.row')].map((r) => r.querySelector('.row-name').textContent + '=' + r.querySelector('.row-tags').textContent).join(' ; '));
  const before = $('out').querySelector('.row-tags').textContent;
  set($('parts').querySelector('select[data-fact="role"]'), 'moment'); tell('first part a moment');
  set($('parts').querySelector('select[data-fact="here"]'), 'elsewhere'); tell('first part elsewhere');
  $('add').click(); tell('a part added');
  $('parts').querySelector('button[data-drop]').click(); tell('a part removed');
  set($('adopted'), 'accepted'); tell('taken in');
  $('reset').click(); tell('reset');
  if ($('out').querySelector('.row-tags').textContent !== before) throw new Error('reset did not bring the type back: ' + before);
  for (const b of [...$('filter').querySelectorAll('button')]) { $('filter').querySelector('[data-filter="' + b.dataset.filter + '"]').click(); tell('filter ' + b.dataset.filter + ' (' + $('pick').options.length + ' in the list)'); }
  $('recap').querySelector('[data-recap="yes"]').click(); tell('with a recap');
  $('grid').querySelector('button[data-cell="glimpse|none"]').click(); tell('cell pressed');
  const opens = $('differs').querySelectorAll('button[data-open]');
  console.log('differs', opens.length, 'rows');
  opens[0].click(); tell('opened a difference');
  console.log('words', $('words').querySelectorAll('.row').length, '| tally', $('tally').textContent.slice(0, 120), '| behind', $('behind').querySelectorAll('.row').length, '| lanes', $('lanes').querySelectorAll('tr').length, '| field', $('field').querySelectorAll('.row').length, '| shapes', $('shapes').querySelectorAll('.row').length);
  console.log($('proof-said').textContent, '|', $('behind-said').textContent);
  $('rule').querySelector('[data-rule="story"]').click(); tell('the story rule'); console.log($('proof-said').textContent, '| differs', $('differs').querySelectorAll('tr').length, '| hard', $('hard').querySelectorAll('.row').length);
  $('rule').querySelector('[data-rule="scene"]').click(); tell('back to the scene rule'); console.log('differs', $('differs').querySelectorAll('tr').length);
  console.log('PROBE ok');
} catch (e) { console.log('PROBE-ERR', e.stack); }
})();
