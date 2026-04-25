import os

target_dir = r"c:/Users/juned/ZiroEDA_Components/src"
extensions = [".ts", ".js", ".html", ".md"]

def replace_in_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Logic: If replacing 'wokwi-' leaves a single word, put 'wokwi-' back.
        # Otherwise, remove it.
        # We process line by line or find specific customElement calls to be safe?
        # A simple replacement approach: 
        # 1. Replace all 'wokwi-' with ''
        # 2. Check for single word custom elements logic is hard with just replace.
        
        # Better approach: Regex replace
        import re
        
        def dash_replacer(match):
            suffix = match.group(1)
            if '-' in suffix:
                return suffix # 'arduino-uno' -> 'arduino-uno'
            else:
                return 'ele-' + suffix # 'led' -> 'ele-led'

        new_content = re.sub(r'wokwi-([a-z0-9-]+)', dash_replacer, content)
        
        # Only write if changed
        if new_content != content:
            print(f"Updating {filepath}")
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
    except Exception as e:
        print(f"Error processing {filepath}: {e}")

for root, dirs, files in os.walk(target_dir):
    for file in files:
        if any(file.endswith(ext) for ext in extensions):
            replace_in_file(os.path.join(root, file))

print("Renaming complete.")
