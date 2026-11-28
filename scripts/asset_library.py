#!/usr/bin/env python3
"""
Persistent, searchable Asset Library for the Stickman Video Pipeline.
Stores reusable colorful props and expressive poses in /Users/gyaneshvar/learning/stickman/asset-library/
with a searchable index.json.
"""

import os
import sys
import json
import subprocess
import tempfile
from datetime import datetime

STICKMAN_ROOT = "/Users/gyaneshvar/learning/stickman"
LIBRARY_DIR = os.path.join(STICKMAN_ROOT, "asset-library")
PROPS_DIR = os.path.join(LIBRARY_DIR, "props")
POSES_DIR = os.path.join(LIBRARY_DIR, "poses")
INDEX_PATH = os.path.join(LIBRARY_DIR, "index.json")
ART_GEN = os.path.join(STICKMAN_ROOT, "scripts", "art_generator.mjs")

BUILTIN_PROPS_TAGS = {
    "flashcard_cross": ["flashcard", "card", "number", "math", "wrong", "cross", "study", "memorize"],
    "question_bubble": ["question", "why", "confused", "wonder", "bubble", "ask", "doubt"],
    "music_notes": ["music", "song", "melody", "memorize", "audio", "sound", "rhythm"],
    "brain_spark": ["brain", "mind", "think", "learning", "memory", "neuroscience", "idea", "focus"],
    "monster_cup": ["monster", "cup", "snack", "feed", "toddler", "game", "play", "kids"],
    "strawberry": ["strawberry", "fruit", "food", "snack", "count", "toddler", "eat"],
    "number_blocks": ["numbers", "blocks", "123", "counting", "toys", "kids", "math", "play"],
    "calendar_3days": ["calendar", "3 days", "days", "schedule", "routine", "habit", "plan", "check"],
    "trophy_star": ["star", "trophy", "win", "success", "reward", "celebrate", "achievement"],
    "lightbulb": ["idea", "lightbulb", "aha", "insight", "solution", "tip", "bright"],
    "book_open": ["book", "read", "story", "reading", "education", "study", "page"],
    "checklist": ["checklist", "list", "tasks", "steps", "todo", "done", "check"],
    "clock_timer": ["clock", "timer", "time", "minutes", "speed", "deadline", "wait"],
    "heart_care": ["heart", "love", "care", "health", "parenting", "emotion", "kindness"],
}

BUILTIN_POSES_TAGS = {
    "curious": ["curious", "thinking", "wonder", "question", "hmm"],
    "frustrated": ["frustrated", "overwhelmed", "stressed", "angry", "stuck"],
    "excited": ["excited", "eureka", "aha", "joy", "wow"],
    "explaining": ["explaining", "pointing", "teaching", "showing", "guide"],
    "happy": ["happy", "celebrating", "cheer", "win", "smile"],
    "shocked": ["shocked", "surprised", "omg", "amazed"],
    "teaching": ["teaching", "confident", "expert", "glasses", "mentor"],
    "sad": ["sad", "disappointed", "down", "cry"],
}


