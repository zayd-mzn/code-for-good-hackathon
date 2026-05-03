from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import os
from database import init_db, get_leaderboard, save_score

app = Flask(__name__, static_folder="../frontend")
CORS(app)
init_db()

@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")

@app.route("/<path:path>")
def static_files(path):
    return send_from_directory(app.static_folder, path)

@app.route("/api/leaderboard")
def leaderboard():
    return jsonify(get_leaderboard())

@app.route("/api/score", methods=["POST"])
def add_score():
    data = request.get_json()
    save_score(data["name"], data.get("score", 0), data["taqwa"])
    return jsonify({"ok": True})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
