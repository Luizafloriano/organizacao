
// ==========================================
// 1. FUNÇÕES AUXILIARES
// ==========================================

const $ = id => document.getElementById(id);
const $$ = seletor => [...document.querySelectorAll(seletor)];

const STORAGE_KEY = "organizacao_workspace_v1";

function gerarId() {
    return globalThis.crypto?.randomUUID?.()
        || Date.now().toString(36)
        + Math.random().toString(36).slice(2);
}

function hoje() {
    const d = new Date();

    return `${d.getFullYear()}-${String(d.getMonth() + 1)
        .padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function moeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function numero(valor) {
    return Number(valor || 0);
}

function dataFormatada(data) {
    if (!data) return "Sem prazo";

    const d = new Date(data + "T12:00:00");

    return d.toLocaleDateString("pt-BR");
}

function escapar(texto) {
    return String(texto ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function corValida(cor) {
    return /^#[0-9a-f]{6}$/i.test(cor)
        ? cor
        : "#6688B5";
}

function minutos(horario) {
    const [h, m] = horario.split(":").map(Number);
    return h * 60 + m;
}

function formatarHora(valor) {
    const h = Math.floor(valor / 60);
    const m = valor % 60;

    return `${String(h).padStart(2, "0")}:${String(m)
        .padStart(2, "0")}`;
}

function vazio(mensagem) {
    return `
        <div class="empty-state">
            ${icone("inbox")}
            <p>${escapar(mensagem)}</p>
        </div>
    `;
}

const dias = [
    "Domingo",
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira",
    "Sábado"
];


// ==========================================
// 2. ÍCONES SVG
// ==========================================

const icones = {
    dashboard: `
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <rect x="14" y="14" width="7" height="7" rx="1"/>
    `,

    book: `
        <path d="M12 7v14"/>
        <path d="M3 4h4a5 5 0 0 1 5 5
                 5 5 0 0 1 5-5h4v15h-4
                 a5 5 0 0 0-5 2 5 5 0 0 0-5-2H3z"/>
    `,

    wallet: `
        <rect x="3" y="5" width="18" height="15" rx="3"/>
        <path d="M3 8V5a2 2 0 0 1 2-2h12"/>
        <path d="M21 11h-6a2 2 0 0 0 0 4h6"/>
    `,

    settings: `
        <circle cx="12" cy="12" r="3"/>
        <circle cx="12" cy="12" r="8"/>
        <path d="M12 1v3M12 20v3M1 12h3M20 12h3
                 M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2"/>
    `,

    menu: `
        <path d="M4 6h16M4 12h16M4 18h16"/>
    `,

    sun: `
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2
                 M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>
    `,

    moon: `
        <path d="M20 15A9 9 0 0 1 9 4
                 9 9 0 1 0 20 15z"/>
    `,

    tasks: `
        <rect x="5" y="4" width="14" height="17" rx="2"/>
        <path d="M9 3h6v4H9zM9 12l2 2 4-4M9 17h6"/>
    `,

    calendar: `
        <rect x="3" y="5" width="18" height="16" rx="2"/>
        <path d="M7 3v4M17 3v4M3 10h18"/>
    `,

    inbox: `
        <path d="M4 4h16l2 11v5H2v-5z"/>
        <path d="M2 15h6l2 3h4l2-3h6"/>
    `,

    edit: `
        <path d="M4 16l-1 5 5-1L20 8l-4-4z"/>
        <path d="M14 6l4 4"/>
    `,

    trash: `
        <path d="M3 6h18M9 6V3h6v3
                 M5 6l1 15h12l1-15M10 10v7M14 10v7"/>
    `,

    check: `
        <path d="M5 12l4 4L19 6"/>
    `,

    arrow: `
        <path d="M5 12h14M13 6l6 6-6 6"/>
    `
};

function icone(nome) {
    return `
        <svg xmlns="http://www.w3.org/2000/svg"
            width="18" height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true">
            ${icones[nome] || ""}
        </svg>
    `;
}

function carregarIcones() {
    $$("[data-icon]").forEach(elemento => {
        elemento.innerHTML = icone(elemento.dataset.icon);
    });
}


// ==========================================
// 3. DADOS INICIAIS
// ==========================================

function disciplinaInicial(nome, abreviacao, cor, horarios,
    modalidade = "presencial") {

    return {
        id: gerarId(),
        nome,
        abreviacao,
        codigo: "",
        professor: "",
        semestre: "2027.1",
        modalidade,
        cor,
        totalAulas: null,
        arquivada: false,
        anotacoes: "",
        horarios: horarios.map(h => ({
            dia: h[0],
            inicio: h[1],
            fim: h[2],
            sala: h[3] || ""
        }))
    };
}

function dadosIniciais() {
    return {
        versao: 1,

        perfil: {
            nome: "Luiza",
            curso: "Sistemas de Informação",
            instituicao: "IF Sudeste MG - Juiz de Fora"
        },

        preferencias: {
            tema: "light",
            notaMinima: 6,
            frequenciaMinima: 75
        },

        semestreAtual: "2027.1",

        semestres: [
            {
                nome: "2027.1",
                inicio: "2027-02-15",
                fim: ""
            }
        ],

        disciplinas: [
            disciplinaInicial(
                "Cálculo I",
                "Cálculo I",
                "#5379AA",
                [
                    [1, "09:45", "12:15", ""],
                    [3, "07:00", "09:30", ""]
                ]
            ),

            disciplinaInicial(
                "Sociologia e Ética Profissional",
                "Sociologia",
                "#8970B1",
                [
                    [2, "08:40", "10:35", ""]
                ]
            ),

            disciplinaInicial(
                "Modelagem de Sistemas",
                "Modelagem",
                "#BE7945",
                [
                    [1, "13:30", "15:10", "B107"],
                    [4, "08:40", "10:35", "B107"]
                ]
            ),

            disciplinaInicial(
                "Linguagem de Programação I",
                "Programação I",
                "#A29245",
                [
                    [2, "10:35", "12:15", "B206"],
                    [4, "10:35", "12:15", "B206"]
                ]
            ),

            disciplinaInicial(
                "Sistemas Operacionais e Compiladores",
                "SO e Compiladores",
                "#727680",
                [
                    [3, "10:35", "12:15", "B206"],
                    [5, "16:20", "18:00", "B106"]
                ],
                "ead"
            ),

            disciplinaInicial(
                "Ação de Extensão BSI",
                "Extensão",
                "#488B72",
                [
                    [4, "13:30", "15:10", "B106"]
                ]
            ),

            disciplinaInicial(
                "Noções de Administração Financeira",
                "Adm. Financeira",
                "#AB668C",
                [
                    [1, "15:10", "17:10", "N206"]
                ]
            )
        ],

        tarefas: [],
        notas: [],
        faltas: [],

        financeiro: {
            saldoInicial: 0,
            movimentacoes: []
        },

        apostas: {
            saldoInicial: 0,
            movimentacoes: []
        }
    };
}


// ==========================================
// 4. ARMAZENAMENTO LOCAL
// ==========================================

function carregarDados() {
    try {
        const salvo = localStorage.getItem(STORAGE_KEY);

        if (salvo) {
            const objeto = JSON.parse(salvo);

            if (backupValido(objeto)) {
                return objeto;
            }
        }

    } catch (erro) {
        console.error("Erro ao carregar dados:", erro);
    }

    return dadosIniciais();
}

let dados = carregarDados();

function salvarDados() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(dados)
        );

        return true;

    } catch (erro) {
        notificar("Não foi possível salvar os dados.", "error");
        console.error(erro);

        return false;
    }
}

let paginaAtual = "dashboard";
let disciplinaAtual = null;
let abaDisciplina = "atividades";
let filtroTarefas = "pendentes";


// ==========================================
// 5. NOTIFICAÇÕES E MODAIS
// ==========================================

function notificar(mensagem, tipo = "success") {
    const elemento = document.createElement("div");

    elemento.className = `toast ${tipo}`;
    elemento.textContent = mensagem;

    $("toast-container").appendChild(elemento);

    setTimeout(() => elemento.remove(), 3500);
}

function abrirModal(id) {
    const modal = $(id);

    if (!modal.open) {
        modal.showModal();
    }
}

function fecharModal(id) {
    $(id).close();
}

$$(".close-modal").forEach(botao => {
    botao.addEventListener("click", () => {
        botao.closest("dialog").close();
    });
});

$$("dialog").forEach(dialogo => {
    dialogo.addEventListener("click", evento => {
        if (evento.target !== dialogo) return;

        const r = dialogo.getBoundingClientRect();

        if (
            evento.clientX < r.left ||
            evento.clientX > r.right ||
            evento.clientY < r.top ||
            evento.clientY > r.bottom
        ) {
            dialogo.close();
        }
    });
});

let acaoConfirmada = null;

function confirmar(titulo, mensagem, acao) {
    $("confirmacao-titulo").textContent = titulo;
    $("confirmacao-mensagem").textContent = mensagem;

    acaoConfirmada = acao;

    abrirModal("modal-confirmacao");
}

$("confirmacao-cancelar").addEventListener("click", () => {
    acaoConfirmada = null;
    fecharModal("modal-confirmacao");
});

$("confirmacao-executar").addEventListener("click", () => {
    const acao = acaoConfirmada;
    acaoConfirmada = null;

    fecharModal("modal-confirmacao");

    if (acao) acao();
});


// ==========================================
// 6. NAVEGAÇÃO E TEMA
// ==========================================

const nomesPaginas = {
    dashboard: "Visão geral",
    disciplinas: "Disciplinas",
    "disciplina-detalhe": "Disciplinas",
    financeiro: "Financeiro",
    configuracoes: "Configurações"
};

function navegar(pagina) {
    if (!$(pagina)?.classList.contains("page")) return;

    paginaAtual = pagina;

    $$(".page").forEach(elemento => {
        const ativa = elemento.id === pagina;

        elemento.hidden = !ativa;
        elemento.classList.toggle("active", ativa);
    });

    $$(".nav-item").forEach(botao => {
        botao.classList.toggle(
            "active",
            botao.dataset.page === pagina ||
            (
                pagina === "disciplina-detalhe" &&
                botao.dataset.page === "disciplinas"
            )
        );
    });

    $("breadcrumb").textContent = nomesPaginas[pagina];

    $("sidebar").classList.remove("mobile-open");

    window.scrollTo(0, 0);

    atualizarTudo();
}

function aplicarTema() {
    document.documentElement.dataset.theme =
        dados.preferencias.tema;

    $("toggle-theme").innerHTML = icone(
        dados.preferencias.tema === "dark" ? "sun" : "moon"
    );

    $$("[data-theme-option]").forEach(botao => {
        botao.classList.toggle(
            "active",
            botao.dataset.themeOption === dados.preferencias.tema
        );
    });
}

function alterarTema(tema) {
    dados.preferencias.tema = tema;

    aplicarTema();
    salvarDados();
}

$("toggle-theme").addEventListener("click", () => {
    alterarTema(
        dados.preferencias.tema === "dark"
            ? "light"
            : "dark"
    );
});

$("toggle-sidebar").addEventListener("click", () => {
    if (window.innerWidth <= 768) {
        $("sidebar").classList.toggle("mobile-open");
    } else {
        document.body.classList.toggle("sidebar-collapsed");
    }
});


// ==========================================
// 7. SEMESTRES E PERFIL
// ==========================================

function disciplinasAtuais() {
    return dados.disciplinas.filter(d =>
        d.semestre === dados.semestreAtual &&
        !d.arquivada
    );
}

function buscarDisciplina(id) {
    return dados.disciplinas.find(d => d.id === id);
}

function atualizarSemestres() {
    const opcoes = dados.semestres.map(s => `
        <option value="${escapar(s.nome)}">
            ${escapar(s.nome)}
        </option>
    `).join("");

    $("semestre-atual").innerHTML = opcoes;
    $("disciplina-semestre").innerHTML = opcoes;

    $("semestre-atual").value = dados.semestreAtual;

    $("lista-semestres").innerHTML = dados.semestres.map(s => `
        <div class="semestre-item">
            <div>
                <strong>${escapar(s.nome)}</strong>
                <p>
                    <small>
                        ${s.inicio ? dataFormatada(s.inicio) : ""}
                        ${s.fim ? " — " + dataFormatada(s.fim) : ""}
                    </small>
                </p>
            </div>

            ${s.nome === dados.semestreAtual
                ? '<span class="badge success">Atual</span>'
                : `
                    <button class="btn secondary"
                        data-action="selecionar-semestre"
                        data-id="${escapar(s.nome)}">
                        Selecionar
                    </button>
                `}
        </div>
    `).join("");
}

function selecionarSemestre(nome) {
    if (!dados.semestres.some(s => s.nome === nome)) return;

    dados.semestreAtual = nome;
    disciplinaAtual = null;

    salvarDados();

    if (paginaAtual === "disciplina-detalhe") {
        navegar("disciplinas");
    } else {
        atualizarTudo();
    }
}

$("semestre-atual").addEventListener("change", evento => {
    selecionarSemestre(evento.target.value);
});

$("form-semestre").addEventListener("submit", evento => {
    evento.preventDefault();

    const nome = $("semestre-nome").value.trim();
    const inicio = $("semestre-inicio").value;
    const fim = $("semestre-fim").value;

    if (!nome || dados.semestres.some(s => s.nome === nome)) {
        return notificar("Semestre já cadastrado ou inválido.", "error");
    }

    if (inicio && fim && fim < inicio) {
        return notificar("Confira as datas do semestre.", "error");
    }

    dados.semestres.push({ nome, inicio, fim });
    dados.semestreAtual = nome;

    salvarDados();
    fecharModal("modal-semestre");
    atualizarTudo();

    notificar("Semestre criado.");
});

function atualizarPerfil() {
    const nome = dados.perfil.nome || "Estudante";

    $("profile-name").textContent = nome;

    $("avatar").textContent = nome.charAt(0).toUpperCase();

    $("saudacao").textContent =
        `Olá, ${nome.split(" ")[0]}.`;

    $(".profile".startsWith("#") ? "profile" : "profile-name")
        .parentElement.querySelector("span").textContent =
            dados.perfil.curso || "Estudante";

    $("data-atual").textContent =
        new Date().toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

    $("config-nome").value = nome;
    $("config-curso").value = dados.perfil.curso;
    $("config-instituicao").value = dados.perfil.instituicao;

    $("config-nota").value = dados.preferencias.notaMinima;

    $("config-frequencia").value =
        dados.preferencias.frequenciaMinima;
}

$("form-perfil").addEventListener("submit", evento => {
    evento.preventDefault();

    const nome = $("config-nome").value.trim();

    if (!nome) return;

    dados.perfil = {
        nome,
        curso: $("config-curso").value.trim(),
        instituicao: $("config-instituicao").value.trim()
    };

    salvarDados();
    atualizarPerfil();

    notificar("Perfil atualizado.");
});

$("form-academico").addEventListener("submit", evento => {
    evento.preventDefault();

    dados.preferencias.notaMinima =
        numero($("config-nota").value);

    dados.preferencias.frequenciaMinima =
        numero($("config-frequencia").value);

    salvarDados();
    atualizarTudo();

    notificar("Preferências atualizadas.");
});


// ==========================================
// 8. HORÁRIO SEMANAL DINÂMICO
// ==========================================

function aulasDoSemestre() {
    return disciplinasAtuais().flatMap(d =>
        d.horarios.map(h => ({
            ...h,
            disciplina: d
        }))
    );
}

function atualizarHorario() {
    const aulas = aulasDoSemestre();

    if (!aulas.length) {
        $("grade-horaria").innerHTML =
            vazio("Adicione disciplinas com horários.");

        $("legenda-horario").innerHTML = "";

        return;
    }

    const ultimoDia = aulas.some(a => a.dia === 6)
        ? 6
        : 5;

    const limites = [...new Set(
        aulas.flatMap(a => [
            minutos(a.inicio),
            minutos(a.fim)
        ])
    )].sort((a, b) => a - b);

    const periodos = limites
        .slice(0, -1)
        .map((inicio, i) => ({
            inicio,
            fim: limites[i + 1]
        }))
        .filter(p => aulas.some(a =>
            minutos(a.inicio) < p.fim &&
            minutos(a.fim) > p.inicio
        ));

    let html = `
        <table class="schedule-table">
            <thead>
                <tr>
                    <th>Horário</th>
    `;

    for (let dia = 1; dia <= ultimoDia; dia++) {
        html += `<th>${dias[dia].split("-")[0]}</th>`;
    }

    html += "</tr></thead><tbody>";

    const ocupadas = new Set();

    periodos.forEach((periodo, indice) => {
        html += `
            <tr>
                <td>
                    ${formatarHora(periodo.inicio)}
                    – ${formatarHora(periodo.fim)}
                </td>
        `;

        for (let dia = 1; dia <= ultimoDia; dia++) {

            if (ocupadas.has(`${dia}-${indice}`)) {
                continue;
            }

            const aula = aulas.find(a =>
                a.dia === dia &&
                minutos(a.inicio) <= periodo.inicio &&
                minutos(a.fim) > periodo.inicio
            );

            if (!aula) {
                html += '<td class="schedule-empty"></td>';
                continue;
            }

            const d = aula.disciplina;

            let linhas = 1;

            for (
                let i = indice + 1;
                i < periodos.length &&
                periodos[i].inicio < minutos(aula.fim);
                i++
            ) {
                linhas++;
                ocupadas.add(`${dia}-${i}`);
            }

            html += `
                <td rowspan="${linhas}">
                    <button type="button"
                        class="schedule-class"
                        style="
                            --subject-color:${corValida(d.cor)};
                            width:100%;
                            height:100%;
                            min-height:${linhas * 43}px;
                            text-align:left;
                        "
                        data-action="abrir-disciplina"
                        data-id="${escapar(d.id)}">

                        <strong>
                            ${escapar(d.abreviacao || d.nome)}
                        </strong>

                        <small>
                            ${escapar(aula.inicio)} –
                            ${escapar(aula.fim)}
                        </small>

                        <small>
                            ${escapar(aula.sala)}
                            ${d.modalidade === "ead" ? " · EAD" : ""}
                        </small>

                    </button>
                </td>
            `;
        }

        html += "</tr>";
    });

    html += "</tbody></table>";

    $("grade-horaria").innerHTML = html;

    $("legenda-horario").innerHTML =
        disciplinasAtuais().map(d => `
            <span class="legend-item"
                style="--subject-color:${corValida(d.cor)}">
                <span class="legend-dot"></span>
                ${escapar(d.abreviacao || d.nome)}
            </span>
        `).join("");
}

function atualizarAulasHoje() {
    const dia = new Date().getDay();

    $("dia-semana").textContent = dias[dia];

    const aulas = aulasDoSemestre()
        .filter(a => a.dia === dia)
        .sort((a, b) => a.inicio.localeCompare(b.inicio));

    $("aulas-hoje").innerHTML = aulas.length
        ? aulas.map(a => `
            <div class="today-class"
                style="--subject-color:${corValida(a.disciplina.cor)}">

                <span class="class-indicator"></span>

                <div class="class-info">
                    <strong>${escapar(a.disciplina.nome)}</strong>
                    <small>${escapar(a.sala || "Sala não informada")}</small>
                </div>

                <span class="class-time">
                    ${escapar(a.inicio)} – ${escapar(a.fim)}
                </span>

            </div>
        `).join("")
        : vazio("Nenhuma aula prevista para hoje.");
}


// ==========================================
// 9. CADASTRO DE DISCIPLINAS
// ==========================================

function adicionarCampoHorario(horario = {}) {
    const clone = $("template-horario").content.cloneNode(true);

    const item = clone.querySelector(".horario-item");

    item.querySelector(".horario-dia").value =
        horario.dia || 1;

    item.querySelector(".horario-inicio").value =
        horario.inicio || "07:00";

    item.querySelector(".horario-fim").value =
        horario.fim || "08:40";

    item.querySelector(".horario-sala").value =
        horario.sala || "";

    item.querySelector(".remover-horario")
        .addEventListener("click", () => item.remove());

    $("disciplina-horarios").appendChild(clone);
}

$("adicionar-horario").addEventListener("click", () => {
    adicionarCampoHorario();
});

function abrirDisciplinaModal(id = null) {
    $("form-disciplina").reset();

    const d = id ? buscarDisciplina(id) : null;

    $("disciplina-id").value = d?.id || "";

    $("titulo-modal-disciplina").textContent =
        d ? "Editar disciplina" : "Nova disciplina";

    $("disciplina-nome").value = d?.nome || "";
    $("disciplina-codigo").value = d?.codigo || "";
    $("disciplina-abreviacao").value = d?.abreviacao || "";
    $("disciplina-professor").value = d?.professor || "";

    $("disciplina-semestre").value =
        d?.semestre || dados.semestreAtual;

    $("disciplina-modalidade").value =
        d?.modalidade || "presencial";

    $("disciplina-total-aulas").value =
        d?.totalAulas || "";

    $("disciplina-cor").value = d?.cor || "#6688B5";

    $("disciplina-horarios").innerHTML = "";
    $("aviso-conflito").hidden = true;

    if (d) {
        d.horarios.forEach(adicionarCampoHorario);
    } else {
        adicionarCampoHorario();
    }

    abrirModal("modal-disciplina");
}

function conflitoEntre(a, b) {
    return (
        a.dia === b.dia &&
        minutos(a.inicio) < minutos(b.fim) &&
        minutos(a.fim) > minutos(b.inicio)
    );
}

$("form-disciplina").addEventListener("submit", evento => {
    evento.preventDefault();

    const id = $("disciplina-id").value || gerarId();
    const anterior = buscarDisciplina(id);

    const horarios = $$("#disciplina-horarios .horario-item")
        .map(item => ({
            dia: numero(item.querySelector(".horario-dia").value),

            inicio: item.querySelector(".horario-inicio").value,

            fim: item.querySelector(".horario-fim").value,

            sala: item.querySelector(".horario-sala").value.trim()
        }));

    const nome = $("disciplina-nome").value.trim();

    if (!nome) {
        return notificar("Informe o nome da disciplina.", "error");
    }

    const semestre = $("disciplina-semestre").value;

    let conflito = "";

    horarios.forEach((h, i) => {
        if (minutos(h.fim) <= minutos(h.inicio)) {
            conflito = "O término deve ser posterior ao início.";
        }

        horarios.slice(i + 1).forEach(outro => {
            if (conflitoEntre(h, outro)) {
                conflito = "Existem horários sobrepostos nesta disciplina.";
            }
        });

        dados.disciplinas
            .filter(d =>
                d.id !== id &&
                d.semestre === semestre &&
                !d.arquivada
            )
            .forEach(d => {
                if (d.horarios.some(outro => conflitoEntre(h, outro))) {
                    conflito = `Conflito de horário com ${d.nome}.`;
                }
            });
    });

    if (conflito) {
        $("aviso-conflito").textContent = conflito;
        $("aviso-conflito").hidden = false;

        return;
    }

    const disciplina = {
        id,
        nome,
        codigo: $("disciplina-codigo").value.trim(),

        abreviacao: $("disciplina-abreviacao").value.trim(),

        professor: $("disciplina-professor").value.trim(),

        semestre,

        modalidade: $("disciplina-modalidade").value,

        totalAulas: numero($("disciplina-total-aulas").value) || null,

        cor: corValida($("disciplina-cor").value),

        arquivada: anterior?.arquivada || false,

        anotacoes: anterior?.anotacoes || "",

        horarios
    };

    if (anterior) {
        dados.disciplinas = dados.disciplinas.map(d =>
            d.id === id ? disciplina : d
        );
    } else {
        dados.disciplinas.push(disciplina);
    }

    salvarDados();

    fecharModal("modal-disciplina");

    atualizarTudo();

    notificar(
        anterior ? "Disciplina atualizada." : "Disciplina adicionada."
    );
});

function arquivarDisciplina(id) {
    const d = buscarDisciplina(id);

    if (!d) return;

    confirmar(
        d.arquivada ? "Restaurar disciplina" : "Arquivar disciplina",
        d.arquivada
            ? "A disciplina voltará a aparecer no semestre."
            : "Os dados serão preservados, mas a disciplina sairá da grade.",
        () => {
            if (d.arquivada) {
                const conflito = dados.disciplinas.some(outra =>
                    outra.id !== id &&
                    outra.semestre === d.semestre &&
                    !outra.arquivada &&
                    d.horarios.some(h =>
                        outra.horarios.some(o => conflitoEntre(h, o))
                    )
                );

                if (conflito) {
                    return notificar(
                        "Edite os horários antes de restaurar.",
                        "error"
                    );
                }
            }

            d.arquivada = !d.arquivada;

            salvarDados();
            atualizarTudo();

            notificar("Disciplina atualizada.");
        }
    );
}


// ==========================================
// 10. DESEMPENHO ACADÊMICO
// ==========================================

function desempenho(id) {
    const disciplina = buscarDisciplina(id);

    const notas = dados.notas.filter(n => n.disciplina === id);

    const faltas = dados.faltas
        .filter(f => f.disciplina === id)
        .reduce((soma, f) => soma + f.quantidade, 0);

    const total = notas.reduce(
        (soma, n) => soma + n.valor, 0
    );

    const obtido = notas.reduce(
        (soma, n) => soma + n.obtida, 0
    );

    const nota = total > 0 ? obtido / total * 10 : null;

    const aulas = disciplina?.totalAulas;

    const limite = aulas
        ? Math.floor(
            aulas * (100 - dados.preferencias.frequenciaMinima) / 100
        )
        : null;

    const restantes = limite !== null
        ? limite - faltas
        : null;

    const frequencia = aulas
        ? Math.max(0, (1 - faltas / aulas) * 100)
        : null;

    const pendencias = dados.tarefas.filter(t =>
        t.disciplina === id && !t.concluida
    ).length;

    return {
        notas,
        faltas,
        total,
        obtido,
        nota,
        limite,
        restantes,
        frequencia,
        pendencias
    };
}

function cartaoDisciplina(d) {
    const p = desempenho(d.id);

    const nota = p.nota === null
        ? "—"
        : p.nota.toFixed(1).replace(".", ",");

    return `
        <article class="subject-card ${d.arquivada ? "archived" : ""}"
            style="--subject-color:${corValida(d.cor)}"
            data-action="abrir-disciplina"
            data-id="${escapar(d.id)}"
            tabindex="0"
            role="button">

            <div class="subject-card-header">
                <div>
                    <h3>${escapar(d.nome)}</h3>

                    <p>
                        ${escapar(d.professor || "Professor não informado")}
                    </p>
                </div>

                <span class="subject-icon">${icone("book")}</span>
            </div>

            <div class="subject-stats">
                <div class="subject-stat">
                    <span>Nota parcial</span>
                    <strong>${nota}</strong>
                </div>

                <div class="subject-stat">
                    <span>Faltas</span>
                    <strong>${p.faltas}</strong>
                </div>
            </div>

            <div>
                <div class="progress-label">
                    <span>Aproveitamento</span>
                    <span>
                        ${p.nota === null
                            ? "Sem avaliações"
                            : (p.nota * 10).toFixed(0) + "%"}
                    </span>
                </div>

                <div class="progress-bar">
                    <div class="progress-fill"
                        style="width:${p.nota === null
                            ? 0
                            : Math.min(100, p.nota * 10)}%">
                    </div>
                </div>
            </div>

            <div class="subject-footer">
                <span>${p.pendencias} tarefa(s) pendente(s)</span>
                ${icone("arrow")}
            </div>
        </article>
    `;
}

function atualizarDisciplinas() {
    const busca = $("buscar-disciplina").value
        .trim().toLowerCase();

    const filtro = $("filtro-disciplinas").value;

    const lista = dados.disciplinas.filter(d =>
        d.semestre === dados.semestreAtual &&
        (
            filtro === "todas" ||
            (filtro === "ativas" && !d.arquivada) ||
            (filtro === "arquivadas" && d.arquivada)
        ) &&
        d.nome.toLowerCase().includes(busca)
    );

    $("lista-disciplinas").innerHTML =
        lista.map(cartaoDisciplina).join("")
        || vazio("Nenhuma disciplina encontrada.");

    $("disciplinas-dashboard").innerHTML =
        disciplinasAtuais().map(cartaoDisciplina).join("")
        || vazio("Nenhuma disciplina neste semestre.");
}

$("buscar-disciplina").addEventListener(
    "input",
    atualizarDisciplinas
);

$("filtro-disciplinas").addEventListener(
    "change",
    atualizarDisciplinas
);

function abrirDisciplina(id) {
    if (!buscarDisciplina(id)) return;

    disciplinaAtual = id;
    abaDisciplina = "atividades";

    navegar("disciplina-detalhe");
}

function atualizarDetalhe() {
    const d = buscarDisciplina(disciplinaAtual);

    if (!d) return;

    const p = desempenho(d.id);

    $("disciplina-cabecalho").innerHTML = `
        <div class="subject-detail-header"
            style="--subject-color:${corValida(d.cor)}">

            <div class="subject-detail-info">

                <span class="subject-icon">${icone("book")}</span>

                <div>
                    <p class="eyebrow">
                        ${escapar(d.codigo || d.semestre)}
                    </p>

                    <h1>${escapar(d.nome)}</h1>

                    <div class="subject-detail-meta">
                        <span>
                            ${escapar(d.professor || "Professor não informado")}
                        </span>

                        <span>${escapar(d.modalidade.toUpperCase())}</span>
                    </div>

                </div>

            </div>

            <div class="button-group">

                <button class="btn secondary"
                    data-action="editar-disciplina"
                    data-id="${escapar(d.id)}">
                    Editar disciplina
                </button>

                <button class="btn secondary"
                    data-action="arquivar-disciplina"
                    data-id="${escapar(d.id)}">
                    ${d.arquivada ? "Restaurar" : "Arquivar"}
                </button>

            </div>

        </div>
    `;

    $("disciplina-resumo").innerHTML = `
        <article class="summary-card">
            <span>Nota parcial</span>

            <h2>
                ${p.nota === null ? "—" : p.nota.toFixed(1)}
            </h2>

            <small>
                Média mínima: ${dados.preferencias.notaMinima}
            </small>
        </article>

        <article class="summary-card">
            <span>Faltas registradas</span>
            <h2>${p.faltas}</h2>

            <small>
                ${p.restantes === null
                    ? "Carga horária não informada"
                    : p.restantes < 0
                        ? "Limite ultrapassado"
                        : `${p.restantes} faltas restantes`}
            </small>
        </article>

        <article class="summary-card">
            <span>Frequência projetada</span>

            <h2>
                ${p.frequencia === null
                    ? "—"
                    : p.frequencia.toFixed(1) + "%"}
            </h2>

            <small>Considerando o total previsto de aulas</small>
        </article>

        <article class="summary-card">
            <span>Tarefas pendentes</span>
            <h2>${p.pendencias}</h2>
        </article>
    `;

    $$("[data-subject-tab]").forEach(botao => {
        botao.classList.toggle(
            "active",
            botao.dataset.subjectTab === abaDisciplina
        );
    });

    atualizarAbaDisciplina();
}

function atualizarAbaDisciplina() {
    const d = buscarDisciplina(disciplinaAtual);

    if (!d) return;

    let html = "";

    if (abaDisciplina === "atividades") {

        const tarefas = dados.tarefas
            .filter(t => t.disciplina === d.id)
            .sort(ordenarTarefas);

        html = `
            <article class="panel">
                <div class="panel-heading">
                    <h2>Atividades</h2>

                    <button class="btn primary"
                        data-action="nova-tarefa"
                        data-disciplina="${escapar(d.id)}">
                        + Nova tarefa
                    </button>
                </div>

                ${tarefas.map(cartaoTarefa).join("")
                    || vazio("Nenhuma atividade cadastrada.")}
            </article>
        `;
    }

    if (abaDisciplina === "notas") {

        const notas = dados.notas.filter(n => n.disciplina === d.id);
        const p = desempenho(d.id);

        html = `
            <article class="panel">

                <div class="panel-heading">
                    <h2>Avaliações</h2>

                    <button class="btn primary"
                        data-action="nova-nota"
                        data-disciplina="${escapar(d.id)}">
                        + Registrar nota
                    </button>
                </div>

                <div class="table-scroll">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Avaliação</th>
                                <th>Valor</th>
                                <th>Nota obtida</th>
                                <th>Data</th>
                                <th></th>
                            </tr>
                        </thead>

                        <tbody>
                            ${notas.map(n => `
                                <tr>
                                    <td>${escapar(n.titulo)}</td>
                                    <td>${n.valor}</td>
                                    <td>${n.obtida}</td>
                                    <td>${dataFormatada(n.data)}</td>

                                    <td>
                                        ${botoesRegistro("nota", n.id)}
                                    </td>
                                </tr>
                            `).join("") || `
                                <tr>
                                    <td colspan="5" class="empty-state">
                                        Nenhuma nota registrada.
                                    </td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>

                <p class="form-hint" style="margin-top:16px">
                    Pontos obtidos: ${p.obtido} de ${p.total} avaliados.
                    A nota parcial considera somente avaliações registradas.
                </p>

            </article>
        `;
    }

    if (abaDisciplina === "faltas") {

        const faltas = dados.faltas.filter(f => f.disciplina === d.id);

        html = `
            <article class="panel">

                <div class="panel-heading">
                    <h2>Registro de faltas</h2>

                    <button class="btn primary"
                        data-action="nova-falta"
                        data-disciplina="${escapar(d.id)}">
                        + Registrar falta
                    </button>
                </div>

                <p class="form-hint" style="margin-bottom:16px">
                    Total de aulas:
                    ${d.totalAulas || "Não informado"}.
                    Edite a disciplina para informar a carga horária.
                </p>

                <div class="table-scroll">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Quantidade</th>
                                <th>Observação</th>
                                <th></th>
                            </tr>
                        </thead>

                        <tbody>
                            ${faltas.map(f => `
                                <tr>
                                    <td>${dataFormatada(f.data)}</td>
                                    <td>${f.quantidade}</td>
                                    <td>${escapar(f.observacao)}</td>

                                    <td>
                                        ${botoesRegistro("falta", f.id)}
                                    </td>
                                </tr>
                            `).join("") || `
                                <tr>
                                    <td colspan="4" class="empty-state">
                                        Nenhuma falta registrada.
                                    </td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>

            </article>
        `;
    }

    if (abaDisciplina === "anotacoes") {

        html = `
            <article class="panel">
                <div class="panel-heading">
                    <h2>Minhas anotações</h2>

                    <button class="btn primary"
                        data-action="salvar-anotacoes">
                        Salvar anotações
                    </button>
                </div>

                <textarea class="notes-editor"
                    id="editor-anotacoes"
                    placeholder="Conteúdos, dúvidas, links e materiais..."
                >${escapar(d.anotacoes)}</textarea>
            </article>
        `;
    }

    $("disciplina-conteudo").innerHTML = html;
}

function botoesRegistro(tipo, id) {
    return `
        <div class="item-actions" style="justify-content:flex-end">
            <button data-action="editar-${tipo}"
                data-id="${escapar(id)}"
                aria-label="Editar">
                ${icone("edit")}
            </button>

            <button data-action="excluir-${tipo}"
                data-id="${escapar(id)}"
                aria-label="Excluir">
                ${icone("trash")}
            </button>
        </div>
    `;
}


// ==========================================
// 11. TAREFAS
// ==========================================

function preencherDisciplinasSelect(id, selecionada = "") {
    const lista = disciplinasAtuais();

    if (selecionada && !lista.some(d => d.id === selecionada)) {
        const anterior = buscarDisciplina(selecionada);

        if (anterior) lista.push(anterior);
    }

    $(id).innerHTML = `
        <option value="">Selecione uma disciplina</option>

        ${lista.map(d => `
            <option value="${escapar(d.id)}">
                ${escapar(d.nome)}
            </option>
        `).join("")}
    `;

    $(id).value = selecionada;
}

function abrirTarefaModal(id = null, disciplina = "") {
    $("form-tarefa").reset();

    const t = dados.tarefas.find(t => t.id === id);

    if (!disciplinasAtuais().length && !t && !disciplina) {
        return notificar("Cadastre uma disciplina primeiro.", "warning");
    }

    $("tarefa-id").value = t?.id || "";
    $("tarefa-titulo").value = t?.titulo || "";

    $("titulo-modal-tarefa").textContent =
        t ? "Editar tarefa" : "Nova tarefa";

    preencherDisciplinasSelect(
        "tarefa-disciplina",
        t?.disciplina || disciplina
    );

    $("tarefa-tipo").value = t?.tipo || "atividade";
    $("tarefa-prazo").value = t?.prazo || "";
    $("tarefa-prioridade").value = t?.prioridade || "normal";
    $("tarefa-descricao").value = t?.descricao || "";

    abrirModal("modal-tarefa");
}

$("form-tarefa").addEventListener("submit", evento => {
    evento.preventDefault();

    const id = $("tarefa-id").value || gerarId();

    const anterior = dados.tarefas.find(t => t.id === id);

    const titulo = $("tarefa-titulo").value.trim();

    if (!titulo) return;

    const tarefa = {
        id,
        titulo,
        disciplina: $("tarefa-disciplina").value,
        tipo: $("tarefa-tipo").value,
        prazo: $("tarefa-prazo").value,
        prioridade: $("tarefa-prioridade").value,
        descricao: $("tarefa-descricao").value.trim(),
        concluida: anterior?.concluida || false
    };

    if (anterior) {
        dados.tarefas = dados.tarefas.map(t =>
            t.id === id ? tarefa : t
        );
    } else {
        dados.tarefas.push(tarefa);
    }

    salvarDados();
    fecharModal("modal-tarefa");
    atualizarTudo();

    notificar("Tarefa salva.");
});

function ordenarTarefas(a, b) {
    return (a.prazo || "9999-12-31")
        .localeCompare(b.prazo || "9999-12-31");
}

function tarefasAtuais() {
    const ids = disciplinasAtuais().map(d => d.id);

    return dados.tarefas.filter(t =>
        ids.includes(t.disciplina)
    );
}

function cartaoTarefa(t) {
    const d = buscarDisciplina(t.disciplina);

    const atrasada =
        !t.concluida && t.prazo && t.prazo < hoje();

    return `
        <div class="task-item ${t.concluida ? "completed" : ""}">

            <input type="checkbox"
                class="task-check"
                data-task-check="${escapar(t.id)}"
                aria-label="Marcar tarefa como concluída"
                ${t.concluida ? "checked" : ""}>

            <div class="task-content">

                <div class="task-title">
                    ${escapar(t.titulo)}
                </div>

                <div class="task-meta">

                    <span class="legend-dot"
                        style="--subject-color:${corValida(d?.cor)}">
                    </span>

                    <span>
                        ${escapar(d?.abreviacao || d?.nome || "Disciplina")}
                    </span>

                    <span>
                        ${escapar(t.tipo)}
                    </span>

                    ${t.prioridade === "alta"
                        ? '<span class="badge alta">Alta</span>'
                        : ""}

                    <span class="${atrasada ? "overdue" : ""}">
                        ${atrasada ? "Atrasada · " : ""}
                        ${dataFormatada(t.prazo)}
                    </span>

                </div>

                ${t.descricao
                    ? `<p class="form-hint"
                        style="white-space:pre-wrap;margin-top:6px">
                        ${escapar(t.descricao)}
                       </p>`
                    : ""}
            </div>

            ${botoesRegistro("tarefa", t.id)}

        </div>
    `;
}

function atualizarTarefas() {
    const lista = tarefasAtuais();

    const filtradas = lista.filter(t =>
        filtroTarefas === "todas" ||
        (filtroTarefas === "pendentes" && !t.concluida) ||
        (filtroTarefas === "concluidas" && t.concluida)
    ).sort(ordenarTarefas);

    $("lista-tarefas-dashboard").innerHTML =
        filtradas.map(cartaoTarefa).join("")
        || vazio("Nenhuma tarefa nesta visualização.");

    const pendentes = lista
        .filter(t => !t.concluida)
        .sort(ordenarTarefas);

    $("dashboard-pendencias").textContent = pendentes.length;

    $("dashboard-prazo").textContent =
        pendentes.length && pendentes[0].prazo
            ? `Próximo prazo: ${dataFormatada(pendentes[0].prazo)}`
            : "Nenhuma entrega com prazo definido";

    $$("[data-task-filter]").forEach(botao => {
        botao.classList.toggle(
            "active",
            botao.dataset.taskFilter === filtroTarefas
        );
    });
}


// ==========================================
// 12. NOTAS
// ==========================================

function abrirNotaModal(id = null, disciplina = "") {
    $("form-nota").reset();

    const n = dados.notas.find(n => n.id === id);

    $("nota-id").value = n?.id || "";

    preencherDisciplinasSelect(
        "nota-disciplina",
        n?.disciplina || disciplina
    );

    $("nota-titulo").value = n?.titulo || "";
    $("nota-valor").value = n?.valor ?? "";
    $("nota-obtida").value = n?.obtida ?? "";
    $("nota-data").value = n?.data || hoje();

    abrirModal("modal-nota");
}

$("form-nota").addEventListener("submit", evento => {
    evento.preventDefault();

    const valor = numero($("nota-valor").value);
    const obtida = numero($("nota-obtida").value);

    if (valor <= 0 || obtida < 0 || obtida > valor) {
        return notificar("Confira os valores da avaliação.", "error");
    }

    const nota = {
        id: $("nota-id").value || gerarId(),
        disciplina: $("nota-disciplina").value,
        titulo: $("nota-titulo").value.trim(),
        valor,
        obtida,
        data: $("nota-data").value
    };

    if (!nota.titulo) return;

    salvarRegistro("notas", nota);

    fecharModal("modal-nota");
    atualizarTudo();

    notificar("Nota registrada.");
});


// ==========================================
// 13. FALTAS
// ==========================================

function abrirFaltaModal(id = null, disciplina = "") {
    $("form-falta").reset();

    const f = dados.faltas.find(f => f.id === id);

    $("falta-id").value = f?.id || "";

    preencherDisciplinasSelect(
        "falta-disciplina",
        f?.disciplina || disciplina
    );

    $("falta-data").value = f?.data || hoje();

    $("falta-quantidade").value = f?.quantidade || 1;

    $("falta-observacao").value = f?.observacao || "";

    abrirModal("modal-falta");
}

$("form-falta").addEventListener("submit", evento => {
    evento.preventDefault();

    const quantidade = numero($("falta-quantidade").value);

    if (!Number.isInteger(quantidade) || quantidade < 1) {
        return notificar("Informe uma quantidade válida.", "error");
    }

    const falta = {
        id: $("falta-id").value || gerarId(),
        disciplina: $("falta-disciplina").value,
        data: $("falta-data").value,
        quantidade,
        observacao: $("falta-observacao").value.trim()
    };

    salvarRegistro("faltas", falta);

    fecharModal("modal-falta");
    atualizarTudo();

    notificar("Falta registrada.");
});

function salvarRegistro(colecao, registro) {
    const lista = dados[colecao];
    const indice = lista.findIndex(r => r.id === registro.id);

    if (indice >= 0) {
        lista[indice] = registro;
    } else {
        lista.push(registro);
    }

    salvarDados();
}

function excluirRegistro(colecao, id) {
    confirmar(
        "Excluir registro",
        "Deseja realmente excluir este registro?",
        () => {
            dados[colecao] = dados[colecao].filter(r => r.id !== id);

            salvarDados();
            atualizarTudo();

            notificar("Registro excluído.");
        }
    );
}


// ==========================================
// 14. FINANÇAS PESSOAIS
// ==========================================

const categoriasDespesas = [
    "Moradia",
    "Alimentação",
    "Transporte",
    "Educação",
    "Saúde",
    "Delivery",
    "Streaming",
    "Compras",
    "Lazer",
    "Outros"
];

const categoriasReceitas = [
    "Salário",
    "Auxílio estudantil",
    "Mesada",
    "Reembolso",
    "Outros"
];

function saldoPessoal() {
    return dados.financeiro.movimentacoes.reduce(
        (saldo, m) => saldo +
            (m.tipo === "receita" ? m.valor : -m.valor),
        dados.financeiro.saldoInicial
    );
}

function atualizarCategorias(selecionada = "") {
    const tipo = $("movimentacao-tipo").value;

    const lista = tipo === "receita"
        ? [...categoriasReceitas]
        : [...categoriasDespesas];

    if (selecionada && !lista.includes(selecionada)) {
        lista.push(selecionada);
    }

    $("movimentacao-categoria").innerHTML =
        lista.map(c => `
            <option value="${escapar(c)}">
                ${escapar(c)}
            </option>
        `).join("");

    if (selecionada) {
        $("movimentacao-categoria").value = selecionada;
    }
}

$("movimentacao-tipo").addEventListener("change", () => {
    atualizarCategorias();
});

function abrirMovimentacaoModal(id = null) {
    $("form-movimentacao").reset();

    const m = dados.financeiro.movimentacoes
        .find(m => m.id === id);

    $("movimentacao-id").value = m?.id || "";
    $("movimentacao-tipo").value = m?.tipo || "despesa";

    $("movimentacao-descricao").value = m?.descricao || "";
    $("movimentacao-valor").value = m?.valor ?? "";
    $("movimentacao-data").value = m?.data || hoje();

    atualizarCategorias(m?.categoria);

    abrirModal("modal-movimentacao");
}

$("form-movimentacao").addEventListener("submit", evento => {
    evento.preventDefault();

    const m = {
        id: $("movimentacao-id").value || gerarId(),
        tipo: $("movimentacao-tipo").value,
        descricao: $("movimentacao-descricao").value.trim(),
        categoria: $("movimentacao-categoria").value,
        valor: numero($("movimentacao-valor").value),
        data: $("movimentacao-data").value
    };

    if (m.valor <= 0 || !m.descricao) {
        return notificar("Preencha os dados corretamente.", "error");
    }

    salvarMovimentacao("financeiro", m);

    fecharModal("modal-movimentacao");
    atualizarTudo();

    notificar("Movimentação registrada.");
});

function salvarMovimentacao(conta, registro) {
    const lista = dados[conta].movimentacoes;

    const indice = lista.findIndex(m => m.id === registro.id);

    if (indice >= 0) {
        lista[indice] = registro;
    } else {
        lista.push(registro);
    }

    salvarDados();
}

function atualizarFinanceiro() {
    const mes = $("mes-financeiro").value;
    const filtro = $("filtro-movimentacoes").value;

    const mensais = dados.financeiro.movimentacoes.filter(m =>
        !mes || m.data.startsWith(mes)
    );

    const receitas = mensais
        .filter(m => m.tipo === "receita")
        .reduce((total, m) => total + m.valor, 0);

    const despesas = mensais
        .filter(m => m.tipo === "despesa")
        .reduce((total, m) => total + m.valor, 0);

    const saldo = saldoPessoal();

    $("saldo-pessoal").textContent = moeda(saldo);
    $("dashboard-saldo").textContent = moeda(saldo);

    $("total-receitas").textContent = moeda(receitas);
    $("total-despesas").textContent = moeda(despesas);

    const lista = mensais
        .filter(m => filtro === "todas" || m.tipo === filtro)
        .sort((a, b) => b.data.localeCompare(a.data));

    $("lista-movimentacoes").innerHTML =
        lista.map(m => `
            <tr>
                <td>${escapar(m.descricao)}</td>
                <td>${escapar(m.categoria)}</td>
                <td>${dataFormatada(m.data)}</td>

                <td class="amount ${m.tipo === "receita"
                    ? "positive"
                    : "negative"}">
                    ${m.tipo === "receita" ? "+" : "-"}
                    ${moeda(m.valor)}
                </td>

                <td>${botoesRegistro("movimentacao", m.id)}</td>
            </tr>
        `).join("") || `
            <tr>
                <td colspan="5" class="empty-state">
                    Nenhuma movimentação neste período.
                </td>
            </tr>
        `;

    const categorias = new Map();

    mensais.filter(m => m.tipo === "despesa").forEach(m => {
        categorias.set(
            m.categoria,
            (categorias.get(m.categoria) || 0) + m.valor
        );
    });

    $("despesas-categoria").innerHTML =
        [...categorias.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([categoria, valor]) => `
                <div class="category-item">

                    <div class="category-header">
                        <span>${escapar(categoria)}</span>
                        <span>${moeda(valor)}</span>
                    </div>

                    <div class="category-bar">
                        <div class="category-fill"
                            style="width:${despesas
                                ? valor / despesas * 100
                                : 0}%">
                        </div>
                    </div>

                </div>
            `).join("") || vazio("Nenhuma despesa registrada.");
}

$("mes-financeiro").addEventListener("change", atualizarFinanceiro);

$("filtro-movimentacoes").addEventListener(
    "change",
    atualizarFinanceiro
);


// ==========================================
// 15. HISTÓRICO FINANCEIRO SEPARADO
// ==========================================

const nomesTiposApostas = {
    ganho: "Ganho",
    perda: "Perda",
    deposito: "Depósito",
    saque: "Saque"
};

function abrirApostaModal(id = null) {
    $("form-aposta").reset();

    const m = dados.apostas.movimentacoes
        .find(m => m.id === id);

    $("aposta-id").value = m?.id || "";
    $("aposta-tipo").value = m?.tipo || "perda";
    $("aposta-descricao").value = m?.descricao || "";
    $("aposta-valor").value = m?.valor ?? "";
    $("aposta-data").value = m?.data || hoje();

    abrirModal("modal-aposta");
}

$("form-aposta").addEventListener("submit", evento => {
    evento.preventDefault();

    const m = {
        id: $("aposta-id").value || gerarId(),
        tipo: $("aposta-tipo").value,
        descricao: $("aposta-descricao").value.trim(),
        valor: numero($("aposta-valor").value),
        data: $("aposta-data").value
    };

    if (m.valor <= 0) {
        return notificar("Informe um valor válido.", "error");
    }

    salvarMovimentacao("apostas", m);

    fecharModal("modal-aposta");
    atualizarTudo();

    notificar("Registro financeiro salvo.");
});

function atualizarApostas() {
    const registros = dados.apostas.movimentacoes;

    const mes = $("mes-apostas").value;
    const filtro = $("filtro-apostas").value;

    const mensais = registros.filter(m =>
        !mes || m.data.startsWith(mes)
    );

    const ganhos = mensais
        .filter(m => m.tipo === "ganho")
        .reduce((total, m) => total + m.valor, 0);

    const perdas = mensais
        .filter(m => m.tipo === "perda")
        .reduce((total, m) => total + m.valor, 0);

    const saldo = registros.reduce(
        (total, m) => total +
            (
                m.tipo === "ganho" || m.tipo === "deposito"
                    ? m.valor
                    : -m.valor
            ),
        dados.apostas.saldoInicial
    );

    $("saldo-apostas").textContent = moeda(saldo);
    $("total-ganhos").textContent = moeda(ganhos);
    $("total-perdas").textContent = moeda(perdas);
    $("resultado-apostas").textContent = moeda(ganhos - perdas);

    const lista = mensais
        .filter(m => filtro === "todos" || filtro === m.tipo)
        .sort((a, b) => b.data.localeCompare(a.data));

    $("lista-apostas").innerHTML = lista.map(m => {
        const entrada =
            m.tipo === "ganho" || m.tipo === "deposito";

        return `
            <tr>
                <td>${escapar(m.descricao || "Sem descrição")}</td>

                <td>
                    <span class="badge">
                        ${escapar(nomesTiposApostas[m.tipo])}
                    </span>
                </td>

                <td>${dataFormatada(m.data)}</td>

                <td class="amount">
                    ${entrada ? "+" : "-"} ${moeda(m.valor)}
                </td>

                <td>${botoesRegistro("aposta", m.id)}</td>
            </tr>
        `;
    }).join("") || `
        <tr>
            <td colspan="5" class="empty-state">
                Nenhum registro neste período.
            </td>
        </tr>
    `;
}

$("mes-apostas").addEventListener("change", atualizarApostas);

$("filtro-apostas").addEventListener(
    "change",
    atualizarApostas
);

function excluirMovimentacao(conta, id) {
    confirmar(
        "Excluir movimentação",
        "O saldo será recalculado após a exclusão.",
        () => {
            dados[conta].movimentacoes =
                dados[conta].movimentacoes.filter(m => m.id !== id);

            salvarDados();
            atualizarTudo();

            notificar("Movimentação excluída.");
        }
    );
}


// ==========================================
// 16. AJUSTAR SALDOS
// ==========================================

function abrirSaldoModal(tipo) {
    $("saldo-tipo").value = tipo;

    $("saldo-valor").value =
        dados[tipo].saldoInicial;

    abrirModal("modal-saldo");
}

$("form-saldo").addEventListener("submit", evento => {
    evento.preventDefault();

    const tipo = $("saldo-tipo").value;

    if (!["financeiro", "apostas"].includes(tipo)) return;

    dados[tipo].saldoInicial = numero($("saldo-valor").value);

    salvarDados();
    fecharModal("modal-saldo");

    atualizarTudo();

    notificar("Saldo inicial atualizado.");
});


// ==========================================
// 17. BACKUP
// ==========================================

function backupValido(objeto) {
    if (!objeto || typeof objeto !== "object") return false;

    const texto = x => typeof x === "string";

    const valor = x =>
        typeof x === "number" && Number.isFinite(x);

    const array = x => Array.isArray(x);

    const data = x =>
        texto(x) && /^\d{4}-\d{2}-\d{2}$/.test(x);

    const hora = x =>
        texto(x) && /^([01]\d|2[0-3]):[0-5]\d$/.test(x);

    const contaValida = (conta, tipos) =>
        conta &&
        valor(conta.saldoInicial) &&
        array(conta.movimentacoes) &&
        conta.movimentacoes.every(m =>
            m &&
            texto(m.id) &&
            texto(m.descricao) &&
            tipos.includes(m.tipo) &&
            valor(m.valor) &&
            m.valor > 0 &&
            data(m.data)
        );

    return Boolean(
        objeto.versao === 1 &&

        objeto.perfil &&
        texto(objeto.perfil.nome) &&
        texto(objeto.perfil.curso) &&
        texto(objeto.perfil.instituicao) &&

        objeto.preferencias &&
        ["light", "dark"].includes(objeto.preferencias.tema) &&
        valor(objeto.preferencias.notaMinima) &&
        objeto.preferencias.notaMinima >= 0 &&
        objeto.preferencias.notaMinima <= 10 &&

        valor(objeto.preferencias.frequenciaMinima) &&
        objeto.preferencias.frequenciaMinima >= 0 &&
        objeto.preferencias.frequenciaMinima <= 100 &&

        array(objeto.semestres) &&
        objeto.semestres.every(s =>
            s && texto(s.nome) && texto(s.inicio) && texto(s.fim)
        ) &&

        objeto.semestres.some(s => s.nome === objeto.semestreAtual) &&

        array(objeto.disciplinas) &&
        objeto.disciplinas.every(d =>
            d &&
            texto(d.id) &&
            texto(d.nome) &&
            texto(d.codigo) &&
            texto(d.professor) &&
            texto(d.abreviacao) &&
            texto(d.anotacoes) &&
            ["presencial", "ead", "hibrida"].includes(d.modalidade) &&
            objeto.semestres.some(s => s.nome === d.semestre) &&
            (d.totalAulas === null ||
                (Number.isInteger(d.totalAulas) && d.totalAulas > 0)) &&
            array(d.horarios) &&
            d.horarios.every(h =>
                h &&
                Number.isInteger(h.dia) &&
                h.dia >= 1 &&
                h.dia <= 6 &&
                hora(h.inicio) &&
                hora(h.fim) &&
                minutos(h.inicio) < minutos(h.fim) &&
                texto(h.sala)
            )
        ) &&

        array(objeto.tarefas) &&
        objeto.tarefas.every(t =>
            t && texto(t.id) && texto(t.titulo) &&
            texto(t.descricao) &&
            texto(t.prazo) &&
            objeto.disciplinas.some(d => d.id === t.disciplina)
        ) &&

        array(objeto.notas) &&
        objeto.notas.every(n =>
            n && texto(n.id) && texto(n.titulo) &&
            valor(n.valor) && n.valor > 0 &&
            valor(n.obtida) && n.obtida >= 0 &&
            n.obtida <= n.valor &&
            texto(n.data) &&
            objeto.disciplinas.some(d => d.id === n.disciplina)
        ) &&

        array(objeto.faltas) &&
        objeto.faltas.every(f =>
            f && texto(f.id) &&
            Number.isInteger(f.quantidade) &&
            f.quantidade > 0 &&
            data(f.data) &&
            texto(f.observacao) &&
            objeto.disciplinas.some(d => d.id === f.disciplina)
        ) &&

        contaValida(objeto.financeiro, ["receita", "despesa"]) &&

        contaValida(
            objeto.apostas,
            ["ganho", "perda", "deposito", "saque"]
        )
    );
}

$("exportar-dados").addEventListener("click", () => {
    const blob = new Blob(
        [JSON.stringify(dados, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `organizacao-backup-${hoje()}.json`;

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    notificar("Backup exportado.");
});

$("importar-dados").addEventListener("click", () => {
    $("arquivo-backup").click();
});

$("arquivo-backup").addEventListener("change", async evento => {
    const arquivo = evento.target.files[0];

    if (!arquivo) return;

    try {
        const importado = JSON.parse(await arquivo.text());

        if (!backupValido(importado)) {
            throw new Error("Formato de backup inválido.");
        }

        confirmar(
            "Importar backup",
            "O backup substituirá os dados atuais. Deseja continuar?",
            () => {
                dados = importado;

                disciplinaAtual = null;

                salvarDados();
                aplicarTema();

                navegar("dashboard");

                notificar("Backup importado.");
            }
        );

    } catch (erro) {
        notificar("Arquivo de backup inválido.", "error");
    }

    evento.target.value = "";
});


// ==========================================
// 18. EVENTOS GERAIS
// ==========================================

document.addEventListener("click", evento => {

    const botao = evento.target.closest(
        "[data-action], [data-page], [data-theme-option]," +
        "[data-task-filter], [data-subject-tab], [data-finance-tab]"
    );

    if (!botao) return;

    if (botao.dataset.page) {
        navegar(botao.dataset.page);
        return;
    }

    if (botao.dataset.themeOption) {
        alterarTema(botao.dataset.themeOption);
        return;
    }

    if (botao.dataset.taskFilter) {
        filtroTarefas = botao.dataset.taskFilter;
        atualizarTarefas();
        return;
    }

    if (botao.dataset.subjectTab) {
        abaDisciplina = botao.dataset.subjectTab;
        atualizarDetalhe();
        return;
    }

    if (botao.dataset.financeTab) {

        const pessoal =
            botao.dataset.financeTab === "pessoal";

        $("financeiro-pessoal").hidden = !pessoal;
        $("financeiro-apostas").hidden = pessoal;

        $$("[data-finance-tab]").forEach(b => {
            b.classList.toggle("active", b === botao);
        });

        return;
    }

    const acao = botao.dataset.action;
    const id = botao.dataset.id;

    const disciplina = botao.dataset.disciplina || "";

    switch (acao) {

        case "nova-disciplina":
            abrirDisciplinaModal();
            break;

        case "editar-disciplina":
            abrirDisciplinaModal(id);
            break;

        case "abrir-disciplina":
            abrirDisciplina(id);
            break;

        case "arquivar-disciplina":
            arquivarDisciplina(id);
            break;

        case "editar-horarios":
            navegar("disciplinas");
            notificar(
                "Abra uma disciplina e selecione Editar disciplina."
            );
            break;

        case "nova-tarefa":
            abrirTarefaModal(null, disciplina);
            break;

        case "editar-tarefa":
            abrirTarefaModal(id);
            break;

        case "excluir-tarefa":
            excluirRegistro("tarefas", id);
            break;

        case "nova-nota":
            abrirNotaModal(null, disciplina);
            break;

        case "editar-nota":
            abrirNotaModal(id);
            break;

        case "excluir-nota":
            excluirRegistro("notas", id);
            break;

        case "nova-falta":
            abrirFaltaModal(null, disciplina);
            break;

        case "editar-falta":
            abrirFaltaModal(id);
            break;

        case "excluir-falta":
            excluirRegistro("faltas", id);
            break;

        case "nova-movimentacao":
            abrirMovimentacaoModal();
            break;

        case "editar-movimentacao":
            abrirMovimentacaoModal(id);
            break;

        case "excluir-movimentacao":
            excluirMovimentacao("financeiro", id);
            break;

        case "novo-resultado":
            abrirApostaModal();
            break;

        case "editar-aposta":
            abrirApostaModal(id);
            break;

        case "excluir-aposta":
            excluirMovimentacao("apostas", id);
            break;

        case "editar-saldo-pessoal":
            abrirSaldoModal("financeiro");
            break;

        case "editar-saldo-apostas":
            abrirSaldoModal("apostas");
            break;

        case "novo-semestre":
            $("form-semestre").reset();
            abrirModal("modal-semestre");
            break;

        case "selecionar-semestre":
            selecionarSemestre(id);
            break;

        case "salvar-anotacoes": {
            const d = buscarDisciplina(disciplinaAtual);

            if (d && $("editor-anotacoes")) {
                d.anotacoes = $("editor-anotacoes").value;

                salvarDados();

                notificar("Anotações salvas.");
            }

            break;
        }
    }
});

document.addEventListener("change", evento => {
    const id = evento.target.dataset.taskCheck;

    if (!id) return;

    const tarefa = dados.tarefas.find(t => t.id === id);

    if (!tarefa) return;

    tarefa.concluida = evento.target.checked;

    salvarDados();
    atualizarTudo();
});

document.addEventListener("keydown", evento => {
    const elemento = evento.target;

    if (
        elemento.matches(".subject-card") &&
        ["Enter", " "].includes(evento.key)
    ) {
        evento.preventDefault();
        abrirDisciplina(elemento.dataset.id);
    }
});


// ==========================================
// 19. ATUALIZAÇÃO GERAL
// ==========================================

function atualizarTudo() {
    atualizarSemestres();
    atualizarPerfil();

    atualizarHorario();
    atualizarAulasHoje();
    atualizarTarefas();
    atualizarDisciplinas();

    atualizarFinanceiro();
    atualizarApostas();

    $("dashboard-disciplinas").textContent =
        disciplinasAtuais().length;

    if (paginaAtual === "disciplina-detalhe") {
        atualizarDetalhe();
    }
}


// ==========================================
// 20. INICIALIZAÇÃO
// ==========================================

function iniciar() {
    carregarIcones();

    aplicarTema();

    $("mes-financeiro").value = hoje().slice(0, 7);

    $("mes-apostas").value = hoje().slice(0, 7);

    atualizarCategorias();

    atualizarTudo();

    salvarDados();
}

iniciar();
