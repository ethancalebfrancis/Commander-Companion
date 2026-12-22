import collections, datetime, gzip, hashlib, json, pathlib, sys
import ijson
SOURCE = "https://json.commanderspellbook.com/variants.json.gz"
def key(s):
    return s.strip().lower()
def shard(s):
    h=2166136261
    for b in s.encode("utf-8"):
        h=((h^b)*16777619)&0xffffffff
    return f"{h%256:02x}"
def build(source, output):
    output=pathlib.Path(output)
    output.mkdir(parents=True,exist_ok=True)
    buckets=collections.defaultdict(list)
    seen=set()
    total=0
    with gzip.open(source,"rb") as f:
        for v in ijson.items(f,"variants.item"):
            if not isinstance(v,dict) or v.get("legalities",{}).get("commander") is False: continue
            vid=str(v.get("id",""))
            if not vid or not all(c.isascii() and (c.isalnum() or c in "_-") for c in vid) or vid in seen: continue
            uses=v.get("uses",[])
            if not uses or any(not u.get("card",{}).get("name") for u in uses): continue
            pieces=[dict(name=u["card"]["name"],quantity=int(u.get("quantity") or 1),zones=u.get("zoneLocations") or [],commander=bool(u.get("mustBeCommander"))) for u in uses]
            names=sorted({key(p["name"]) for p in pieces})
            # Keep factual index fields only; full community-written instructions remain on source.
            row=dict(id=vid,pieces=pieces,names=[p["name"] for p in pieces],results=[p["feature"]["name"] for p in v.get("produces",[]) if p.get("feature",{}).get("name")],templates=[r.get("template",{}).get("name","") for r in v.get("requires",[])],mana=str(v.get("manaNeeded") or ""),legal=v.get("legalities",{}).get("commander"))
            for s in {shard(n) for n in names[:2]}: buckets[s].append(row)
            seen.add(vid);total+=1
    if total<1000: raise RuntimeError(f"Unexpectedly small export ({total} variants); refusing to replace index")
    files={}
    for s,rows in buckets.items():
        raw=json.dumps(rows,separators=(",",":"),ensure_ascii=False).encode()
        digest=hashlib.sha256(raw).hexdigest()[:16]
        name=f"{s}-{digest}.json"
        (output/name).write_bytes(raw)
        files[s]={"file":name,"bytes":len(raw)}
    manifest={"schema":1,"source":SOURCE,"updated":datetime.datetime.now(datetime.timezone.utc).isoformat(),"count":total,"shards":files}
    (output/"manifest.json").write_text(json.dumps(manifest,separators=(",",":")))
    print(f"Indexed {total} variants in {len(files)} shards, {sum(x['bytes'] for x in files.values()):,} bytes uncompressed")
if __name__=="__main__": build(sys.argv[1],sys.argv[2])
