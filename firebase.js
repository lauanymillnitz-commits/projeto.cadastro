// Configuração do Firebase (USANDO SUAS CREDENCIAIS)
const firebaseConfig = {
    apiKey: "AIzaSyAT0M-CwHoVdL8pnHqW-ONOD6Ss0H9zx00",
    authDomain: "formulario-c5e7b.firebaseapp.com",
    databaseURL: "https://formulario-c5e7b-default-rtdb.firebaseio.com",
    projectId: "formulario-c5e7b",
    storageBucket: "formulario-c5e7b.firebasestorage.app",
    messagingSenderId: "706387027304",
    appId: "1:706387027304:web:c406bffe710bbadd01a2dd"
};

// Inicializa o Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Referência principal
const alunosRef = database.ref("alunos");

// Senha do admin
const ADMIN_PASSWORD = "admin123";