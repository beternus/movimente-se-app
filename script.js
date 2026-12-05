
const tempo = document.getElementById("tempo");
const iniciar = document.getElementById("iniciar");
const pausar = document.getElementById("pausar");
const zerar = document.getElementById("zerar");

let segundos = 0;
let intervalo = null;
let inicio = null;
let rodando = false;

function atualizarTempo() {
    const atual = segundos +
        (rodando ? (Date.now() - inicio) / 1000 : 0);

    const total = Math.floor(atual);

    const h = String(Math.floor(total / 3600)).padStart(2, "0");
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");

    tempo.textContent = `${h}:${m}:${s}`;
}

iniciar.onclick = () => {
    if (rodando) return;

    rodando = true;
    inicio = Date.now();

    intervalo = setInterval(atualizarTempo, 250);
};

pausar.onclick = () => {
    if (!rodando) return;

    segundos += (Date.now() - inicio) / 1000;
    rodando = false;

    clearInterval(intervalo);
    atualizarTempo();
};

zerar.onclick = () => {
    rodando = false;
    segundos = 0;
    clearInterval(intervalo);
    atualizarTempo();
};

function carregarHistorico() {
    try {
        const dados = JSON.parse(
            localStorage.getItem("movimente-se") || "[]"
        );

        return Array.isArray(dados) ? dados : [];
    } catch {
        return [];
    }
}

function mostrarHistorico() {
    const dados = carregarHistorico();

    const km = dados.reduce((soma, item) =>
        soma + item.distancia, 0
    );

    document.getElementById("totalKm").textContent =
        km.toFixed(2) + " km";

    document.getElementById("totalAtividades").textContent =
        dados.length;

    const area = document.getElementById("historico");
    area.replaceChildren();

    if (!dados.length) {
        area.textContent = "Nenhuma atividade registrada.";
        return;
    }

    dados.forEach(item => {
        const card = document.createElement("div");
        card.className = "card";

        const titulo = document.createElement("strong");
        titulo.textContent = item.tipo;

        const detalhe = document.createElement("p");
        detalhe.textContent =
            `${item.distancia.toFixed(2)} km - ${item.tempo}`;

        const data = document.createElement("p");
        data.textContent = item.data;

        card.append(titulo, detalhe, data);
        area.appendChild(card);
    });
}

document.getElementById("salvar").onclick = () => {
    const distancia = Number(
        document.getElementById("distancia").value
    );

    if (!Number.isFinite(distancia) ||
        distancia <= 0 || distancia > 1000) {
        document.getElementById("mensagem").textContent =
            "Informe uma distância válida.";
        return;
    }

    const decorrido = segundos +
        (rodando ? (Date.now() - inicio) / 1000 : 0);

    if (decorrido <= 0) {
        document.getElementById("mensagem").textContent =
            "Inicie o cronômetro antes de salvar.";
        return;
    }

    segundos = decorrido;
    rodando = false;
    clearInterval(intervalo);
    atualizarTempo();

    const registro = {
        tipo: document.getElementById("atividade").value,
        distancia,
        tempo: tempo.textContent,
        data: new Date().toLocaleDateString("pt-BR")
    };

    const dados = carregarHistorico();
    dados.unshift(registro);

    try {
        localStorage.setItem(
            "movimente-se",
            JSON.stringify(dados)
        );

        document.getElementById("mensagem").textContent =
            "Atividade salva com sucesso!";

        document.getElementById("distancia").value = "";

        segundos = 0;
        atualizarTempo();
        mostrarHistorico();

    } catch {
        document.getElementById("mensagem").textContent =
            "Não foi possível salvar a atividade.";
    }
};

mostrarHistorico();
atualizarTempo();

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .catch(console.error);
    });
}
