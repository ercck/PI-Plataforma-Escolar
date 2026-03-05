import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

const API = "http://localhost:5000";

function hojeISO() {
  return new Date().toISOString().slice(0, 10);
}

function primeiroDiaDoMesISO() {
  const d = new Date();
  const first = new Date(d.getFullYear(), d.getMonth(), 1);
  return first.toISOString().slice(0, 10);
}

export default function RelatorioPresencaPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [turmas, setTurmas] = useState([]);
  const [turmaId, setTurmaId] = useState("");
  const [dataInicio, setDataInicio] = useState(primeiroDiaDoMesISO());
  const [dataFim, setDataFim] = useState(hojeISO());
  const [relatorio, setRelatorio] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  // 1) Pegar turmaId/inicio/fim da URL (se existir)
  useEffect(() => {
    const turmaIdFromUrl = searchParams.get("turmaId");
    const inicioFromUrl = searchParams.get("inicio");
    const fimFromUrl = searchParams.get("fim");

    if (turmaIdFromUrl) setTurmaId(turmaIdFromUrl);
    if (inicioFromUrl) setDataInicio(inicioFromUrl);
    if (fimFromUrl) setDataFim(fimFromUrl);
  }, [searchParams]);

  // 2) Carregar turmas
  useEffect(() => {
    (async () => {
      try {
        if (!token) {
          navigate("/");
          return;
        }

        const res = await fetch(`${API}/turmas`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          alert("Sessão expirada. Faça login novamente.");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/");
          return;
        }

        const data = await res.json();
        setTurmas(data);
      } catch (err) {
        console.error(err);
        alert("Erro ao carregar turmas.");
      }
    })();
  }, [token, navigate]);

  // 3) Gerar relatório (função)
  async function gerarRelatorio() {
    if (!turmaId || !dataInicio || !dataFim) {
      alert("Selecione turma e período");
      return;
    }

    if (dataInicio > dataFim) {
      alert("Data início não pode ser maior que data fim.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `${API}/relatorios/presencas?turmaId=${turmaId}&dataInicio=${dataInicio}&dataFim=${dataFim}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 401) {
        alert("Sessão expirada. Faça login novamente.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
        return;
      }

      const data = await res.json();
      setRelatorio(data);
    } catch (err) {
      console.error(err);
      alert("Erro ao gerar relatório.");
      setRelatorio([]);
    } finally {
      setLoading(false);
    }
  }

  // 4) (Opcional) Se vier turmaId pela URL, pode gerar automático quando as datas já existem
  useEffect(() => {
    const turmaIdFromUrl = searchParams.get("turmaId");
    if (turmaIdFromUrl && turmaId && dataInicio && dataFim) {
      // evita ficar chamando toda hora: só dispara se ainda não tem relatório
      if (relatorio.length === 0) {
        gerarRelatorio();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turmaId]);

  return (
    <div className="page">
      <h2>Relatório de Presença</h2>

      <div className="controls">
        <label>Turma</label>
        <select value={turmaId} onChange={(e) => setTurmaId(e.target.value)}>
          <option value="">Selecione</option>
          {turmas.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nome}
            </option>
          ))}
        </select>

        <label>Data início</label>
        <input
          type="date"
          value={dataInicio}
          onChange={(e) => setDataInicio(e.target.value)}
        />

        <label>Data fim</label>
        <input
          type="date"
          value={dataFim}
          onChange={(e) => setDataFim(e.target.value)}
        />

        <button onClick={gerarRelatorio} disabled={loading}>
          {loading ? "Gerando..." : "Gerar Relatório"}
        </button>

        <button onClick={() => navigate("/dashboard")} style={{ marginTop: 10 }}>
          Voltar
        </button>
      </div>

      {relatorio.length > 0 && (
        <table border="1" style={{ marginTop: "20px", width: "100%" }}>
          <thead>
            <tr>
              <th>Aluno</th>
              <th>Matrícula</th>
              <th>Dias</th>
              <th>Presentes</th>
              <th>Faltas</th>
              <th>Frequência</th>
            </tr>
          </thead>

          <tbody>
            {relatorio.map((r) => (
              <tr key={r.aluno_id}>
                <td>{r.nome}</td>
                <td>{r.matricula}</td>
                <td>{r.dias_lancados}</td>
                <td>{r.presentes}</td>
                <td>{r.faltas}</td>
                <td>{r.frequencia}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {relatorio.length === 0 && !loading && (
        <p style={{ marginTop: 16 }}>Nenhum dado para o período selecionado.</p>
      )}
    </div>
  );
}