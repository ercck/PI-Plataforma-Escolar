import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function hojeISO() {
  return new Date().toISOString().slice(0, 10);
}

function primeiroDiaDoMesISO() {
  const d = new Date();
  const first = new Date(d.getFullYear(), d.getMonth(), 1);
  return first.toISOString().slice(0, 10);
}

export default function AcompanharAlunosPage() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const api = useMemo(() => {
    return axios.create({
      baseURL: "http://localhost:5000",
      headers: { Authorization: `Bearer ${token}` },
    });
  }, [token]);

  const [turmas, setTurmas] = useState([]);
  const [turmaSelecionada, setTurmaSelecionada] = useState("");
  const [alunos, setAlunos] = useState([]);
  const [loading, setLoading] = useState(true);

  // form aluno
  const [nome, setNome] = useState("");
  const [matricula, setMatricula] = useState("");

  const fetchTurmas = async () => {
    const res = await api.get("/turmas");
    setTurmas(res.data);
    if (res.data.length > 0) setTurmaSelecionada(String(res.data[0].id));
  };

  const fetchAlunos = async (turmaId) => {
    if (!turmaId) return;
    const res = await api.get(`/alunos/turma/${turmaId}`);
    setAlunos(res.data);
  };

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    (async () => {
      try {
        await fetchTurmas();
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) navigate("/");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!turmaSelecionada) return;
    fetchAlunos(turmaSelecionada);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turmaSelecionada]);

  const handleCriarAluno = async (e) => {
    e.preventDefault();
    if (!turmaSelecionada) return alert("Selecione uma turma.");

    try {
      await api.post(`/alunos/turma/${turmaSelecionada}`, { nome, matricula });
      setNome("");
      setMatricula("");
      await fetchAlunos(turmaSelecionada);
      alert("Aluno cadastrado!");
    } catch (err) {
      console.error(err);
      alert("Erro ao cadastrar aluno.");
    }
  };

  const handleExcluirAluno = async (id) => {
    if (!confirm("Tem certeza que deseja excluir este aluno?")) return;

    try {
      await api.delete(`/alunos/${id}`);
      await fetchAlunos(turmaSelecionada);
    } catch (err) {
      console.error(err);
      alert("Erro ao excluir aluno.");
    }
  };

  // ✅ ir para relatório já com turmaId + período padrão
  const irParaRelatorio = () => {
    if (!turmaSelecionada) return;

    const inicio = primeiroDiaDoMesISO();
    const fim = hojeISO();

    navigate(`/relatorio?turmaId=${turmaSelecionada}&inicio=${inicio}&fim=${fim}`);
  };

  if (loading) return <div className="card">Carregando...</div>;

  return (
    <div className="card">
      <h2>Acompanhar Alunos</h2>

      {/* Selecionar turma */}
      <div style={{ marginBottom: 12 }}>
        <label>
          <strong>Turma:</strong>
        </label>

        <select
          value={turmaSelecionada}
          onChange={(e) => setTurmaSelecionada(e.target.value)}
          style={{ marginLeft: 8, padding: 6 }}
        >
          {turmas.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nome} — {t.serie}
            </option>
          ))}
        </select>

        {/* ✅ Botão do relatório (agora igual aos demais) */}
        <button
          onClick={irParaRelatorio}
          disabled={!turmaSelecionada}
          style={{
            marginTop: 10,
            width: "100%",
            padding: "12px 14px",
            border: "none",
            borderRadius: 10,
            background: "#000",
            color: "#fff",
            fontWeight: 600,
            cursor: turmaSelecionada ? "pointer" : "not-allowed",
            opacity: turmaSelecionada ? 1 : 0.6,
          }}
        >
          Ver relatório de presença da turma
        </button>
      </div>

      {/* Form cadastrar aluno */}
      <div style={{ marginBottom: 20, padding: 12, border: "1px solid #ddd", borderRadius: 8 }}>
        <h3>Cadastrar aluno</h3>
        <form onSubmit={handleCriarAluno}>
          <input
            type="text"
            placeholder="Nome do aluno"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Matrícula (opcional)"
            value={matricula}
            onChange={(e) => setMatricula(e.target.value)}
          />
          <button type="submit" style={{ marginTop: 10 }}>
            Cadastrar
          </button>
        </form>
      </div>

      {/* Lista alunos */}
      <h3>Alunos</h3>
      {alunos.length === 0 ? (
        <p>Nenhum aluno cadastrado nesta turma.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {alunos.map((a) => (
            <li
              key={a.id}
              style={{
                marginBottom: 10,
                padding: 10,
                border: "1px solid #ccc",
                borderRadius: 8,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div>
                <strong>{a.nome}</strong>
                {a.matricula ? <div>Matrícula: {a.matricula}</div> : null}
              </div>

              <button onClick={() => handleExcluirAluno(a.id)}>Excluir</button>
            </li>
          ))}
        </ul>
      )}

      <button onClick={() => navigate("/dashboard")} style={{ marginTop: 20 }}>
        Voltar para o Dashboard
      </button>
    </div>
  );
}