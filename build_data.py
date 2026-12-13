#!/usr/bin/env python3
"""nodes_merged.csv / edges_merged.csv から data.json を生成する。

- group: 表示用の粗い分野グループ（数学／物理／化学／橋・プロジェクト／ハブ）。
  元の「分野」欄は field としてそのまま保持する。
- step: プロジェクト史モード用の出現順。出典 W 番号の最小値で決める
  （W-253=1, W-254=2, W-255=3, W-256=4）。
- エッジの year は edges_merged.csv の「関係発見年」（W-316 で全件付与、
  RECONCILIATION.md §9.1）をそのまま使う。年確度は yearConf として出す。
"""
import csv, json, re, sys

MATH_KEYS = ["数論", "モジュラー", "格子", "解析", "群", "ホモトピー", "符号",
             "幾何", "代数", "トポロジー", "数秘術", "離散", "関数", "頂点作用素"]
CHEM_KEYS = ["化学"]
PROJ_KEYS = ["プロジェクト", "HQC", "巻時論", "磔理論"]

def group_of(field, conf):
    if conf == "表示用ハブ":
        return "ハブ"
    if any(k in field for k in CHEM_KEYS):
        return "化学"
    if any(k in field for k in PROJ_KEYS):
        return "プロジェクト"
    if any(k in field for k in MATH_KEYS):
        return "数学"
    return "物理"

def step_of(source):
    ws = [int(x) for x in re.findall(r"W-(\d+)", source or "")]
    return (min(ws) - 252) if ws else 1

def main():
    nodes = []
    with open("nodes_merged.csv", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            year = r["発見年"].strip()
            nodes.append({
                "id": r["id"],
                "name": r["名前"],
                "field": r["分野"],
                "group": group_of(r["分野"], r["年確度"]),
                "desc": r["一言"],
                "year": int(year) if year.isdigit() else None,
                "yearConf": r["年確度"],
                "source": r["出所W番号"],
                "step": step_of(r["出所W番号"]),
            })
    by_id = {n["id"]: n for n in nodes}
    edges = []
    with open("edges_merged.csv", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            s, t = r["始点"], r["終点"]
            eyear = (r.get("関係発見年") or "").strip()
            edges.append({
                "s": s, "t": t, "type": r["種別"], "basis": r["根拠"],
                "source": r["出所W番号"],
                "year": int(eyear) if eyear.isdigit() else None,
                "yearConf": (r.get("年確度（エッジ）") or "").strip(),
                "step": max(by_id[s]["step"], by_id[t]["step"]),
            })
    missing = [e for e in edges if e["s"] not in by_id or e["t"] not in by_id]
    if missing:
        print("端点が存在しないエッジ:", missing, file=sys.stderr); sys.exit(1)
    with open("data.json", "w", encoding="utf-8") as f:
        json.dump({"nodes": nodes, "edges": edges}, f, ensure_ascii=False, indent=1)
    print(f"nodes={len(nodes)} edges={len(edges)}")

if __name__ == "__main__":
    main()
