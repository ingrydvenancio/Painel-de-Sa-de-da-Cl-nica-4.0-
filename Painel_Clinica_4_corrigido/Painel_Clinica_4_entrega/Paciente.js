// Superclasse: representa os dados e as regras comuns a todos os pacientes.
export default class Paciente {
    #nome;
    #altura;
    #peso;
    #cidade;

    constructor(nome = "Não informado", altura = 0, peso = 0, cidade = "Não informada") {
        this.#nome = nome;
        this.#altura = Number(altura);
        this.#peso = Number(peso);
        this.#cidade = cidade;
    }

    get nome() { return this.#nome; }
    set nome(valor) { this.#nome = String(valor).trim(); }

    get altura() { return this.#altura; }
    set altura(valor) {
        const numero = Number(valor);
        if (numero > 0) this.#altura = numero;
        else throw new Error("A altura deve ser maior que zero.");
    }

    get peso() { return this.#peso; }
    set peso(valor) {
        const numero = Number(valor);
        if (numero > 0) this.#peso = numero;
        else throw new Error("O peso deve ser maior que zero.");
    }

    get cidade() { return this.#cidade; }
    set cidade(valor) { this.#cidade = String(valor).trim(); }

    calcularIMC() {
        if (this.#altura <= 0) return 0;
        return this.#peso / (this.#altura * this.#altura);
    }

    definirClassificacao() {
        const imc = this.calcularIMC();
        if (imc < 18.5) return "Abaixo do peso";
        else if (imc < 25) return "Peso normal";
        else if (imc < 30) return "Sobrepeso";
        else return "Obesidade";
    }

    // Método-base; as subclasses especializam este comportamento (polimorfismo).
    gerarResumoAtendimento() {
        return `Paciente: ${this.#nome}`;
    }
}