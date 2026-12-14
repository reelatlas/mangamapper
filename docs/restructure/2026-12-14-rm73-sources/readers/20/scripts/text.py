import re,html,sys
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
t=re.sub(r'<script.*?</script>|<style.*?</style>','',s,flags=re.S|re.I);t=html.unescape(re.sub(r'<[^>]+>',' ',t));t=re.sub(r'\s+',' ',t)
words=sys.argv[2:] 
if not words: print(t[:6000])
for w in words:
  for i,m in enumerate(re.finditer(w,t,flags=re.I)):
    if i>=int(__import__('os').environ.get('N','2')): break
    print(f'[{w}]',t[max(0,m.start()-250):m.start()+350]);print('--')
