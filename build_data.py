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

DEFAULT_GROUP = "物理"

FIELD_TO_GROUP: dict[str, str] = {
    # プロジェクト
    "プロジェクト内部_巻時論": "プロジェクト",
    "プロジェクト内部_磔理論v2": "プロジェクト",
    "プロジェクト物理": "プロジェクト",
    "量子トポロジー（プロジェクト）": "プロジェクト",
    # 化学
    "化学_反応速度論": "化学",
    "化学_平衡論": "化学",
    "化学_構造分光": "化学",
    "化学_溶液化学": "化学",
    "化学_無機構造": "化学",
    "化学_物理化学": "化学",
    "化学_量子化学": "化学",
    "化学物理_量子化学": "化学",
    "物理化学_量子化学": "化学",
    # 数学
    "モジュラー形式": "数学",
    "モジュラー関数": "数学",
    "安定ホモトピー": "数学",
    "安定ホモトピー／数論": "数学",
    "安定ホモトピー／格子": "数学",
    "幾何トポロジー": "数学",
    "数学_代数学": "数学",
    "数学_群CFT": "数学",
    "数学_解析学": "数学",
    "数学物理": "数学",
    "数学物理_トポロジー": "数学",
    "数学物理_幾何QFT": "数学",
    "数秘術": "数秘術",
    "数論": "数学",
    "代数学": "数学",
    "数学基礎論": "数学",
    "物理化学": "化学",
    "物理_熱力学": "物理",
    "有限群": "数学",
    "格子理論": "数学",
    "格子／モジュラー形式": "数学",
    "準モジュラー形式": "数学",
    "物理数学_トポロジー": "数学",
    "符号理論": "数学",
    "群コホモロジー／TQFT": "数学",
    "解析": "数学",
    "解析数論": "数学",
    "量子トポロジー": "数学",
    "離散幾何": "数学",
    "頂点作用素代数": "数学",
    # 物理
    "QED": "物理",
    "共形場理論": "物理",
    "原子物理": "物理",
    "基本定数": "物理",
    "場の量子論": "物理",
    "宇宙論": "物理",
    "弦理論": "物理",
    "弱い力": "物理",
    "数学物理_変分法": "物理",
    "未解決問題": "物理",
    "無次元定数": "物理",
    "熱放射": "物理",
    "物理_場の量子論": "物理",
    "物理_情報理論": "物理",
    "物理_統計力学": "物理",
    "物理_量子力学": "物理",
    "物理数学_統計QFT": "物理",
    "理論仮説": "物理",
    "粒子": "物理",
    "次元解析": "物理",
    "観測量": "物理",
    "計算物理": "物理",
    "重力": "物理",
    "電磁気": "物理",
}

def group_of(field, conf) -> tuple[str, bool]:
    if conf == "表示用ハブ":
        return "ハブ", False
    key = (field or "").strip()
    if key in FIELD_TO_GROUP:
        return FIELD_TO_GROUP[key], False
    return DEFAULT_GROUP, True

def step_of(source):
    ws = [int(x) for x in re.findall(r"W-(\d+)", source or "")]
    return (min(ws) - 252) if ws else 1

def main():
    nodes = []
    fallback_nodes = []
    with open("nodes_merged.csv", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            year = r["発見年"].strip()
            group, fell_back = group_of(r["分野"], r["年確度"])
            if fell_back:
                fallback_nodes.append((r["id"], r["名前"], r["分野"]))
            nodes.append({
                "id": r["id"],
                "name": r["名前"],
                "field": r["分野"],
                "group": group,
                "desc": r["一言"],
                "year": int(year) if year.lstrip("-").isdigit() else None,
                "yearConf": r["年確度"],
                "source": r["出所W番号"],
                "step": step_of(r["出所W番号"]),
                "wiki": (r.get("wiki") or "").strip() or None,
                "name_en": (r.get("name_en") or "").strip() or None,
                "epoch": (r.get("epoch") or "").strip() or None,
                "nobel": (r.get("nobel") or "").strip() or None,
                "desc_en": (r.get("desc_en") or "").strip() or None,
            })
    if fallback_nodes:
        print(f"既定値（{DEFAULT_GROUP}）に落ちたノード ({len(fallback_nodes)}件):", file=sys.stderr)
        for nid, name, field in fallback_nodes:
            print(f"  - {nid} ({name}): 分野={field!r}", file=sys.stderr)
    by_id = {n["id"]: n for n in nodes}
    edges = []
    with open("edges_merged.csv", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            s, t = r["始点"], r["終点"]
            eyear = (r.get("関係発見年") or "").strip()
            edges.append({
                "s": s, "t": t, "type": r["種別"], "basis": r["根拠"],
                "source": r["出所W番号"],
                "year": int(eyear) if eyear.lstrip("-").isdigit() else None,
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
