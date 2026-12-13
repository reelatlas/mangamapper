// The page's working-out, the same rules as classify/scripts/table.py (summarize, then the table's row).
// Kept in a file of its own so scripts/logic-test.mjs runs it on every ruled group and compares it with the script's answer.
function summarize(parts, adopted, own, rule) {
  const s = [], o = [], notes = [];
  let R = 'no';
  for (const q of parts) {
    let frm = q.from;
    let sourcelike = ['source', 'chain', 'outline'].includes(frm) || (frm === 'anime' && own) || (['anime', 'other_work', 'author_unpublished'].includes(frm) && adopted === 'accepted');
    if (frm === 'earlier') {
      if (q.how === 'retold' && q.role === 'carries') o.push('carries'); else R = 'yes';
      continue;
    }
    if (frm === 'unknown' && adopted === 'accepted') { frm = 'anime'; sourcelike = true; }
    if (frm === 'unknown') {
      s.push('unknown');
      if (q.role === 'carries' || q.role === 'unknown') o.push('unknown');
      continue;
    }
    if (['anime', 'other_work', 'author_unpublished'].includes(frm) && !sourcelike) {
      if (adopted === 'unknown') { s.push('unknown'); notes.push('Whether it was taken in is not known'); }
      o.push(q.role);
      continue;
    }
    if (['loose', 'reshown', 'retold'].includes(q.how) || q.here === 'elsewhere') { s.push('glimpse'); continue; }
    if (q.how === 'outcome_changed' && q.role === 'carries' && frm === 'source') { s.push('carries'); o.push('carries'); notes.push('The source\'s events are kept and their outcomes changed'); continue; }
    if (q.role === 'carries') s.push('carries');
    else if (q.role === 'scene' && rule === 'story') s.push(q.here !== 'here' || q.story === 'unknown' ? 'unknown' : q.story === 'turning' || q.story === 'part' ? 'scene' : 'glimpse');
    else if (q.role === 'scene') s.push(q.here === 'here' ? 'scene' : 'unknown');
    else if (q.role === 'moment' && rule === 'story') s.push(q.here === 'here' && (q.story === 'turning' || q.story === 'part') ? 'key_moment' : q.here === 'here' && q.story === 'unknown' ? 'unknown' : 'glimpse');
    else if (q.role === 'moment') s.push(q.here === 'here' && q.story === 'turning' ? 'key_moment' : 'glimpse');
    else s.push('unknown');
  }
  const top = (levels, order) => order.find((w) => levels.includes(w)) || 'none';
  return { S: top(s, ['carries', 'scene', 'key_moment', 'unknown', 'glimpse']), O: top(o, ['carries', 'unknown', 'scene', 'moment']), R, notes };
}
// Which parts the type rests on, so the second answer reads the same parts.
function counted(parts, adopted, own, type, rule) {
  return parts.filter((q) => {
    const sourcelike = ['source', 'chain', 'outline'].includes(q.from) || (q.from === 'anime' && own) || (['anime', 'other_work', 'author_unpublished', 'unknown'].includes(q.from) && adopted === 'accepted');
    if (q.from === 'earlier') return false;
    if (type === 'filler') return !sourcelike && q.role === 'carries';
    if (!sourcelike) return type === 'mixed' && q.role === 'carries';
    if (['loose', 'reshown', 'retold'].includes(q.how) || q.here === 'elsewhere') return false;
    if (rule === 'story') return q.role === 'carries' || q.story === 'turning' || q.story === 'part';
    return q.role === 'carries' || q.role === 'scene' || (q.role === 'moment' && q.story === 'turning');
  });
}
// The second answer, kept apart from the type: does the story need this episode.
function storyNeeds(parts, adopted, own, type, rule) {
  if (!type) return 'unknown';
  const c = counted(parts, adopted, own, type, rule);
  if (!c.length) return type === 'filler' ? 'no' : 'unknown';
  if (c.some((q) => q.story === 'turning' || q.story === 'part')) return 'yes';
  if (c.every((q) => q.story === 'beside')) return 'no';
  return 'unknown';
}
