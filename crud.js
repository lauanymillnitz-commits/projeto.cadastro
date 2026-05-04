// CRUD - Apenas Database (fotos em Base64)

// Criar aluno
function createAluno(nome, turma, tempo, data, fotoBase64, callback) {
    if (!nome || !turma || !tempo || !data) {
        callback("Preencha todos os campos!", null);
        return;
    }
    
    const novoAluno = {
        nome: nome.trim(),
        turma: turma.trim(),
        tempo: parseFloat(tempo),
        data: data,
        foto: fotoBase64 || "",
        criadoEm: Date.now()
    };
    
    const newRef = alunosRef.push();
    newRef.set(novoAluno)
        .then(() => {
            console.log("Aluno criado com sucesso!");
            callback(null, newRef.key);
        })
        .catch(err => callback(err.message, null));
}

// Atualizar aluno
function updateAluno(key, nome, turma, tempo, data, fotoBase64, callback) {
    if (!key) return callback("ID inválido");
    
    const atualizacao = {
        nome: nome.trim(),
        turma: turma.trim(),
        tempo: parseFloat(tempo),
        data: data
    };
    
    if (fotoBase64) {
        atualizacao.foto = fotoBase64;
    }
    
    alunosRef.child(key).update(atualizacao)
        .then(() => {
            console.log("Aluno atualizado com sucesso!");
            callback(null);
        })
        .catch(err => callback(err.message));
}

// Deletar aluno
function deleteAluno(key, callback) {
    alunosRef.child(key).remove()
        .then(() => {
            console.log("Aluno deletado com sucesso!");
            callback(null);
        })
        .catch(err => callback(err.message));
}

// Buscar todos os alunos
function fetchAllAlunos(callback) {
    alunosRef.once("value", (snapshot) => {
        const data = snapshot.val();
        if (!data) {
            callback([]);
            return;
        }
        let alunosArray = Object.keys(data).map(key => ({
            key: key,
            ...data[key]
        }));
        alunosArray.sort((a, b) => a.tempo - b.tempo);
        callback(alunosArray);
    }).catch(err => {
        console.error(err);
        callback([]);
    });
}

// Filtrar por mês
function fetchAlunosByMonth(anoMes, callback) {
    alunosRef.once("value", (snapshot) => {
        const data = snapshot.val();
        if (!data) {
            callback([]);
            return;
        }
        
        let alunosArray = Object.keys(data).map(key => ({
            key: key,
            ...data[key]
        }));
        
        const filtered = alunosArray.filter(aluno => {
            if (!aluno.data) return false;
            return aluno.data.substring(0, 7) === anoMes;
        });
        
        filtered.sort((a, b) => a.tempo - b.tempo);
        callback(filtered);
    }).catch(err => {
        console.error(err);
        callback([]);
    });
}

// Listener em tempo real
function onAlunosChanged(callback) {
    alunosRef.on("value", (snapshot) => {
        const data = snapshot.val();
        if (!data) {
            callback([]);
            return;
        }
        let alunosArray = Object.keys(data).map(key => ({
            key: key,
            ...data[key]
        }));
        alunosArray.sort((a, b) => a.tempo - b.tempo);
        callback(alunosArray);
    });
}