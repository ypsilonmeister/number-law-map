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
    "生物学": "生物・医学",
    "物理学": "物理",
    "医学": "生物・医学",
    "古典幾何": "数学",
    "数論／古典幾何": "数学",
    "古典幾何／解析": "数学",
    "解析幾何": "数学",
    "解析幾何／複素解析": "数学",
    "幾何学": "数学",
    "微分幾何": "数学",
    "トポロジー": "数学",
    "代数幾何／トポロジー": "数学",
    "群論／幾何": "数学",
    "古典力学／幾何": "物理",
    "重力／場の量子論": "物理",
    "QED": "物理",
    "プロジェクト物理": "プロジェクト",
    "モジュラー形式": "数学",
    "モジュラー関数": "数学",
    "代数学": "数学",
    "共形場理論": "物理",
    "原子物理": "物理",
    "反応速度論": "化学",
    "化学結合": "化学",
    "固体物理": "物理",
    "確率論": "数学",
    "確率論／数論": "数学",
    "統計学": "数学",
    "基本定数": "物理",
    "場の量子論": "物理",
    "宇宙論": "物理",
    "安定ホモトピー": "数学",
    "安定ホモトピー／数論": "数学",
    "安定ホモトピー／格子": "数学",
    "巻時論（プロジェクト）": "プロジェクト",
    "平衡論": "化学",
    "幾何トポロジー": "数学",
    "弦理論": "物理",
    "弱い力": "物理",
    "情報理論": "物理",
    "数学基礎論": "数学",
    "数学物理": "数学",
    "数学物理／トポロジー": "数学",
    "数学物理／変分法": "物理",
    "数学物理／幾何QFT": "数学",
    "数学物理／統計QFT": "物理",
    "数秘術": "数秘術",
    "計測・単位": "計測・実験",
    "計量学": "計測・実験",
    "測光／計量学": "計測・実験",
    "電磁気／計量学": "計測・実験",
    "宇宙工学／古典力学": "技術",
    "計算機科学": "技術",
    "人工知能／計算科学": "技術",
    "実験物理": "計測・実験",
    "技術史／熱機関": "技術",
    "熱力学／熱機関": "物理",
    "原子核物理": "物理",
    "原子炉物理": "技術",
    "技術史／原子力": "技術",
    "電磁気": "物理",
    "技術史／電力": "技術",
    "軌道力学": "技術",
    "軌道力学／技術史": "技術",
    "技術史／宇宙開発": "技術",
    "技術史／測位": "技術",
    "技術史／観測天文学": "技術",
    "技術史／電子工学": "技術",
    "技術史／経験則": "技術",
    "技術史／ネットワーク": "技術",
    "情報理論／熱力学": "物理",
    "情報理論／工学": "物理",
    "確率論／工学": "数学",
    "確率論／情報検索": "数学",
    "古典力学": "物理",
    "相対論": "物理",
    "数論": "数学",
    "有限群": "数学",
    "未解決問題": "物理",
    "格子理論": "数学",
    "格子／モジュラー形式": "数学",
    "構造分光": "化学",
    "次元解析": "物理",
    "準モジュラー形式": "数学",
    "溶液化学": "化学",
    "無機構造": "化学",
    "無次元定数": "物理",
    "熱力学": "物理",
    "熱放射": "物理",
    "物理化学": "化学",
    "理論仮説": "物理",
    "磔理論v2（プロジェクト）": "プロジェクト",
    "符号理論": "数学",
    "粒子": "物理",
    "統計力学": "物理",
    "群コホモロジー／TQFT": "数学",
    "群／CFT": "数学",
    "観測量": "物理",
    "解析": "数学",
    "解析数論": "数学",
    "計算物理": "物理",
    "重力": "物理",
    "量子トポロジー": "数学",
    "量子トポロジー（プロジェクト）": "プロジェクト",
    "量子力学": "物理",
    "量子化学": "化学",
    "離散幾何": "数学",
    "電磁気": "物理",
    "頂点作用素代数": "数学",
}

