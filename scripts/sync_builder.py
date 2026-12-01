with open('public/index.html', 'r', encoding='utf-8') as f:
    content = f.read()

header = 'import os\n\nhtml = """'
footer = '"""\n\nwith open("public/index.html", "w", encoding="utf-8") as out:\n    out.write(html)\nprint("Synchronized build_pronto_aligned.py successfully")\n'

with open('scripts/build_pronto_aligned.py', 'w', encoding='utf-8') as f:
    f.write(header + content.replace('"""', '\"\"\"') + footer)

print("Synchronized!")
