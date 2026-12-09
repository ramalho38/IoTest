import requests

url = "http://127.0.0.1:5001/temperatura"

casos = [
    ({"sensor_id": 1, "temperatura": "abc"}, "Temperatura inválida"),
    ({"sensor_id": 1, "temperatura": 500}, "Temperatura fora do limite"),
    ({"sensor_id": 1, "temperatura": -100}, "Temperatura fora do limite"),
    ({"sensor_id": 1}, "Dados incompletos")
]

for dados, erro_esperado in casos:

    resposta = requests.post(url, json=dados)
    resultado = resposta.json()

    erro_obtido = resultado.get("erro")

    if resposta.status_code == 400 and erro_obtido == erro_esperado:
        situacao = "PASSOU"
    else:
        situacao = "FALHOU"

    print(
        f"Dados: {dados} → "
        f"esperado: {erro_esperado} | "
        f"obtido: {erro_obtido} → "
        f"{situacao}"
    )