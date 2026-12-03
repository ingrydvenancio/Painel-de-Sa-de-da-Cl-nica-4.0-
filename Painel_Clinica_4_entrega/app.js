// GitHub: 
// Vídeo: https://www.youtube.com/watch?feature=shared&v=pYv4LieM8d0
import Paciente from "./Paciente.js";
import PacienteConvenio from "./PacienteConvenio.js";
import PacienteParticular from "./PacienteParticular.js";

// PERSONALIZAÇÃO OBRIGATÓRIA: substitua pelo seu número de prontuário/matrícula.
const PRONTUARIO_ALUNO = "sp3202097";
const NOME_ALUNO = "Ingryd Vitória";

const sgomaDigitos = [...PRONTUARIO_ALUNO].filter(c => /\d/.test(c))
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
const cepInput = document.getElementById("cep");
const cidadeInput = document.getElementById("cidade");
const tabelaBody = document.getElementById("tabela-corpo");
const pacientes = [];

tipoInput.addEventListener("change", () => {
    const convenio = tipoInput.value === "Convenio";
    carteirinhaCampo.hidden = !convenio;
    carteirinhaInput.required = convenio;
    if (!convenio) carteirinhaInput.value = "";
});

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

function atualizarEstatisticas() {
    let somaIMC = 0;
    let abaixo = 0, normal = 0, sobrepeso = 0, obesidade = 0;
    // Laço de repetição para calcular os indicadores da lista de pacientes.
    for (let i = 0; i < pacientes.length; i++) {
        const paciente = pacientes[i];
        somaIMC += paciente.calcularIMC();
        const classificacao = paciente.definirClassificacao();
        if (classificacao === "Abaixo do peso") abaixo++;
        else if (classificacao === "Peso normal") normal++;
        else if (classificacao === "Sobrepeso") sobrepeso++;
        else obesidade++;
    }
    const media = pacientes.length ? (somaIMC / pacientes.length).toFixed(2) : "0.00";
    document.getElementById("estatisticas").textContent =
        `Pacientes: ${pacientes.length} | IMC médio: ${media} | Abaixo: ${abaixo} | Normal: ${normal} | Sobrepeso: ${sobrepeso} | Obesidade: ${obesidade}`;
}

form.addEventListener("submit", event => {
    event.preventDefault();

    const nome = nomeInput.value.trim();
    // Aceita altura em metros (1.60) ou centímetros (160).
    let altura = Number(String(alturaInput.value).trim().replace(",", "."));
    if (altura > 3 && altura <= 250) altura = altura / 100;

    // Aceita peso com ponto ou vírgula como separador decimal.
    const peso = Number(String(pesoInput.value).trim().replace(",", "."));
    const tipo = tipoInput.value;
    const cidade = cidadeInput.value.trim();
    const carteirinha = carteirinhaInput.value.trim();

    if (!nome || !Number.isFinite(altura) || altura < 0.5 || altura > 2.5 ||
        !Number.isFinite(peso) || peso < 1 || peso > 500 || !cidade) {
        alert("Confira os dados: altura entre 0,50 m e 2,50 m (ou em centímetros, por exemplo 160) e peso entre 1 e 500 kg. Você também pode usar vírgula nos decimais.");
        return;
    } else if (tipo === "Convenio" && !carteirinha) {
        alert("Informe o número da carteirinha do convênio.");
        carteirinhaInput.focus();
        return;
    }

    let novoPaciente;
    if (tipo === "Convenio") {
        novoPaciente = new PacienteConvenio(nome, altura, peso, cidade, carteirinha);
    } else {
        novoPaciente = new PacienteParticular(nome, altura, peso, cidade);
    }

    // Mantemos a referência à superclasse para demonstrar a relação de herança.
    const pacienteBase = novoPaciente;
    pacientes.push(pacienteBase);
    renderizarPaciente(pacienteBase, tipo === "Convenio" ? "Convênio" : "Particular");
    atualizarEstatisticas();

    form.reset();
    carteirinhaCampo.hidden = true;
    carteirinhaInput.required = false;
    nomeInput.focus();
});

// A variável é usada para deixar explícito o papel da classe-base no projeto.
void Paciente;
