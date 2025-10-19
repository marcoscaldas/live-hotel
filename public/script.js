class Quarto{

    constructor(tipo, diaria){
        this.tipo = tipo;
        this.diaria = diaria;
    }

    calcularTotal(qtdDiarias){
        return this.diaria * qtdDiarias;
    }
}

class QuartoLuxo extends Quarto{
  calcularTotal(qtdDiarias){
        return super.calcularTotal(qtdDiarias) * 1.15;
    }
}

class QuartoStandard extends Quarto{
  calcularTotal(qtdDiarias){
        return super.calcularTotal(qtdDiarias);
    }
}

class QuartoEconomico extends Quarto{
  calcularTotal(qtdDiarias){
        return super.calcularTotal(qtdDiarias) * 0.9;
    }
}


//CADASTRAR HOSPEDES

async function cadastrar(){

    const nome = document.getElementById('nome').value.trim();
    const tipo = document.getElementById('tipo').value;
    const diarias =  Number(document.getElementById('diarias').value);


    if(!nome || diarias <= 0){
        alert('Preencha todos os campos!');
        return;
    }


    let quarto;

    switch(tipo){

        case 'Luxo':
        quarto = new QuartoLuxo(tipo, 400);
        break;

        case 'Standard':
        quarto = new QuartoStandard(tipo, 250);
        break;

        case 'Econômico':
        quarto = new QuartoEconomico(tipo, 150);
        break;
        
        default:
        quarto = new Quarto(tipo, 200);           

    }

    const total = quarto.calcularTotal(diarias);

    await fetch('/hospedes', {

        method: 'POST',
        headers: {'Content-type': 'application/json'},
        body: JSON.stringify({ nome, tipo,  diarias, total} )
    });

    alert(`${nome} hospedado com sucesso!\nValor total: R$ ${total.toFixed(2)}`);

    limparCampos();
    listar()
}


let carregando = false;

async function listar(){

    if(carregando) return;
    carregando = true;

    const btn = document.getElementById('btn-listar');
    const textoOriginal = btn.innerText;
    btn.innerText = 'Listando...';

    try {
        
        const res = await fetch('/hospedes');
        const hospedes = await res.json();
        const lista = document.getElementById('lista');
        lista.innerHTML = '';

        if(!hospedes || hospedes.length === 0){
            lista.innerHTML = '<p>Nunhum hóspede cadastrados.</p>';
            return;
        }

        for(const h of hospedes){

        const div = document.createElement('div');
        div.className = 'card';

        div.innerHTML = `

            <h3>${h.nome}</h3>
            <p>${h.tipo}</p>
            <p>${h.diarias}</p>
            <p>Total: R$ ${Number(h.total).toFixed(2)} </p>
        <button class="btn-delete" onclick="deletar(${h.id})">Deletar</button>        `;



        lista.appendChild(div);          

        }
    } catch (err) {  
        console.error('Erro ao listar Hóspedes', err);
        const lista = document.getElementById('lista');
        lista.innerHTML = '<p>Erro ao carregar hóspedes. Veja o console.</p>' 

    } finally{
        btn.innerText = textoOriginal;
        carregando = false;
    }



}
async function deletar(id) {
  if (!confirm("Tem certeza que deseja remover este hóspede?")) return;

  try {
    const res = await fetch(`/hospedes/${id}`, { method: "DELETE" });
    const data = await res.json();
    alert(data.msg);
    // após deletar, atualiza a lista automaticamente
    listar();
  } catch (err) {
    console.error("Erro ao deletar:", err);
    alert("Erro ao deletar hóspede. Veja o console.");
  }
}

function limparCampos(){

    document.getElementById('nome').value = '';
    document.getElementById('diarias').value = '';
    document.getElementById('tipo').value = '';
}

listar();