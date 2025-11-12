// ========== FUNÇÕES GLOBAIS ==========
function showScreen(screenId) {
  if (screenId !== "cadastro") {
    delete window.editingMatricula;
  }

  document.querySelectorAll(".error").forEach((el) => (el.textContent = ""));
  document
    .querySelectorAll(".screen")
    .forEach((el) => el.classList.remove("active"));
  const screen = document.getElementById(screenId);
  if (screen) screen.classList.add("active");
}

function showTab(tabName) {
  document
    .querySelectorAll(".tab-content")
    .forEach((form) => form.classList.remove("active"));
  const formId = "form" + tabName.charAt(0).toUpperCase() + tabName.slice(1);
  const form = document.getElementById(formId);
  if (form) form.classList.add("active");
}

function logout() {
  localStorage.removeItem("adminLoggedIn");
  showScreen("inicio");
}

function logoutAluno() {
  showScreen("inicio");
}

function applyFilters() {
  const turma = document.getElementById("filterTurma")?.value || "";
  const curso = document.getElementById("filterCurso")?.value || "";
  renderAlunos(turma, curso);
}

function editAluno(matricula) {
  const alunos = getFromStorage("alunos");
  const aluno = alunos.find((a) => a.matricula === matricula);
  if (!aluno) return;

  showScreen("cadastro");
  showTab("aluno");

  document.getElementById("alunoNome").value = aluno.nome;
  document.getElementById("alunoIdade").value = aluno.idade;
  document.getElementById("alunoCpf").value = aluno.cpf; // ✅ CPF preenchido
  document.getElementById("alunoTurma").value = aluno.turmaId;
  document.getElementById("alunoCurso").value = aluno.cursoId;

  window.editingMatricula = matricula;
}

function deleteAluno(matricula) {
  if (!confirm("Deseja excluir este aluno?")) return;
  let alunos = getFromStorage("alunos");
  alunos = alunos.filter((a) => a.matricula !== matricula);
  saveToStorage("alunos", alunos);
  renderAlunos();
  loadSelectors();
}

// ========== ARMAZENAMENTO ==========
function saveToStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getFromStorage(key) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

// ========== CARREGAMENTO ==========
function loadSelectors() {
  const turmas = getFromStorage("turmas");
  const cursos = getFromStorage("cursos");

  const selTurma = document.getElementById("alunoTurma");
  if (selTurma) {
    selTurma.innerHTML = '<option value="">Selecione uma Turma</option>';
    turmas.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = `${t.nome} - ${t.ano} (${t.turno})`;
      selTurma.appendChild(opt);
    });
  }

  const selCurso = document.getElementById("alunoCurso");
  if (selCurso) {
    selCurso.innerHTML = '<option value="">Selecione um Curso</option>';
    cursos.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.nome;
      selCurso.appendChild(opt);
    });
  }

  populateFilters();
}

function populateFilters() {
  const turmas = getFromStorage("turmas");
  const cursos = getFromStorage("cursos");

  const ft = document.getElementById("filterTurma");
  const fc = document.getElementById("filterCurso");

  if (ft) {
    ft.innerHTML = '<option value="">Todas</option>';
    turmas.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.nome;
      opt.textContent = t.nome;
      ft.appendChild(opt);
    });
  }

  if (fc) {
    fc.innerHTML = '<option value="">Todos</option>';
    cursos.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.nome;
      opt.textContent = c.nome;
      fc.appendChild(opt);
    });
  }
}

// ========== RENDERIZAÇÃO ==========
function renderAlunos(filterTurma = "", filterCurso = "") {
  const alunos = getFromStorage("alunos");
  const tbody = document.getElementById("alunosBody");
  if (!tbody) return;

  const filtered = alunos.filter(
    (a) =>
      (filterTurma === "" || a.turmaNome === filterTurma) &&
      (filterCurso === "" || a.cursoNome === filterCurso)
  );

  tbody.innerHTML =
    filtered.length === 0
      ? `<tr><td colspan="7" style="text-align:center;">Nenhum aluno cadastrado.</td></tr>`
      : filtered
          .map(
            (a) => `
        <tr>
          <td>${a.matricula}</td>
          <td>${a.nome}</td>
          <td>${a.idade}</td>
          <td>${a.turmaNome}</td>
          <td>${a.cursoNome}</td>
          <td>
            <button onclick="editAluno('${a.matricula}')">✏️ Editar</button>
            <button onclick="deleteAluno('${a.matricula}')">❌ Excluir</button>
          </td>
        </tr>
      `
          )
          .join("");
}

// ========== FORMULÁRIOS ==========
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const cpf = document.getElementById("loginCpf").value.trim();
  const admins = getFromStorage("admins");
  const valid = admins.some((a) => a.email === email && a.cpf === cpf);
  if (valid) {
    localStorage.setItem("adminLoggedIn", "true");
    showScreen("homeAdmin");
    renderAlunos();
  } else {
    document.getElementById("loginError").textContent =
      "Email ou CPF incorreto.";
  }
}

function handleAdminRegister(e) {
  e.preventDefault();
  const nome = document.getElementById("adminNome").value.trim();
  const cpf = document.getElementById("adminCpf").value.trim();
  const email = document.getElementById("adminEmail").value.trim();
  const admins = getFromStorage("admins");

  if (admins.some((a) => a.cpf === cpf)) {
    document.getElementById("adminRegisterError").textContent =
      "CPF já cadastrado.";
    return;
  }

  admins.push({ nome, cpf, email });
  saveToStorage("admins", admins);
  alert("Administrador cadastrado com sucesso!");
  showScreen("homeAdmin");
}

