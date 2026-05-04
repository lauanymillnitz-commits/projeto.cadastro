// Controle da interface

let rankingChart = null;
let currentStudents = [];
let currentFilterMonth = null;
let currentStudentTurma = "";

// Elementos DOM
const loginPanel = document.getElementById("loginPanel");
const adminLoginPanel = document.getElementById("adminLoginPanel");
const adminDashboard = document.getElementById("adminDashboard");
const studentArea = document.getElementById("studentArea");

// Botões navegação
const btnShowAdminLogin = document.getElementById("btnShowAdminLogin");
const btnShowStudentPanel = document.getElementById("btnShowStudentPanel");
const btnBackFromAdminLogin = document.getElementById("btnBackFromAdminLogin");
const btnLoginAdmin = document.getElementById("btnLoginAdmin");
const btnLogoutAdmin = document.getElementById("btnLogoutAdmin");
const btnBackFromStudent = document.getElementById("btnBackFromStudent");

// Filtros
const filterMonth = document.getElementById("filterMonth");
const btnFilterMonth = document.getElementById("btnFilterMonth");
const btnShowAll = document.getElementById("btnShowAll");
const periodInfo = document.getElementById("periodInfo");

// Admin
const adminPasswordInput = document.getElementById("adminPassword");
const adminStudentsListDiv = document.getElementById("adminStudentsList");
const btnCreateAluno = document.getElementById("btnCreateAluno");
const adminNome = document.getElementById("adminNome");
const adminTurma = document.getElementById("adminTurma");
const adminTempo = document.getElementById("adminTempo");
const adminData = document.getElementById("adminData");
const studentCount = document.getElementById("studentCount");

// Aluno
const studentNome = document.getElementById("studentNome");
const studentTurma = document.getElementById("studentTurma");
const studentTempo = document.getElementById("studentTempo");
const studentData = document.getElementById("studentData");
const btnStudentRegister = document.getElementById("btnStudentRegister");
const studentMessageDiv = document.getElementById("studentMessage");
const studentRankingList = document.getElementById("studentRankingList");
const classRankingList = document.getElementById("classRankingList");
const studentPhoto = document.getElementById("studentPhoto");
const studentPhotoImg = document.getElementById("studentPhotoImg");

let currentPhotoBase64 = null;

// Converter imagem para Base64
function convertToBase64(file, callback) {
    const reader = new FileReader();
    reader.onloadend = () => callback(reader.result);
    reader.onerror = () => callback(null);
    if (file) reader.readAsDataURL(file);
}

// Preview da foto
studentPhoto?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        convertToBase64(file, (base64) => {
            currentPhotoBase64 = base64;
            studentPhotoImg.src = base64;
        });
    }
});

// Trocar telas
function showPanel(panelId) {
    loginPanel.classList.remove("active");
    adminLoginPanel.classList.remove("active");
    adminDashboard.classList.remove("active");
    studentArea.classList.remove("active");
    
    if (panelId === "login") loginPanel.classList.add("active");
    if (panelId === "adminLogin") adminLoginPanel.classList.add("active");
    if (panelId === "admin") adminDashboard.classList.add("active");
    if (panelId === "student") studentArea.classList.add("active");
}

// Eventos navegação
btnShowAdminLogin?.addEventListener('click', () => showPanel("adminLogin"));
btnShowStudentPanel?.addEventListener('click', () => {
    showPanel("student");
    fetchAllAlunos(updateUIs);
});
btnBackFromAdminLogin?.addEventListener('click', () => showPanel("login"));
btnBackFromStudent?.addEventListener('click', () => showPanel("login"));

// Login
btnLoginAdmin?.addEventListener('click', () => {
    if (adminPasswordInput.value === ADMIN_PASSWORD) {
        showPanel("admin");
        adminPasswordInput.value = "";
        currentFilterMonth = null;
        filterMonth.value = "";
        fetchAllAlunos(updateUIs);
    } else {
        alert("Senha incorreta!");
    }
});

// Logout
btnLogoutAdmin?.addEventListener('click', () => {
    showPanel("login");
    window.pendingEditKey = null;
    btnCreateAluno.textContent = "Salvar Aluno";
    adminNome.value = adminTurma.value = adminTempo.value = adminData.value = "";
});

// Filtros
btnFilterMonth?.addEventListener('click', () => {
    if (filterMonth.value) {
        currentFilterMonth = filterMonth.value;
        fetchAlunosByMonth(filterMonth.value, (filtered) => {
            renderAdminList(filtered);
            updateChart(filtered);
            const [ano, mes] = filterMonth.value.split('-');
            periodInfo.innerHTML = `📅 Exibindo ${filtered.length} alunos de ${mes}/${ano}`;
        });
    }
});

