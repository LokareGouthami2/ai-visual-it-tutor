# Run AI Visual IT Tutor on Windows

1. Extract the ZIP and open the extracted `ai-visual-it-tutor` folder in Visual Studio Code.
2. Install Python 3.12 and Node.js 24 LTS if needed. In VS Code, open **Terminal → New Terminal** and use PowerShell in the project root.
3. Create the local settings file:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Open `.env` in VS Code. Replace the entire commented line `# GEMINI_API_KEY=` with `GEMINI_API_KEY=` followed immediately by your replacement key. Save the file. Revoke the key previously shared in chat in Google AI Studio. Keep `.env` on your laptop and out of version control.
5. Install the dependencies, build the frontend and start the server:

   ```powershell
   py -3.12 -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
   npm.cmd ci --prefix frontend
   npm.cmd run build --prefix frontend
   .\.venv\Scripts\python.exe -m alembic -c backend\alembic.ini upgrade head
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 3000
   ```

6. Open http://localhost:3000/tutor and ask a question. A reply labeled **GEMINI RESPONSE** confirms the live path. If you get a built-in lesson, check that the key is valid and that the configured model is available to your Gemini project. Stop and restart the server after changing `.env`.

This local installation starts with a fresh SQLite database. Use the Python playground at http://localhost:3000/code.

