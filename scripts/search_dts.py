import os, re

base = r'C:\Users\Gael\Downloads\1.94.1-decompiled\smali\com\dts'
for root, dirs, files in os.walk(base):
    for f in files:
        if not f.endswith('.smali'): continue
        path = os.path.join(root, f)
        with open(path, 'r', encoding='utf-8', errors='ignore') as fh:
            for i, line in enumerate(fh, 1):
                if 'const-string' in line:
                    m = re.search(r'const-string[^\"]*\"(.+?)\"', line)
                    if m:
                        rel = os.path.relpath(path, base)
                        print(rel + ":" + str(i) + ": " + m.group(1))
