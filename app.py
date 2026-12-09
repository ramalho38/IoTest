from flask import Flask, request, jsonify, render_template
import requests, sqlite3, threading, time, os


app = Flask(__name__)

CAMINHO_BANCO = os.path.join(
    os.path.dirname(__file__),
    "cloud.db"
)


def enviar_cloud(dados):
    try:
        resposta = requests.post(
            "http://127.0.0.1:5002/cloud",
            json=dados,
            timeout=2
        )

        return resposta.ok

    except requests.RequestException:
        return False





def criar_banco():
    conexao = sqlite3.connect(CAMINHO_BANCO)

    conexao.execute("""
        CREATE TABLE IF NOT EXISTS temperaturas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sensor_id INTEGER,
            temperatura REAL,
            status TEXT
        )
    """)
    conexao.commit()
    conexao.close()

@app.route("/", methods=["GET"])
def apresentar():
    return render_template("index.html")
    


@app.route("/cloud", methods=["POST"])
def receber_temperatura():
    dados = request.get_json()

    sensor_id = dados["sensor_id"]
    temperatura = dados["temperatura"]
    status = dados["status"]

    conexao = sqlite3.connect(CAMINHO_BANCO)

    conexao.execute("""
        INSERT INTO temperaturas (sensor_id, temperatura, status)
        VALUES (?, ?, ?)
    """, (sensor_id, temperatura, status))

    conexao.commit()
    conexao.close()
    return f"Temperatura {temperatura}, Status: {status} recebida e armazenada com sucesso."


@app.route("/edge", methods=["POST"])
def edgeComputing():
    dados = request.get_json()
    temperatura = dados["temperatura"]
    sensor_id = dados["sensor_id"]

    if temperatura < -50 or temperatura > 100:
        return jsonify({"mensagem": f"Limite de temperatura ultrapassado. (-50 < x > 100)", "status": 400})

    if temperatura > 32:
        status = "alerta"
    else:
        status = "normal"

    dados_cloud = {
        "sensor_id": sensor_id,
        "temperatura": temperatura,
        "status": status
    }
    return jsonify({"mensagem": f"Temperatura: {temperatura}, Status: {status}", "status": 200, "statusProcessado": status})

if __name__ == "__main__":
    criar_banco()
    app.run(port=5002, debug=True)