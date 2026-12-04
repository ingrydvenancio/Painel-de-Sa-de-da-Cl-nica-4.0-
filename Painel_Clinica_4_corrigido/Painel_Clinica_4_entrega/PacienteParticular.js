import Paciente from "./Paciente.js";

export default class PacienteParticular extends Paciente {
    #valorConsulta;
    #formaPagamento;

    constructor(nome, altura, peso, cidade, valorConsulta = 150, formaPagamento = "Não informada") {
        super(nome, altura, peso, cidade);
        this.valorConsulta = valorConsulta;
        this.#formaPagamento = formaPagamento;
    }

    get valorConsulta() { return this.#valorConsulta; }
    set valorConsulta(valor) {
        const numero = Number(valor);
        if (!Number.isFinite(numero) || numero <= 0) {
            throw new Error("O valor da consulta deve ser maior que zero.");
        }
        this.#valorConsulta = numero;
    }

    getFormaPagamento() { return this.#formaPagamento; }
    setFormaPagamento(valor) { this.#formaPagamento = String(valor).trim(); }

    // Paciente fora da faixa de peso normal recebe 15% de desconto.
    calcularDesconto() {
        return this.definirClassificacao() === "Peso normal" ? 0 : 0.15;
    }

    calcularValorFinal() {
        return this.#valorConsulta * (1 - this.calcularDesconto());
    }

    gerarResumoAtendimento() {
        const desconto = this.calcularDesconto();
        const valorFinal = this.calcularValorFinal().toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
        const valorOriginal = this.#valorConsulta.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
        const textoDesconto = desconto > 0 ? " | Desconto: 15%" : " | Sem desconto";
        return `Atendimento particular | Consulta: ${valorOriginal}${textoDesconto} | Valor final: ${valorFinal}`;
    }
}
