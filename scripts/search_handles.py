import os, re

base = r'C:\Users\Gael\Downloads\1.94.1-decompiled\smali'
for root, dirs, files in os.walk(base):
    for f in files:
        if not f.endswith('.smali'): continue
        path = os.path.join(root, f)
        with open(path, 'r', encoding='utf-8', errors='ignore') as fh:
            content = fh.read()
        if 'const-string' not in content:
            continue
        lines = content.split('\n')
        for i, line in enumerate(lines):
            if 'const-string' not in line:
                continue
            m = re.search(r'const-string[^,]+,\s*"(.+?)"', line)
            if m:
                val = m.group(1)
                if any(kw in val.lower() for kw in ['http', 'server', 'host', 'garena', 'remote', 'version', 'login', 'register', 'connect', '192.168', '122.', 'port', 'channel', 'handle', '.com', '.net', '.gg', 'api', 'token', 'secret', 'encrypt', 'local_server']):
                    rel = os.path.relpath(path, base)
                    print(f'{rel}:{i+1}: {val}')
