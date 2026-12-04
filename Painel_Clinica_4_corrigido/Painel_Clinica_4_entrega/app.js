// GitHub: https://github.com/ingrydvenancio/Painel-de-Sa-de-da-Cl-nica-4.0-.git
// Vídeo: https://www.youtube.com/watch?feature=shared&v=pYv4LieM8d0
import Paciente from "./Paciente.js";
import PacienteConvenio from "./PacienteConvenio.js";
import PacienteParticular from "./PacienteParticular.js";

// PERSONALIZAÇÃO OBRIGATÓRIA: substitua pelo seu número de prontuário/matrícula.
const PRONTUARIO_ALUNO = "sp3202097";
const NOME_ALUNO = "Ingryd Vitória";

const somaDigitos = [...PRONTUARIO_ALUNO].filter(c => /\d/.test(c))
    .reduce((total, digito) => total + Number(digito), 0);
const chave = somaDigitos % 9;
const temaEscuro = chave % 2 === 0;

document.documentElement.dataset.tema = temaEscuro ? "escuro" : "claro";
document.getElementById("identificacao").textContent =
    `${NOME_ALUNO} | Prontuário: ${PRONTUARIO_ALUNO} | Chave (soma % 9): ${chave} | Tema ${temaEscuro ? "escuro" : "claro"}`;

const form = document.getElementById("form-paciente");
const nomeInput = document.getElementById("nome");
const alturaInput = document.getElementById("altura");
const pesoInput = document.getElementById("peso");
const tipoInput = document.getElementById("tipo");
const carteirinhaCampo = document.getElementById("campo-carteirinha");
const carteirinhaInput = document.getElementById("carteirinha");
const valorConsultaCampo = document.getElementById("campo-valor-consulta");
const valorConsultaInput = document.getElementById("valor-consulta");
const cepInput = document.getElementById("cep");
const cidadeInput = document.getElementById("cidade");
const tabelaBody = document.getElementById("tabela-corpo");

// Quatro pacientes pré-cadastrados para iniciar o painel com dados.
const pacientes = [
    new PacienteParticular("Maria Silva", 1.65, 60, "São Paulo / SP", 150),
    new PacienteConvenio("João Santos", 1.78, 92, "Campinas / SP", "CONV-1001"),
    new PacienteParticular("Ana Oliveira", 1.60, 80, "Santos / SP", 150),
    new PacienteConvenio("Carlos Souza", 1.72, 68, "Guarulhos / SP", "CONV-1002")
];

function atualizarCamposTipo() {
    const convenio = tipoInput.value === "Convenio";
    carteirinhaCampo.hidden = !convenio;
    carteirinhaInput.required = convenio;
    if (!convenio) carteirinhaInput.value = "";

    valorConsultaCampo.hidden = convenio;
    valorConsultaInput.required = !convenio;
}
tipoInput.addEventListener("change", atualizarCamposTipo);
atualizarCamposTipo();

async function buscarCEP() {
    const cepLimpo = cepInput.value.replace(/\D/g, "");
    if (!/^\d{8}$/.test(cepLimpo)) {
        alert("CEP inválido. Digite exatamente 8 números.");
        cepInput.value = "";
        cidadeInput.value = "";
        cepInput.focus();
        return;
    }

    try {
        const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
        if (!resposta.ok) throw new Error("Não foi possível consultar o ViaCEP.");
        const dados = await resposta.json();

        if (dados.erro) {
            alert("CEP não encontrado. Confira os números e tente novamente.");
            cidadeInput.value = "";
            cepInput.focus();
        } else {
            cidadeInput.value = `${dados.localidade} / ${dados.uf}`;
        }
    } catch (erro) {
        alert("Ocorreu um erro ao consultar o CEP. Verifique sua conexão e tente novamente.");
        console.error(erro);
    }
}
cepInput.addEventListener("blur", () => {
    if (cepInput.value.trim() !== "") buscarCEP();
});

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function adicionarCelula(linha, valor) {
    const td = document.createElement("td");
    td.textContent = String(valor);
    linha.appendChild(td);
}

