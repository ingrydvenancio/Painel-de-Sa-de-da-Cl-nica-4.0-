import Paciente from "./Paciente.js";

export default class PacienteConvenio extends Paciente {
    #carteirinha;

    constructor(nome, altura, peso, cidade, carteirinha) {
        super(nome, altura, peso, cidade);
        this.#carteirinha = carteirinha;
    }

    getCarteirinha() { return this.#carteirinha; }
    setCarteirinha(valor) { this.#carteirinha = String(valor).trim(); }

    gerarResumoAtendimento() {
        return `Atendimento por convênio | Carteirinha: ${this.#carteirinha}`;
    }
}