FIELD_EN: dict[str, str] = {
    "古典幾何": "Classical geometry",
    "解析幾何": "Analytic geometry",
    "幾何学": "Geometry",
    "微分幾何": "Differential geometry",
    "トポロジー": "Topology",
    "代数幾何／トポロジー": "Algebraic geometry / Topology",
    "群論／幾何": "Group theory / Geometry",
    "重力／場の量子論": "Gravity / Quantum field theory",
    "古典力学／幾何": "Classical mechanics / Geometry",
    "解析幾何／複素解析": "Analytic geometry / Complex analysis",
    "古典幾何／解析": "Classical geometry / Analysis",
    "数論／古典幾何": "Number theory / Classical geometry",
    "QED": "QED",
    "プロジェクト物理": "Project Physics",
    "モジュラー形式": "Modular Forms",
    "モジュラー関数": "Modular Functions",
    "代数学": "Algebra",
    "共形場理論": "Conformal Field Theory",
    "原子物理": "Atomic Physics",
    "反応速度論": "Chemical Kinetics",
    "化学結合": "Chemical Bonding",
    "固体物理": "Solid-State Physics",
    "確率論": "Probability Theory",
    "確率論／数論": "Probability / Number Theory",
    "統計学": "Statistics",
    "基本定数": "Fundamental Constants",
    "場の量子論": "Quantum Field Theory",
    "宇宙論": "Cosmology",
    "安定ホモトピー": "Stable Homotopy Theory",
    "安定ホモトピー／数論": "Stable Homotopy / Number Theory",
    "安定ホモトピー／格子": "Stable Homotopy / Lattices",
    "巻時論（プロジェクト）": "Kanjiron (Project)",
    "平衡論": "Chemical Equilibrium",
    "幾何トポロジー": "Geometric Topology",
    "弦理論": "String Theory",
    "弱い力": "Weak Interaction",
    "情報理論": "Information Theory",
    "数値参照": "Numerical Reference",
    "数学基礎論": "Foundations of Mathematics",
    "数学物理": "Mathematical Physics",
    "数学物理／トポロジー": "Mathematical Physics / Topology",
    "数学物理／変分法": "Mathematical Physics / Calculus of Variations",
    "数学物理／幾何QFT": "Mathematical Physics / Geometric QFT",
    "数学物理／統計QFT": "Mathematical Physics / Statistical QFT",
    "数秘術": "Numerology",
    "計測・単位": "Measurement & Units",
    "計量学": "Metrology",
    "測光／計量学": "Photometry / Metrology",
    "電磁気／計量学": "Electromagnetism / Metrology",
    "宇宙工学／古典力学": "Space Engineering / Classical Mechanics",
    "計算機科学": "Computer Science",
    "人工知能／計算科学": "Artificial Intelligence / Computer Science",
    "実験物理": "Experimental Physics",
    "生物学": "Biology",
    "物理学": "Physics",
    "医学": "Medicine",
    "技術史／熱機関": "History of Technology / Heat Engines",
    "熱力学／熱機関": "Thermodynamics / Heat Engines",
    "原子核物理": "Nuclear Physics",
    "原子炉物理": "Reactor Physics",
    "技術史／原子力": "History of Technology / Nuclear Power",
    "電磁気": "Electromagnetism",
    "技術史／電力": "History of Technology / Electric Power",
    "軌道力学": "Orbital Mechanics",
    "軌道力学／技術史": "Orbital Mechanics / History of Technology",
    "技術史／宇宙開発": "History of Technology / Spaceflight",
    "技術史／測位": "History of Technology / Positioning",
    "技術史／観測天文学": "History of Technology / Observational Astronomy",
    "技術史／電子工学": "History of Technology / Electronics",
    "技術史／経験則": "History of Technology / Empirical Laws",
    "技術史／ネットワーク": "History of Technology / Networking",
    "情報理論／熱力学": "Information Theory / Thermodynamics",
    "情報理論／工学": "Information Theory / Engineering",
    "確率論／工学": "Probability / Engineering",
    "確率論／情報検索": "Probability / Information Retrieval",
    "古典力学": "Classical Mechanics",
    "相対論": "Relativity",
    "数論": "Number Theory",
    "有限群": "Finite Groups",
    "未解決問題": "Open Problems",
    "格子理論": "Lattice Theory",
    "格子／モジュラー形式": "Lattices / Modular Forms",
    "構造分光": "Structural Spectroscopy",
    "次元解析": "Dimensional Analysis",
    "準モジュラー形式": "Quasimodular Forms",
    "溶液化学": "Solution Chemistry",
    "無機構造": "Inorganic Structure",
    "無次元定数": "Dimensionless Constants",
    "熱力学": "Thermodynamics",
    "熱放射": "Thermal Radiation",
    "物理化学": "Physical Chemistry",
    "理論仮説": "Theoretical Hypotheses",
    "磔理論v2（プロジェクト）": "Haritsuke Theory v2 (Project)",
    "符号理論": "Coding Theory",
    "粒子": "Particle Physics",
    "統計力学": "Statistical Mechanics",
    "群コホモロジー／TQFT": "Group Cohomology / TQFT",
    "群／CFT": "Groups / CFT",
    "観測量": "Observables",
    "解析": "Analysis",
    "解析数論": "Analytic Number Theory",
    "計算物理": "Computational Physics",
    "重力": "Gravitation",
    "量子トポロジー": "Quantum Topology",
    "量子トポロジー（プロジェクト）": "Quantum Topology (Project)",
    "量子力学": "Quantum Mechanics",
    "量子化学": "Quantum Chemistry",
    "離散幾何": "Discrete Geometry",
    "電磁気": "Electromagnetism",
    "頂点作用素代数": "Vertex Operator Algebras",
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
                "wiki_en": (r.get("wiki_en") or "").strip() or None,
                "field_en": FIELD_EN.get((r["分野"] or "").strip()),
                "name_en": (r.get("name_en") or "").strip() or None,
                "epoch": (r.get("epoch") or "").strip() or None,
                "epoch_en": (r.get("epoch_en") or "").strip() or None,
                "nobel": (r.get("nobel") or "").strip() or None,
                "nobel_en": (r.get("nobel_en") or "").strip() or None,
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
                "s": s, "t": t, "type": r["種別"], "basis": r["根拠"], "basis_en": (r.get("basis_en") or "").strip() or None,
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