def load_index():
    os.makedirs(PROPS_DIR, exist_ok=True)
    os.makedirs(POSES_DIR, exist_ok=True)
    if os.path.exists(INDEX_PATH):
        with open(INDEX_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return {"version": 1, "props": {}, "poses": {}}


def save_index(index):
    os.makedirs(LIBRARY_DIR, exist_ok=True)
    with open(INDEX_PATH, "w", encoding="utf-8") as f:
        json.dump(index, f, indent=2)


def seed_library():
    index = load_index()
    added = 0
    for name, tags in BUILTIN_PROPS_TAGS.items():
        out_png = os.path.join(PROPS_DIR, f"{name}.png")
        if not os.path.exists(out_png):
            subprocess.run(["node", ART_GEN, "prop", name, out_png], check=True)
        if name not in index["props"]:
            index["props"][name] = {
                "file": f"props/{name}.png",
                "tags": tags,
                "source": "builtin",
                "created_at": datetime.now().isoformat(timespec="seconds"),
            }
            added += 1

    for name, tags in BUILTIN_POSES_TAGS.items():
        out_png = os.path.join(POSES_DIR, f"{name}.png")
        if not os.path.exists(out_png):
            subprocess.run(["node", ART_GEN, "pose", name, out_png], check=True)
        if name not in index["poses"]:
            index["poses"][name] = {
                "file": f"poses/{name}.png",
                "tags": tags,
                "source": "builtin",
                "created_at": datetime.now().isoformat(timespec="seconds"),
            }
            added += 1

    save_index(index)
    print(f"Seeded asset library at {LIBRARY_DIR} ({len(index['props'])} props, {len(index['poses'])} poses, {added} newly indexed)")


def search_assets(query, kind="prop"):
    index = load_index()
    bucket = index.get("poses" if kind == "pose" else "props", {})
    q_norm = query.strip().lower()

    # 1. Exact name match
    if q_norm in bucket:
        entry = bucket[q_norm]
        full_path = os.path.join(LIBRARY_DIR, entry["file"])
        if os.path.exists(full_path):
            return [(q_norm, 100, full_path, entry.get("tags", []))]

    # 2. Keyword / tag scoring
    terms = [t for t in q_norm.replace("_", " ").replace("-", " ").split() if len(t) > 1]
    matches = []
    for name, entry in bucket.items():
        full_path = os.path.join(LIBRARY_DIR, entry["file"])
        if not os.path.exists(full_path):
            continue
        score = 0
        name_words = set(name.lower().replace("_", " ").split())
        tags = set(t.lower() for t in entry.get("tags", []))
        for term in terms:
            if term in name_words:
                score += 10
            elif any(term in nw or nw in term for nw in name_words):
                score += 6
            if term in tags:
                score += 5
            elif any(term in tg for tg in tags):
                score += 3
        if score > 0:
            matches.append((name, score, full_path, entry.get("tags", [])))

    matches.sort(key=lambda x: x[1], reverse=True)
    return matches


def add_svg_asset(name, svg_content, tags=None, kind="prop"):
    index = load_index()
    safe_name = "".join(c if c.isalnum() or c in ("_", "-") else "_" for c in name.lower()).strip("_")
    sub_dir = POSES_DIR if kind == "pose" else PROPS_DIR
    rel_dir = "poses" if kind == "pose" else "props"
    out_png = os.path.join(sub_dir, f"{safe_name}.png")

    with tempfile.NamedTemporaryFile("w", suffix=".svg", delete=False, encoding="utf-8") as tf:
        tf.write(svg_content)
        tmp_svg = tf.name
    try:
        subprocess.run(["node", ART_GEN, "svg", tmp_svg, out_png], check=True)
    finally:
        if os.path.exists(tmp_svg):
            os.remove(tmp_svg)

    tag_list = sorted(set([t.strip().lower() for t in (tags or []) if t.strip()] + safe_name.replace("_", " ").split()))
    bucket_key = "poses" if kind == "pose" else "props"
    index[bucket_key][safe_name] = {
        "file": f"{rel_dir}/{safe_name}.png",
        "tags": tag_list,
        "source": "custom_svg",
        "created_at": datetime.now().isoformat(timespec="seconds"),
    }
    save_index(index)
    return out_png


def main():
    if len(sys.argv) < 2:
        print("Usage: asset_library.py <seed|list|search|add> [args...]")
        sys.exit(1)

    cmd = sys.argv[1]
    if cmd == "seed":
        seed_library()
    elif cmd == "list":
        index = load_index()
        print(json.dumps(index, indent=2))
    elif cmd == "search":
        query = " ".join(sys.argv[2:]) if len(sys.argv) > 2 else ""
        results = search_assets(query, kind="prop")
        if not results:
            print("NO_MATCH")
        else:
            for name, score, path, tags in results[:5]:
                print(f"{name} (score={score}): {path} | tags={','.join(tags)}")
    elif cmd == "add":
        if len(sys.argv) < 4:
            print("Usage: asset_library.py add <name> <svg_file> [comma,separated,tags]")
            sys.exit(1)
        name = sys.argv[2]
        svg_file = sys.argv[3]
        tags = sys.argv[4].split(",") if len(sys.argv) > 4 else []
        with open(svg_file, "r", encoding="utf-8") as f:
            svg_content = f.read()
        out = add_svg_asset(name, svg_content, tags=tags)
        print(f"ADDED: {name} -> {out}")
    else:
        print(f"Unknown command: {cmd}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
