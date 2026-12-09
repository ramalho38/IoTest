(() => {
  const VELOCIDADE_PADRAO = 28; // milissegundos por letra
  // Texto do prompt. Deve ser igual ao que está no HTML de cada console.
  const PROMPT = "C:\\Prototipo>";
  const filas = new Map(); // uma fila por console, para as mensagens não se misturarem
  const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
 
  // Aceita "/" no lugar de "\\" ao comparar o prompt (teclados sem barra invertida)
  const normalizar = (s) => s.replace(/\//g, "\\");
 
  const dormir = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
 
  function criarReticencias() {
    const caixa = document.createElement("span");
    caixa.className = "reticencias";
    caixa.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 3; i++) {
      const ponto = document.createElement("span");
      ponto.textContent = ".";
      caixa.appendChild(ponto);
    }
    return caixa;
  }
 
  // Aceita o id de um console (limpa todas as linhas em espera dele),
  // o elemento do console ou uma linha específica devolvida por escrever().
  function pararEspera(alvo) {
    const el = typeof alvo === "string" ? document.getElementById(alvo) : alvo;
    if (!el) return;
    const linhas = el.classList.contains("console")
      ? el.querySelectorAll(".l.esperando")
      : [el];
    linhas.forEach((linha) => {
      linha.classList.remove("esperando");
      const reticencias = linha.querySelector(".reticencias");
      if (reticencias) reticencias.remove();
    });
  }
 
  // Ritmo irregular, como alguém digitando: o tempo varia de letra para letra
  // e há uma pausa curta depois da pontuação.
  function atraso(letra, base) {
    const variado = base * (0.5 + Math.random());
    return ",.;:!?".includes(letra) ? variado + base * 5 : variado;
  }
 
  async function digitar(con, texto, classe, velocidade, espera, continuar) {
    const ultima = con.lastElementChild;
    const ehLinha = ultima && ultima.classList.contains("l");
    // Linha que é só o prompt vazio: a mensagem é escrita nela
    // em vez de pular para uma linha nova.
    const promptVazio = ehLinha && normalizar(ultima.textContent.trim()) === PROMPT;
    // continuar: acrescenta o texto ao fim da última linha (se ela tiver conteúdo)
    const continuando = continuar && ehLinha && !promptVazio;
 
    let linha;
    let conteudo;
    if (continuando) {
      // As reticências animadas viram "..." fixas e o texto novo segue depois delas
      const reticencias = ultima.querySelector(".reticencias");
      if (reticencias) reticencias.replaceWith(document.createTextNode("..."));
      ultima.classList.remove("esperando");
      pararEspera(con);
      linha = ultima;
      if (!/\s$/.test(linha.textContent)) texto = " " + texto;
      conteudo = document.createTextNode("");
      linha.appendChild(conteudo);
    } else {
      pararEspera(con); // uma mensagem nova encerra a espera da anterior
      linha = promptVazio ? ultima : document.createElement("p");
      linha.className = `l ${classe}`.trim();
      linha.textContent = "";
      const prompt = document.createElement("span");
      prompt.className = "dim";
      prompt.textContent = PROMPT + " ";
      conteudo = document.createTextNode("");
      linha.append(prompt, conteudo);
      if (!promptVazio) con.appendChild(linha);
    }
 
    // Enquanto digita, leitores de tela esperam o fim para anunciar a linha inteira
    con.setAttribute("aria-busy", "true");
    try {
      if (reduzirMovimento.matches || velocidade <= 0) {
        conteudo.data = texto;
      } else {
        for (const letra of Array.from(texto)) {
          conteudo.data += letra;
          con.scrollTop = con.scrollHeight;
          await dormir(atraso(letra, velocidade));
        }
      }
    } finally {
      con.setAttribute("aria-busy", "false");
    }
 
    if (espera) {
      linha.classList.add("esperando");
      linha.appendChild(criarReticencias());
    }
    con.scrollTop = con.scrollHeight;
    return linha; // elemento da linha, caso queira chamar pararEspera(linha)
  }
 
  /**
   * Escreve uma mensagem no console, letra por letra.
   * opcoes.classe     : classe extra da linha ("dim", "warn", ...)
   * opcoes.velocidade : ms por letra (0 = instantâneo)
   * opcoes.espera     : true => termina com reticências animadas
   * opcoes.continuar  : true => acrescenta o texto ao fim da última linha, sem
   *                    prompt novo (padrão: false = sempre uma linha nova).
   *                    As reticências da linha anterior ficam fixas ("...").
   * Devolve uma Promise que resolve (com a linha) quando termina de escrever.
   */
  function escrever(idConsole, texto, opcoes = {}) {
    const {
      classe = "",
      velocidade = VELOCIDADE_PADRAO,
      espera = false,
      continuar = false,
    } = opcoes;
    // As reticências animadas já são os pontos finais: se a mensagem terminar
    // com "." ou "…", eles são retirados para não ficarem quatro pontos.
    if (espera) texto = String(texto).replace(/[\s.\u2026]+$/, "");
    const con = document.getElementById(idConsole);
    if (!con) {
      return Promise.reject(new Error(`Console "${idConsole}" não encontrado`));
    }
    const anterior = filas.get(idConsole) || Promise.resolve();
    const tarefa = anterior.then(() =>
      digitar(con, String(texto), classe, velocidade, espera, continuar),
    );
    filas.set(idConsole, tarefa.catch(() => {}));
    return tarefa;
  }
 
  window.consoleSim = { escrever, pararEspera };
})();


