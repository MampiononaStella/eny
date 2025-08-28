from flask import Flask, render_template, request, jsonify, redirect, url_for, session
import sqlite3
import os

app = Flask(__name__)
app.secret_key = 'tokonySoloinaAminTenyMiafina'
DB_PATH = 'game.db'

# --------- Init DB ---------
def init_db():
    if os.path.exists(DB_PATH):
        print("[!] La base existe déjà.")
        return

    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    # Table des joueurs
    c.execute('''
        CREATE TABLE players (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL
        )
    ''')

    # Table des scores (sans la table sections)
    c.execute('''
        CREATE TABLE scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            id_player INTEGER NOT NULL,
            player_name TEXT NOT NULL,
            section INTEGER NOT NULL,
            niveau INTEGER NOT NULL,
            score INTEGER NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    conn.commit()
    conn.close()
    print("[+] Base de données initialisée.")

# --------- Routes HTML ---------
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/menu')
def menu():
    return render_template('menu.html')

@app.route('/score')
def score():
    return render_template('score.html')

@app.route('/parametre')
def parametre():
    return render_template('parametre.html')

@app.route('/info')
def info():
    return render_template('info.html')

@app.route('/aide')
def aide():
    return render_template('aide.html')

@app.route('/section1')
def section1():
    return render_template('section1.html')

@app.route('/section2')
def section2():
    return render_template('section2.html')

@app.route('/section3')
def section3():
    return render_template('section3.html')

@app.route('/section')
def section_home():
    return render_template('section.html')

# --------- API: Enregistrer ou connecter un joueur ---------
@app.route('/submit_name', methods=['POST'])
def submit_name():
    data = request.get_json()
    name = data.get('name')

    if not name:
        return jsonify({'error': 'Aucun nom fourni'}), 400

    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    c.execute('SELECT id FROM players WHERE name = ?', (name,))
    row = c.fetchone()

    if row:
        player_id = row[0]
    else:
        c.execute('INSERT INTO players (name) VALUES (?)', (name,))
        conn.commit()
        player_id = c.lastrowid

    session['player_id'] = player_id
    session['player_name'] = name

    # Récupérer tous les scores pour ce joueur (tous, pas seulement le meilleur)
    c.execute('SELECT section, niveau, score FROM scores WHERE id_player = ?', (player_id,))
    scores_raw = c.fetchall()
    scores = {}
    for section, niveau, score in scores_raw:
        key = f'score{section}_{niveau}'
        # Si plusieurs scores pour la même section/niveau, on stocke une liste ou le dernier ?
        # Ici on stocke le dernier score trouvé (peut adapter si besoin)
        scores[key] = score

    conn.close()
    return jsonify({'id': player_id, 'name': name, 'scores': scores})

# --------- API: Enregistrer un score (sans remplacer l’ancien) ---------
@app.route('/update_score', methods=['POST'])
def update_score():
    data = request.get_json()
    player_id = data.get('id')
    player_name = data.get('name')
    section = data.get('section')
    niveau = data.get('niveau')
    score = data.get('score')

    if not player_id or not section or not niveau or score is None:
        return jsonify({'error': 'Données incomplètes'}), 400

    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    # On insère toujours un nouveau score (pas de check ni update)
    c.execute('''
        INSERT INTO scores (id_player, player_name, section, niveau, score)
        VALUES (?, ?, ?, ?, ?)
    ''', (player_id, player_name, section, niveau, score))

    conn.commit()
    conn.close()
    return jsonify({'success': True})

# --------- Admin : Voir tous les joueurs ---------
@app.route('/admin/players')
def admin_players():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT * FROM players ORDER BY id')
    players = c.fetchall()
    conn.close()
    return render_template('players_admin.html', players=players)

# --------- Admin : Voir tous les scores ---------
@app.route('/admin/scores')
def admin_scores():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''
        SELECT id_player, player_name, section, niveau, score, timestamp
        FROM scores
        ORDER BY id_player, section, niveau, timestamp
    ''')
    scores = c.fetchall()
    conn.close()
    return render_template('scores_admin.html', scores=scores)

# --------- Joueur : Voir ses infos ---------
@app.route('/me')
def player_info():
    player_id = session.get('player_id')
    if not player_id:
        return redirect(url_for('index'))

    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT * FROM players WHERE id = ?', (player_id,))
    player = c.fetchone()

    c.execute('''
        SELECT section, niveau, score, timestamp
        FROM scores
        WHERE id_player = ?
        ORDER BY section, niveau, timestamp
    ''', (player_id,))
    scores = c.fetchall()
    conn.close()

    return render_template('player_info.html', player=player, scores=scores)

# --------- Lancer ---------
if __name__ == '__main__':
    init_db()
    app.run(debug=True)
