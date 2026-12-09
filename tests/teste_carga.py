import requests
import random
import time

url = "http://127.0.0.1:5001/temperatura"

quantidades = [100, 1000, 10000]

for quantidade in quantidades:

    inicio = time.time()

    sucessos = 0
    erros = 0

    for i in range(quantidade):

        temperatura = round(random.uniform(20, 40), 2)

        dados = {
            "sensor_id": 1,
            "temperatura": temperatura
        }

        try:
            resposta = requests.post(
                url,
                json=dados,
                timeout=5
            )

            if resposta.status_code == 200:
                sucessos += 1
            else:
                erros += 1

        except requests.RequestException:
            erros += 1

    fim = time.time()

    tempo_total = fim - inicio

    print()
    print(f"Quantidade: {quantidade}")
    print(f"Tempo total: {tempo_total:.2f} segundos")
    print(f"Sucessos: {sucessos}")
    print(f"Erros: {erros}")