function renderizarPaciente(paciente, tipo) {
    const linha = document.createElement("tr");
    const valores = [
        paciente.nome,
        tipo,
        paciente.cidade,
        paciente.altura.toFixed(2),
        paciente.peso.toFixed(1),
        paciente.calcularIMC().toFixed(2),
        paciente.definirClassificacao(),
        paciente.gerarResumoAtendimento()
    ];
    valores.forEach(valor => adicionarCelula(linha, valor));
    tabelaBody.appendChild(linha);
}

function renderizarTodosPacientes() {
    tabelaBody.innerHTML = "";
    pacientes.forEach(paciente => {
        const tipo = paciente instanceof PacienteConvenio ? "Convênio" : "Particular";
        renderizarPaciente(paciente, tipo);
    });
}

function atualizarEstatisticas() {
    let somaIMC = 0;
    let abaixo = 0, normal = 0, sobrepeso = 0, obesidade = 0;
    let totalConvenio = 0, totalParticular = 0;

    for (let i = 0; i < pacientes.length; i++) {
        const paciente = pacientes[i];
        somaIMC += paciente.calcularIMC();

        if (paciente instanceof PacienteConvenio) totalConvenio++;
        else if (paciente instanceof PacienteParticular) totalParticular++;

        const classificacao = paciente.definirClassificacao();
        if (classificacao === "Abaixo do peso") abaixo++;
        else if (classificacao === "Peso normal") normal++;
        else if (classificacao === "Sobrepeso") sobrepeso++;
        else obesidade++;
    }

    const media = pacientes.length ? (somaIMC / pacientes.length).toFixed(2) : "0.00";
    document.getElementById("estatisticas").textContent =
        `Pacientes: ${pacientes.length} | Convênio: ${totalConvenio} | Particulares: ${totalParticular} | IMC médio: ${media} | Abaixo: ${abaixo} | Normal: ${normal} | Sobrepeso: ${sobrepeso} | Obesidade: ${obesidade}`;
}

form.addEventListener("submit", event => {
    event.preventDefault();

    const nome = nomeInput.value.trim();
    let altura = Number(String(alturaInput.value).trim().replace(",", "."));
    if (altura > 3 && altura <= 250) altura = altura / 100;

    const peso = Number(String(pesoInput.value).trim().replace(",", "."));
    const tipo = tipoInput.value;
    const cidade = cidadeInput.value.trim();
    const carteirinha = carteirinhaInput.value.trim();
    const valorConsulta = Number(String(valorConsultaInput.value).trim().replace(",", "."));

    if (!nome || !Number.isFinite(altura) || altura < 0.5 || altura > 2.5 ||
        !Number.isFinite(peso) || peso < 1 || peso > 500 || !cidade) {
        alert("Confira os dados: altura entre 0,50 m e 2,50 m (ou em centímetros, por exemplo 160) e peso entre 1 e 500 kg. Você também pode usar vírgula nos decimais.");
        return;
    }
    if (tipo === "Convenio" && !carteirinha) {
        alert("Informe o número da carteirinha do convênio.");
        carteirinhaInput.focus();
        return;
    }
    if (tipo === "Particular" && (!Number.isFinite(valorConsulta) || valorConsulta <= 0)) {
        alert("Informe um valor de consulta válido, maior que zero.");
        valorConsultaInput.focus();
        return;
    }

    let novoPaciente;
    if (tipo === "Convenio") {
        novoPaciente = new PacienteConvenio(nome, altura, peso, cidade, carteirinha);
    } else {
        novoPaciente = new PacienteParticular(nome, altura, peso, cidade, valorConsulta);
    }

    // Mantemos a referência à superclasse para demonstrar a relação de herança.
    const pacienteBase = novoPaciente;
    pacientes.push(pacienteBase);
    renderizarPaciente(pacienteBase, tipo === "Convenio" ? "Convênio" : "Particular");
    atualizarEstatisticas();

    form.reset();
    atualizarCamposTipo();
    nomeInput.focus();
});

// Exibe os quatro registros iniciais assim que a página carrega.
renderizarTodosPacientes();
atualizarEstatisticas();

// A variável é usada para deixar explícito o papel da classe-base no projeto.
void Paciente;
