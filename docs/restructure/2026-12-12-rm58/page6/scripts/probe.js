(() => {
// Picks each series, reads rows I ruled on by hand off the drawn table, and presses each switch once. Ends with PROBE ok.
try {
  const rows = () => [...document.querySelectorAll('#rows tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent));
  const press = (sel) => { const b = document.querySelector(sel); if (!b) throw new Error('no control ' + sel); b.click(); };
  const row = (ep) => { const r = rows().find((x) => x[0] === String(ep)); if (!r) throw new Error('no row ' + ep); return r; };
  const same = (got, want, what) => { if (got !== want) throw new Error(what + ': drawn "' + got + '", ruled "' + want + '"'); };
  for (const s of DATA.series) {
    press('[data-series="' + s.id + '"]');
    const eps = rows().reduce((a, r) => { const m = r[0].split('-').map(Number); return a + (m.length === 2 ? m[1] - m[0] + 1 : 1); }, 0);
    if (eps !== s.rows.length) throw new Error(s.id + ': episodes drawn ' + eps + ', in the data ' + s.rows.length);
    console.log(s.id, '|', rows().length, 'rows drawn for', s.rows.length, 'episodes');
  }
  press('[data-series="food-wars"]');
  same(row(15).slice(2).join(' | '), '34, 40, 41 | 42 | Skips ch 35-39, not adapted until ep 17, 18', 'Food Wars 15');
  same(row(16).slice(2).join(' | '), '42-44 | 45 | End of ch 41 · Scene from ch 102', 'Food Wars 16');
  same(row(17).slice(2).join(' | '), '35-37 | 38 | ', 'Food Wars 17');
  same(row(18).slice(2).join(' | '), '38, 39 | 45 | Ch 40-44 adapted in ep 15, 16', 'Food Wars 18');
  same(row(19).slice(2).join(' | '), '45, 46 | 46 | Ch 46 partially adapted · End of ch 44 · Scenes from ch 40, 50', 'Food Wars 19');
  press('[data-switch="carried"]');
  same(row(16)[4], 'End of ch 41 · Scene from ch 102 · Ch 35-39 not adapted until ep 17, 18', 'Food Wars 16, carried');
  press('[data-switch="carried"]');
  press('[data-series="one-piece"]');
  same(row(425).slice(2).join(' | '), '528, 530 | 530 | Skips ch 529, not adapted in later ep · Ch 530 partially adapted', 'One Piece 425');
  same(row('426-429').slice(1).join(' | '), 'Filler | — | — | ', 'One Piece 426-429');
  same(row('453-456').slice(1).join(' | '), 'Mixed | — | — | Side story', 'One Piece 453-456');
  press('[data-series="kenichi-the-mightiest-disciple"]');
  same(row(38).slice(2).join(' | '), '101-103 | 103 | Skips ch 100, not adapted in later ep · Ch 103 partially adapted', 'Kenichi 38');
  same(row(55).slice(2).join(' | '), '106-109 | 110 | ', 'Kenichi 55');
  same(row(56).slice(2).join(' | '), '175-177 | 178 | Skips ch 173, 174, not adapted until ep 58', 'Kenichi 56');
  press('[data-series="bleach"]');
  const quietBleach = row(32)[4];
  press('[data-switch="across"]');
  if (row(32)[4] === quietBleach) throw new Error('Bleach 32: the switch for a skip across episodes not mapped changed nothing');
  console.log('Bleach 32 |', quietBleach, '| with the switch |', row(32)[4]);
  press('[data-switch="across"]');
  press('[data-series="sket-dance"]');
  same(row(21)[3], '—', 'Sket Dance 21, no point');
  press('[data-switch="points"]');
  same(row(21)[3], '40', 'Sket Dance 21, with points');
  press('[data-switch="points"]');
  press('[data-rows="notes"]');
  if (rows().some((r) => !r[4])) throw new Error('only rows with a note: a row with none is drawn');
  console.log('sket-dance | rows with a note', rows().length);
  press('[data-rows="all"]');
  press('[data-series="food-wars"]');
  console.log('PROBE ok');
} catch (e) { console.log('PROBE-ERR ' + e.message); }
})();
