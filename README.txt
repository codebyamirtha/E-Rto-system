E-RTO SYSTEM — PROJECT FILES
=============================

Files:
  index.html   -> page structure (all screens: home, learn, signs, test, certificate)
  style.css    -> all styling
  script.js    -> all interactivity (quiz logic, sign recognition, certificate)
  Server.java  -> basic Java backend that serves the site (no external libraries)

HOW TO RUN IN VS CODE
----------------------

Option A — Just the frontend (fastest):
  1. Open this folder in VS Code.
  2. Right-click index.html -> "Open with Live Server"
     (or just double-click index.html to open it directly in a browser).

Option B — Through the Java backend:
  1. Open this folder in VS Code (install the "Extension Pack for Java" if you
     don't already have it — VS Code will prompt you).
  2. Open a terminal in VS Code (Terminal -> New Terminal) and run:
         javac Server.java
         java Server
  3. Open http://localhost:8080 in your browser.
  4. Press CTRL+C in the terminal to stop the server.

No installations beyond a JDK (Java Development Kit) are required — Server.java
only uses classes built into the JDK.