btnShowAll?.addEventListener('click', () => {
    currentFilterMonth = null;
    filterMonth.value = "";
    periodInfo.innerHTML = "";
    fetchAllAlunos((students) => {
        renderAdminList(students);
        updateChart(students);
    });
});

// Renderizar lista admin
function renderAdminList(students) {
    if (!adminStudentsListDiv) return;
    studentCount.innerHTML = `(${students.length})`;
    
    if (students.length === 0) {
        adminStudentsListDiv.innerHTML = '<div class="loading">Nenhum aluno cadastrado.</div>';
        return;
    }
    
    let html = '';
    students.forEach(aluno => {
        const dataFormatada = aluno.data ? new Date(aluno.data).toLocaleDateString('pt-BR') : 'Sem data';
        html += `
            <div class="student-item">
                <div class="student-info">
                    <strong>${escapeHtml(aluno.nome)}</strong><br>
                    Turma: ${escapeHtml(aluno.turma)} | Tempo: ${aluno.tempo}s<br>
                    <small>📅 ${dataFormatada}</small>
                </div>
                <div class="student-actions">
                    <button class="edit-btn" data-key="${aluno.key}" data-nome="${escapeHtml(aluno.nome)}" 
                        data-turma="${escapeHtml(aluno.turma)}" data-tempo="${aluno.tempo}" data-data="${aluno.data || ''}">✏️ Editar</button>
                    <button class="delete-btn" data-key="${aluno.key}">🗑️ Excluir</button>
                </div>
            </div>
        `;
    });
    adminStudentsListDiv.innerHTML = html;
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            adminNome.value = btn.dataset.nome;
            adminTurma.value = btn.dataset.turma;
            adminTempo.value = btn.dataset.tempo;
            adminData.value = btn.dataset.data;
            window.pendingEditKey = btn.dataset.key;
            btnCreateAluno.textContent = "✏️ Atualizar Aluno";
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (confirm("Excluir este aluno?")) {
                deleteAluno(btn.dataset.key, (error) => {
                    if (error) alert("Erro: " + error);
                    else carregarDadosAtuais();
                });
            }
        });
    });
}

// Gráfico
function updateChart(students) {
    const ctx = document.getElementById('rankingChart');
    if (!ctx) return;
    
    const topStudents = students.slice(0, 10);
    if (rankingChart) rankingChart.destroy();
    
    rankingChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topStudents.map(s => s.nome.length > 15 ? s.nome.slice(0,12)+"..." : s.nome),
            datasets: [{
                label: 'Tempo (segundos)',
                data: topStudents.map(s => s.tempo),
                backgroundColor: 'rgba(243, 156, 18, 0.7)',
                borderRadius: 12
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'top' } },
            scales: { y: { title: { display: true, text: 'Tempo (s)' }, beginAtZero: true } }
        }
    });
}

// Ranking da turma
function renderClassRanking(students, turma) {
    if (!classRankingList) return;
    const daTurma = students.filter(s => s.turma && s.turma.toLowerCase() === turma.toLowerCase());
    daTurma.sort((a, b) => a.tempo - b.tempo);
    
    if (daTurma.length === 0) {
        classRankingList.innerHTML = '<div class="loading">Nenhum aluno nesta turma.</div>';
        return;
    }
    
    let html = '';
    daTurma.slice(0, 15).forEach((aluno, idx) => {
        html += `
            <div class="rank-item">
                <span class="rank-position">${idx+1}</span>
                <img class="rank-photo" src="${aluno.foto || 'https://via.placeholder.com/45'}" alt="foto">
                <span class="rank-name">${escapeHtml(aluno.nome)}</span>
                <span class="rank-time">${aluno.tempo.toFixed(2)} s</span>
            </div>
        `;
    });
    classRankingList.innerHTML = html;
}

// Ranking geral área aluno
function renderStudentRanking(students) {
    if (!studentRankingList) return;
    if (students.length === 0) {
        studentRankingList.innerHTML = '<div class="loading">Aguardando cadastros...</div>';
        return;
    }
    
    let html = '';
    students.slice(0, 15).forEach((aluno, idx) => {
        html += `
            <div class="rank-item">
                <span class="rank-position">${idx+1}</span>
                <img class="rank-photo" src="${aluno.foto || 'https://via.placeholder.com/45'}" alt="foto">
                <span class="rank-name">${escapeHtml(aluno.nome)}</span>
                <span class="rank-turma">${escapeHtml(aluno.turma)}</span>
                <span class="rank-time">${aluno.tempo.toFixed(2)} s</span>
            </div>
        `;
    });
    studentRankingList.innerHTML = html;
}

