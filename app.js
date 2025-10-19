import express from 'express';
import fs from 'fs';
import path from 'path';

const PORT = 3000;

const app = express();
app.use(express.json());
app.use(express.static('public'));

const filePath = path.resolve('hospedes.json');

function listarDados(){
    if(!fs.existsSync(filePath)){
        return [];
    }
    const data = fs.readFileSync(filePath, 'utf8');

    try {        
        return JSON.parse(data || '[]' );
    } catch (error) {
        console.error('Erro ao ler JSON:', error);
        return [];
    }
}

function salvarDados(lista){
    try {
        fs.writeFileSync(filePath, JSON.stringify(lista, null, 2));
        console.log('Dados salvos com sucesso!');        
    } catch (error) {
        console.error('Erro ao salvar JSON: ', error);
    }
}

app.post('/hospedes', (req, res)=>{

    const lista = listarDados();
    const novoHospede = req.body;

    //GERAR ID INCREMENTAL

    novoHospede.id = lista.length > 0 ? lista[lista.length - 1].id + 1 : 1;
    lista.push(novoHospede);
    salvarDados(lista);
    res.json( { msg: 'Hóspede cadastrado com sucesso!', id: novoHospede.id });
})

app.get('/hospedes',(req, res)=>{
    const hospedes = listarDados();
    res.json(hospedes);
});

app.delete("/hospedes/:id", (req, res) => {
  const id = parseInt(req.params.id);
  
  let lista = listarDados();

  const novaLista = lista.filter(h => h.id !== id);

  if (novaLista.length === lista.length) {
    return res.status(404).json({ msg: " Hóspede não encontrado!" });
  }

  salvarDados(novaLista);
  res.json({ msg: " Hóspede removido com sucesso!" });
});



app.listen(PORT, ()=>{
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});