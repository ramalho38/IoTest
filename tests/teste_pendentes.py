import sqlite3
import os

caminho_banco = os.path.join(
    os.path.dirname(__file__),
    "..",
    "edge",
    "edge.db"
)

caminho_banco = os.path.abspath(caminho_banco)

print("Banco:", caminho_banco)

conexao = sqlite3.connect(caminho_banco)

resultado = conexao.execute(
    "SELECT COUNT(*) FROM pendentes"
).fetchone()

print(f"Dados pendentes: {resultado[0]}")

conexao.close() 