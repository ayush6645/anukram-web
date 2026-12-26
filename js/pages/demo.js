try { (await import("../demo.js")).start(); } catch { put(q("main"), problem("The demo did not open. Check your connection and try again.")); }