function handleTurmaRegister(e) {
  e.preventDefault();
  const nome = document.getElementById("turmaNome").value.trim();
  const ano = document.getElementById("turmaAno").value;
  const turno = document.getElementById("turmaTurno").value.trim();

  if (!nome || !ano || !turno) {
    alert("Preencha todos os campos da turma.");
    return;
  }

  const turmas = getFromStorage("turmas");
  turmas.push({ id: Date.now().toString(), nome, ano, turno });
  saveToStorage("turmas", turmas);
  loadSelectors();
  alert("Turma cadastrada com sucesso!");
  showScreen("homeAdmin");
}

function handleCursoRegister(e) {
  e.preventDefault();
  const nome = document.getElementById("cursoNome").value.trim();
  const descricao = document.getElementById("cursoDescricao").value.trim();

  if (!nome || !descricao) {
    alert("Preencha nome e descrição do curso.");
    return;
  }

  const cursos = getFromStorage("cursos");
  cursos.push({ id: Date.now().toString(), nome, descricao });
  saveToStorage("cursos", cursos);
  loadSelectors();
  alert("Curso cadastrado com sucesso!");
  showScreen("homeAdmin");
}

function handleAlunoRegister(e) {
  e.preventDefault();
  const nome = document.getElementById("alunoNome").value.trim();
  const idade = document.getElementById("alunoIdade").value;
  const cpf = document.getElementById("alunoCpf").value.trim(); // ✅ CPF
  const turmaId = document.getElementById("alunoTurma").value;
  const cursoId = document.getElementById("alunoCurso").value;

  if (!nome || !idade || !cpf || !turmaId || !cursoId) {
    alert("Preencha todos os campos.");
    return;
  }

  const turmas = getFromStorage("turmas");
  const cursos = getFromStorage("cursos");
  const turma = turmas.find((t) => t.id === turmaId);
  const curso = cursos.find((c) => c.id === cursoId);

  if (!turma || !curso) {
    alert("Turma ou curso inválido.");
    return;
  }

  const alunos = getFromStorage("alunos");

  // Verificação de CPF duplicado (só em novo cadastro)
  if (!window.editingMatricula && alunos.some((a) => a.cpf === cpf)) {
    alert("CPF já cadastrado para outro aluno.");
    return;
  }

  if (window.editingMatricula) {
    const index = alunos.findIndex(
      (a) => a.matricula === window.editingMatricula
    );
    if (index !== -1) {
      alunos[index] = {
        matricula: window.editingMatricula,
        nome,
        idade,
        cpf,
        turmaId,
        turmaNome: turma.nome,
        cursoId,
        cursoNome: curso.nome,
      };
      delete window.editingMatricula;
      alert("Aluno atualizado com sucesso!");
    }
  } else {
    alunos.push({
      matricula: Date.now().toString(),
      nome,
      idade,
      cpf,
      turmaId,
      turmaNome: turma.nome,
      cursoId,
      cursoNome: curso.nome,
    });
    alert("Aluno cadastrado com sucesso!");
  }

  saveToStorage("alunos", alunos);
  renderAlunos();
  showScreen("homeAdmin");
}

function handleAlunoLogin(e) {
  e.preventDefault();
  const matricula = document.getElementById("alunoMatricula").value.trim();
  const cpf = document.getElementById("alunoCpfLogin").value.trim();

  // ✅ Validação conjunta
  const aluno = getFromStorage("alunos").find(
    (a) => a.matricula === matricula && a.cpf === cpf
  );

  if (!aluno) {
    document.getElementById("alunoLoginError").textContent =
      "Matrícula ou CPF incorretos.";
    return;
  }

  const curso = getFromStorage("cursos").find((c) => c.id === aluno.cursoId);
  document.getElementById("alunoInfo").innerHTML = `
    <p><strong>Nome:</strong> ${aluno.nome}</p>
    <p><strong>Matrícula:</strong> ${aluno.matricula}</p>
    <p><strong>CPF:</strong> ${aluno.cpf}</p>
    <p><strong>Idade:</strong> ${aluno.idade}</p>
    <p><strong>Turma:</strong> ${aluno.turmaNome}</p>
    <p><strong>Curso:</strong> ${aluno.cursoNome}</p>
    <p><strong>Descrição do Curso:</strong> ${
      curso?.descricao || "Não informada"
    }</p>
  `;
  showScreen("homeAluno");
}

// ========== INICIALIZAÇÃO ==========
document.addEventListener("DOMContentLoaded", () => {
  // Garante admin padrão
  if (getFromStorage("admins").length === 0) {
    saveToStorage("admins", [
      {
        nome: "Administrador Padrão",
        cpf: "12345678900",
        email: "admin@escola.com",
      },
    ]);
  }

  // Inicializa listas vazias
  ["alunos", "turmas", "cursos"].forEach((k) => {
    if (getFromStorage(k).length === 0) {
      saveToStorage(k, []);
    }
  });

  // Vincula eventos
  document.getElementById("loginForm")?.addEventListener("submit", handleLogin);
  document
    .getElementById("adminRegisterForm")
    ?.addEventListener("submit", handleAdminRegister);
  document
    .getElementById("formAluno")
    ?.addEventListener("submit", handleAlunoRegister);
  document
    .getElementById("formTurma")
    ?.addEventListener("submit", handleTurmaRegister);
  document
    .getElementById("formCurso")
    ?.addEventListener("submit", handleCursoRegister);
  document
    .getElementById("alunoLoginForm")
    ?.addEventListener("submit", handleAlunoLogin);

  // Carrega selects
  loadSelectors();

  // Redireciona se admin estiver logado
  if (localStorage.getItem("adminLoggedIn") === "true") {
    showScreen("homeAdmin");
    renderAlunos();
  } else {
    showScreen("inicio");
  }
});
