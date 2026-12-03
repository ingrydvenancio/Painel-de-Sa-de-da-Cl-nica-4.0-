import Paciente from "./Paciente.js";

export default class PacienteParticular extends Paciente {
    #formaPagamento;

    constructor(nome, altura, peso, cidade, formaPagamento = "Não informada") {
        super(nome, altura, peso, cidade);
        this.#formaPagamento = formaPagamento;
    }

    getFormaPagamento() { return this.#formaPagamento; }
    setFormaPagamento(valor) { this.#formaPagamento = String(valor).trim(); }

    gerarResumoAtendimento() {
        return `Atendimento particular | Pagamento: ${this.#formaPagamento}`;
    }
}