// Atualizar todas as UIs
function updateUIs(students) {
    currentStudents = students || [];
    
    if (adminDashboard?.classList.contains('active')) {
        if (currentFilterMonth) {
            fetchAlunosByMonth(currentFilterMonth, (filtered) => {
                renderAdminList(filtered);
                updateChart(filtered);
            });
        } else {
            renderAdminList(currentStudents);
            updateChart(currentStudents);
        }
    }
    
    if (studentArea?.classList.contains('active')) {
        renderClassRanking(currentStudents, currentStudentTurma);
        renderStudentRanking(currentStudents);
    }
}

// Cadastro aluno
btnStudentRegister?.addEventListener('click', () => {
    const nome = studentNome.value.trim();
    const turma = studentTurma.value.trim();
    const tempo = parseFloat(studentTempo.value);
    const data = studentData.value;
    
    if (!nome || !turma || isNaN(tempo) || !data) {
        studentMessageDiv.innerHTML = "❌ Preencha todos os campos!";
        studentMessageDiv.style.background = "#ffebee";
        return;
    }
    
    currentStudentTurma = turma;
    const existing = currentStudents.find(s => s.nome.toLowerCase() === nome.toLowerCase());
    
    if (existing) {
        updateAluno(existing.key, nome, turma, tempo, data, currentPhotoBase64, (err) => {
            if (err) studentMessageDiv.innerHTML = "Erro: " + err;
            else {
                studentMessageDiv.innerHTML = "✅ Atualizado com sucesso!";
                studentMessageDiv.style.background = "#e8f5e9";
                limparCamposAluno();
                fetchAllAlunos(updateUIs);
                setTimeout(() => studentMessageDiv.innerHTML = "", 3000);
            }
        });
    } else {
        createAluno(nome, turma, tempo, data, currentPhotoBase64 || "", (err) => {
            if (err) studentMessageDiv.innerHTML = "Erro: " + err;
            else {
                studentMessageDiv.innerHTML = "✅ Cadastrado com sucesso!";
                studentMessageDiv.style.background = "#e8f5e9";
                limparCamposAluno();
                fetchAllAlunos(updateUIs);
                setTimeout(() => studentMessageDiv.innerHTML = "", 3000);
            }
        });
    }
});

// Admin criar/atualizar
btnCreateAluno?.addEventListener('click', () => {
    const nome = adminNome.value.trim();
    const turma = adminTurma.value.trim();
    const tempo = parseFloat(adminTempo.value);
    const data = adminData.value;
    
    if (!nome || !turma || isNaN(tempo) || !data) {
        alert("Preencha todos os campos!");
        return;
    }
    
    if (window.pendingEditKey) {
        updateAluno(window.pendingEditKey, nome, turma, tempo, data, null, (err) => {
            if (err) alert("Erro ao atualizar!");
            else {
                alert("Aluno atualizado!");
                limparCamposAdmin();
                carregarDadosAtuais();
            }
        });
    } else {
        createAluno(nome, turma, tempo, data, "", (err) => {
            if (err) alert("Erro ao cadastrar!");
            else {
                limparCamposAdmin();
                carregarDadosAtuais();
            }
        });
    }
});

// Funções auxiliares
function limparCamposAdmin() {
    adminNome.value = adminTurma.value = adminTempo.value = adminData.value = "";
    window.pendingEditKey = null;
    btnCreateAluno.textContent = "Salvar Aluno";
}

function limparCamposAluno() {
    studentNome.value = studentTurma.value = studentTempo.value = studentData.value = "";
    currentPhotoBase64 = null;
    studentPhotoImg.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'%3E%3Crect width='150' height='150' fill='%23cccccc'/%3E%3Ctext x='75' y='85' font-size='14' text-anchor='middle' fill='%23666'%3EFoto%3C/text%3E%3C/svg%3E";
    studentPhoto.value = "";
}

function carregarDadosAtuais() {
    if (currentFilterMonth) {
        fetchAlunosByMonth(currentFilterMonth, (filtered) => {
            renderAdminList(filtered);
            updateChart(filtered);
        });
    } else {
        fetchAllAlunos((students) => {
            renderAdminList(students);
            updateChart(students);
        });
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, (m) => {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Inicializar
onAlunosChanged(updateUIs);
fetchAllAlunos(updateUIs);