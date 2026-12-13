import html,re,sys
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
s=re.sub(r"(?is)<(script|style)\b.*?</\1>"," ",s)
links=re.findall(r'href="([^"]+)"',s) if len(sys.argv)>2 and sys.argv[2]=='links' else []
s=re.sub(r"(?s)<[^>]+>"," ",s); s=html.unescape(s); s=re.sub(r"[ \t]+"," ",s); s=re.sub(r"\n\s*\n+","\n",s)
print(s if not links else "\n".join(dict.fromkeys(links)))
