(() => {
// Presses each control once and prints what the page says. Ends with PROBE ok.
const tell = (label) => console.log(label, '|', $('said').textContent, '|', $('record-said').textContent, '|', $('indep-said').textContent, '|', $('refresh-said').textContent);
try {
  tell('start');
  console.log('filters', [...$('filter').querySelectorAll('button')].map((b) => b.textContent).join(' ; '));
  console.log('record', [...$('record').querySelectorAll('.row')].map((r) => r.querySelector('.row-name').textContent + '=' + r.querySelector('.row-tags').textContent).join(' ; '));
  $('view').querySelector('[data-view="today"]').click(); tell('today');
  console.log('today row', $('rows').querySelector('tr').textContent.slice(0, 120));
  $('view').querySelector('[data-view="proposed"]').click();
  $('filter').querySelector('[data-filter="gone"]').click(); tell('gone');
  $('rows').querySelector('button[data-pick]').click(); tell('picked gone');
  $('brings').querySelector('[data-brings="removes"]').click();
  console.log('removes', $('out-today').textContent, '=>', $('out-proposed').textContent);
  $('lock').querySelector('[data-lock="locked"]').click();
  console.log('locked', $('out-today').textContent, '=>', $('out-proposed').textContent);
  $('lock').querySelector('[data-lock="open"]').click();
  $('filter').querySelector('[data-filter="all"]').click();
  const sel = $('indep').querySelector('select[data-family="listfist"]');
  sel.value = 'Fandom wiki'; sel.dispatchEvent(new window.Event('change', { bubbles: true })); tell('listfist restates fandom');
  const s2 = $('indep').querySelector('select[data-family="Anime Filler Guide"]');
  s2.value = 'Fandom wiki'; s2.dispatchEvent(new window.Event('change', { bubbles: true })); tell('afg restates fandom');
  for (const id of ['beelzebub', 'dr-stone']) { $('series').value = id; $('series').dispatchEvent(new window.Event('change', { bubbles: true })); tell(id); console.log(' filters', [...$('filter').querySelectorAll('button')].map((b) => b.textContent).join(' ; ')); }
  console.log('PROBE ok');
} catch (e) { console.log('PROBE-ERR', e.stack); }

})();