["sw-edge", "sw-servidor"].forEach((id) => {
  const sw = document.getElementById(id);
  sw.addEventListener("change", () => {
    if (sw.checked) sw.disabled = true; 
  });
});

enviar.addEventListener("click", envioTemperatura)
seta_sensor_edge.addEventListener("click", conexaoEdge)
seta_edge_servidor.addEventListener("click", conexaoServidor)
globalThis.temp = ''
function textoConsole() {
    return 'C:\\Prototipo>'
}

function ativarConsole(id) {
  document.querySelectorAll(".console").forEach((c) => c.classList.remove("ativo"));
  document.getElementById(id).classList.add("ativo");
}

function envioTemperatura() {
    input = document.getElementById("temp")
    temperatura = input.value
    if (temperatura!='' && temperatura!='e' && temperatura!='E' ) {
        consoleSim.escrever("con-sensor", "Temperatura (" + temperatura + "°C) recebida.\n Aguardando conexão com edge", { espera: true})
        globalThis.temp = parseFloat(temperatura)
        ativarConsole("con-sensor")
    }
    else 
        alert('Digite uma temperatura.')
}

async function conexaoEdge() {
  if (document.getElementById("sw-edge").checked) {
    if (temp!=='') {
      consoleSim.escrever('con-sensor', '\n Sucesso!', {continuar: true})
      consoleSim.pararEspera('con-sensor')
      try {
      const requisicao = await fetch(
            'http://127.0.0.1:5002/edge',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
              temperatura: temp,
              sensor_id: 1
            })
            }
          )
            const resposta = await requisicao.json()
            if (resposta.status == 200){
            consoleSim.pararEspera("con-sensor")
            consoleSim.escrever("con-sensor", "")
            consoleSim.escrever("con-edge", resposta.mensagem + `\n Envio pendente`, { espera:true })
            ativarConsole("con-edge")
            globalThis.stat = resposta.statusProcessado 
            }
            else if (resposta.status==400) {
              consoleSim.escrever("con-edge", resposta.mensagem)
              globalThis.temp = ''
              consoleSim.escrever("con-edge", '')
              consoleSim.pararEspera("con-sensor")
              consoleSim.escrever("con-sensor", "")
              document.getElementById('temp').value=''
            }
            
            
        } catch (erro) {
          consoleSim.pararEspera("con-sensor")
          consoleSim.escrever("con-sensor", "Erro:" + erro)
          globalThis.temp = ''
          document.getElementById('temp').value=''
          return
        }

    }
    else 
    {
      alert('Digite uma temperatura.')
    }
      
  }
  else {
    consoleSim.pararEspera('con-sensor')
    consoleSim.escrever('con-sensor', '\n Conexão rejeitada, tentando novamente', {continuar: true, espera: true})
  }
}

async function conexaoServidor() {
  if (document.getElementById("sw-servidor").checked) {
    if (temp!=='' && stat) {
      consoleSim.escrever('con-edge', '\n Sucesso!', {continuar: true})
      try {
        const requisicao = await fetch(
            'http://127.0.0.1:5002/cloud',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
              temperatura: temp,
              sensor_id: 1,
              status: stat
            })
            }
          )
          const resposta = await requisicao.text()
          consoleSim.escrever("con-servidor", resposta)
          consoleSim.escrever("con-edge", "")
          consoleSim.pararEspera("con-edge")
          globalThis.temp = ''
          document.getElementById('temp').value=''
          globalThis.stat = ''
          consoleSim.escrever("con-servidor", "")
          ativarConsole("con-servidor")
      } catch (erro) {
        consoleSim.pararEspera("con-edge")
        consoleSim.escrever("con-edge", "Erro:" + erro)

      }
      
    }    
  }
  else {
      consoleSim.pararEspera('con-edge')
      consoleSim.escrever('con-edge', '\n Servidor inativo, tentando novamente', {continuar: true, espera: true})
    }
}