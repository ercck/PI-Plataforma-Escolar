import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000";

// ⚠️ Se o token estiver salvo com outro nome, troque aqui
const getToken = () => localStorage.getItem("token");

// fetch que sempre envia Authorization automaticamente
async function apiFetch(path, options = {}) {
  const token = getToken();

  const headers = {
    ...(options.headers || {}),
  };

  // Só seta Content-Type quando tiver body (POST/PUT)
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return fetch(`${API}${path}`, { ...options, headers });
}

// gera uma "foto fake" estável por aluno (sempre a mesma)
function fotoPorAlunoId(alunoId) {
  const idx = (Number(alunoId) || 1) % 90; // 0..89
  const genero = Number(alunoId) % 2 === 0 ? "men" : "women";
  return `https://randomuser.me/api/portraits/${genero}/${idx}.jpg`;
}

const LancarPresenca = () => {
  const navigate = useNavigate();

  const [turmas, setTurmas] = useState([]);
  const [selectedClass, setSelectedClass] = useState(""); // turmaId
  const [selectedDate, setSelectedDate] = useState("");

  const [students, setStudents] = useState([]);
  const [allPresent, setAllPresent] = useState(false);
  const [loading, setLoading] = useState(false);

  // data de hoje
  useEffect(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    setSelectedDate(`${year}-${month}-${day}`);
  }, []);

  // 1) Carregar turmas (API)
  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/turmas");

        if (res.status === 401) {
          alert("Sessão expirada. Faça login novamente.");
          navigate("/login"); // ajuste se sua rota for diferente
          return;
        }

        if (!res.ok) throw new Error("Falha ao carregar turmas");

        const data = await res.json();
        setTurmas(data);
      } catch (err) {
        console.error(err);
        alert("Erro ao carregar turmas.");
      }
    })();
  }, [navigate]);

  // 2) Carregar alunos + presença quando mudar turma ou data
  useEffect(() => {
    if (!selectedClass || !selectedDate) {
      setStudents([]);
      setAllPresent(false);
      return;
    }

    (async () => {
      setLoading(true);
      try {
        const res = await apiFetch(
          `/presencas?turmaId=${selectedClass}&data=${selectedDate}`
        );

        if (res.status === 401) {
          alert("Sessão expirada. Faça login novamente.");
          navigate("/login"); // ajuste se sua rota for diferente
          return;
        }

        if (!res.ok) throw new Error("Falha ao carregar presenças");
        const rows = await res.json();

        const mapped = rows.map((r) => ({
          id: r.aluno_id,
          nome: r.nome,
          matricula: r.matricula,
          presente: !!r.presente,
          observacao: r.observacao || "",
          foto: fotoPorAlunoId(r.aluno_id),
        }));

        setStudents(mapped);
        setAllPresent(mapped.length > 0 && mapped.every((s) => s.presente));
      } catch (err) {
        console.error(err);
        alert("Erro ao carregar alunos/presenças.");
        setStudents([]);
        setAllPresent(false);
      } finally {
        setLoading(false);
      }
    })();
  }, [selectedClass, selectedDate, navigate]);

  const toggleAttendance = (studentId) => {
    const updatedStudents = students.map((student) =>
      student.id === studentId ? { ...student, presente: !student.presente } : student
    );

    setStudents(updatedStudents);
    setAllPresent(updatedStudents.length > 0 && updatedStudents.every((s) => s.presente));
  };

  const markAllPresent = () => {
    const updatedStudents = students.map((student) => ({ ...student, presente: true }));
    setStudents(updatedStudents);
    setAllPresent(updatedStudents.length > 0);
  };

  // 3) Salvar no backend
  const saveAttendance = async () => {
    if (!selectedClass || !selectedDate) {
      alert("Por favor, selecione uma turma e uma data válida.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch("/presencas/batch", {
        method: "POST",
        body: JSON.stringify({
          turmaId: Number(selectedClass),
          data: selectedDate,
          itens: students.map((s) => ({
            alunoId: s.id,
            presente: !!s.presente,
            observacao: s.observacao?.trim() ? s.observacao.trim() : null,
          })),
        }),
      });

      if (res.status === 401) {
        alert("Sessão expirada. Faça login novamente.");
        navigate("/login"); // ajuste se sua rota for diferente
        return;
      }

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || "Erro ao salvar presença");
      }

      alert("Presenças registradas com sucesso!");
    } catch (err) {
      console.error(err);
      alert(`Falha ao salvar presença: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h2>Lançamento de Presença</h2>

      <div className="controls">
        <label htmlFor="presenca-turma-select">Turma:</label>
        <select
          id="presenca-turma-select"
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          disabled={loading}
        >
          <option value="">Selecione uma turma</option>
          {turmas.map((turma) => (
            <option key={turma.id} value={turma.id}>
              {turma.nome}
            </option>
          ))}
        </select>

        <label htmlFor="presenca-data">Data:</label>
        <input
          type="date"
          id="presenca-data"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          disabled={loading}
        />
      </div>

      {loading ? (
        <div className="loading-indicator">
          <p>Carregando...</p>
        </div>
      ) : (
        <>
          {students.length > 0 && (
            <>
              <div className="bulk-actions">
                <button
                  onClick={markAllPresent}
                  disabled={allPresent || loading}
                  className="action-button"
                >
                  Marcar Todos como Presentes
                </button>
              </div>

              <div className="lista-alunos-presenca">
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: "60px" }}>Foto</th>
                      <th>Nome</th>
                      <th style={{ width: "120px" }}>Matrícula</th>
                      <th style={{ width: "120px" }}>Presença</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id} className={student.presente ? "present-row" : ""}>
                        <td>
                          <img
                            src={student.foto}
                            alt={`Foto de ${student.nome}`}
                            className="student-avatar"
                            width="40"
                            height="40"
                          />
                        </td>
                        <td>{student.nome}</td>
                        <td>{student.matricula}</td>
                        <td>
                          <label className="attendance-checkbox">
                            <input
                              type="checkbox"
                              checked={student.presente}
                              onChange={() => toggleAttendance(student.id)}
                            />
                            <span
                              className={`status-badge ${student.presente ? "present" : "absent"}`}
                            >
                              {student.presente ? "Presente" : "Ausente"}
                            </span>
                          </label>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="attendance-summary">
                <p>
                  <strong>Resumo:</strong> {students.filter((s) => s.presente).length} presentes de{" "}
                  {students.length} alunos (
                  {Math.round((students.filter((s) => s.presente).length / students.length) * 100)}
                  %)
                </p>
              </div>

              <button className="save-button" onClick={saveAttendance} disabled={loading}>
                {loading ? "Salvando..." : "Salvar Presença"}
              </button>
            </>
          )}

          {selectedClass && students.length === 0 && !loading && (
            <p className="empty-message">Nenhum aluno encontrado para esta turma.</p>
          )}

          {!selectedClass && (
            <div className="instruction-box">
              <p>Selecione uma turma para visualizar a lista de alunos e registrar presenças.</p>
            </div>
          )}
        </>
      )}

      <button onClick={() => navigate("/dashboard")} style={{ marginTop: "20px" }}>
        Voltar para o Dashboard
      </button>
    </div>
  );
};

export default LancarPresenca;