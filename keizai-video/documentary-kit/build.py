#!/usr/bin/env python3
"""Puts spec.md, doc.py and tools.py together into the one file that is handed over: DOCUMENTARY_SPEC.md"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
code = "\n\n".join(f"<!-- BEGIN {n} -->\n`````python\n{open(n, encoding='utf8').read().rstrip()}\n`````\n<!-- END {n} -->" for n in ("doc.py", "tools.py"))
open("DOCUMENTARY_SPEC.md", "w", encoding="utf8").write(open("spec.md", encoding="utf8").read().replace("{{CODE}}", code))
print(os.path.getsize("DOCUMENTARY_SPEC.md"))
