import json,sys,re
p=sys.argv[1]
d=json.load(open(p))
def walk(o,path="",depth=0):
    if depth>4: return
    if isinstance(o,dict):
        for k,v in o.items():
            s=json.dumps(v,ensure_ascii=False)
            print(f"{path}.{k}: {type(v).__name__} {s[:160]}")
            if isinstance(v,(dict,)) : walk(v,path+"."+k,depth+1)
            if isinstance(v,list) and v and isinstance(v[0],dict): walk(v[0],path+"."+k+"[0]",depth+1)
walk(d)
