"""
SheGuide - Complete Launcher
Runs ALL modules simultaneously
"""

import subprocess
import sys
import os
import time
from threading import Thread

def run_script(script_name, port):
    """Run a Python script in a separate process"""
    print(f"🚀 Starting {script_name} on port {port}...")
    subprocess.run([sys.executable, script_name])

def start_all():
    """Start all SheGuide modules"""
    print("""
╔══════════════════════════════════════════╗
║         🌸 SheGuide Launcher 🌸          ║
║      Starting All Modules...              ║
╚══════════════════════════════════════════╝
    """)
    
    # List of (filename, port, name)
    modules = [
        ("medical_module.py", 5000, "Medical Module"),
        ("legal_module.py", 5050, "Legal Module"),
    ]
    
    threads = []
    for script, port, name in modules:
        if os.path.exists(script):
            t = Thread(target=run_script, args=(script, port))
            t.daemon = True
            t.start()
            threads.append(t)
            print(f"  ✅ {name} → http://127.0.0.1:{port}")
        else:
            print(f"  ⚠️  {script} not found — skipping")
    
    print(f"""
╔══════════════════════════════════════════╗
║  🌐 Open in browser:                     ║
║  📱 index.html (or connect via phone)    ║
║  🏥 Medical: http://127.0.0.1:5000       ║
║  ⚖️  Legal:  http://127.0.0.1:5050       ║
║  🆘 Emergency: static (no server needed) ║
║  💬 Community: static (no server needed) ║
║  🌸 First Period: static (no server)     ║
╚══════════════════════════════════════════╝

Press Ctrl+C to stop all modules
    """)
    
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n👋 Shutting down SheGuide...")
        sys.exit(0)

if __name__ == "__main__":
    start_all()
