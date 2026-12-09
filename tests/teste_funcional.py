import requests

url = "http://127.0.0.1:5001/temperatura"

casos = [
    (20, "normal"),
    (30, "normal"),
    (32, "normal"),
    (32.1, "alerta"),
    (35, "alerta")
]

for temperatura, esperado in casos:

    dados = {
        "sensor_id": 1,
        "temperatura": temperatura
    }

    resposta = requests.post(url, json=dados)
    resultado = resposta.json()

    status_obtido = resultado.get("status")

    if status_obtido == esperado:
        situacao = "PASSOU"
    else:
        situacao = "FALHOU"

    print(
        f"{temperatura} °C → "
        f"esperado: {esperado} - "
        f"obtido: {status_obtido} - "
        f"{situacao}"
    )