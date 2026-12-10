# Writes one page per route from a built dist/index.html into a proof folder (scratch harness, mangamapper R31).
import sys, shutil, os
dist, out = sys.argv[1], sys.argv[2]
if os.path.exists(out):
    for n in os.listdir(out):
        if n == '.git': continue
        p = os.path.join(out, n); shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
shutil.copytree(dist, out, dirs_exist_ok=True)
html = open(os.path.join(dist, 'index.html')).read()
routes = {'index': '/', 'card': '/', 'about': '/about', 'auth': '/auth', 'library': '/library', 'detail': '/anime/toriko', 'notfound': '/no-such-page'}
for name, route in routes.items():
    hold = """<style>/* transitions held on both sides, so a forced state is read at its end, not mid-fade */ *, *::before, *::after { transition: none !important }</style>
<script>
history.replaceState(null, '', %r);
(function () {
  // the 404 page logs its route as a console error by design; the proof fails on any, so that one line is dropped
  if (%r === '/no-such-page') { const oe = console.error; console.error = function () { if (String(arguments[0]).startsWith('404 Error')) return; return oe.apply(console, arguments); }; }
  // a seeded Math.random, so the field's scramble is the same on both sides
  let s = 1234567; Math.random = function () { s = (s * 16807) %% 2147483647; return (s - 1) / 2147483646; };
  // fonts.ready held until the network is quiet, so the data has rendered before the proof reads
  let n = 0, last = performance.now(); const t0 = performance.now(); const of = window.fetch;
  window.fetch = function () { n++; return of.apply(this, arguments).finally(function () { n--; last = performance.now(); }); };
  const ready = document.fonts.ready;
  // the card page opens the first series in the field once the list has loaded, then waits for quiet again
  let acted = %s;
  const p = new Promise(function (ok) { (function tick() { const now = performance.now();
    const quiet = n === 0 && now - last > 1500 && now - t0 > 2500;
    if (quiet && !acted) { acted = true; const row = document.querySelector('[role=button].cursor-pointer'); if (row) row.click(); last = performance.now(); setTimeout(tick, 100); return; }
    if (quiet || now - t0 > 30000) ready.then(ok); else setTimeout(tick, 100); })(); });
  Object.defineProperty(document.fonts, 'ready', { get: function () { return p; } });
})();
</script>""" % (route, route, 'false' if name == 'card' else 'true')
    open(os.path.join(out, name + '.html'), 'w').write(html.replace('<head>', '<head>\n' + hold, 1))
print('pages:', ' '.join(n + '.html' for n in routes))
