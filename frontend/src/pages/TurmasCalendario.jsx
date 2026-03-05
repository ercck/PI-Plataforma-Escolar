import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function toISODate(d) {
  return d.toISOString().slice(0, 10);
}

function firstDayOfMonth(year, monthIndex) {
  return new Date(year, monthIndex, 1);
}

function lastDayOfMonth(year, monthIndex) {
  // dia 0 do mês seguinte = último dia do mês atual
  return new Date(year, monthIndex + 1, 0);
}

export default function TurmasCalendario() {
  const navigate = useNavigate();

  const [turmas, setTurmas] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form turma
  const [nome, setNome] = useState("");
  const [serie, setSerie] = useState("");
  const [anoLetivo, setAnoLetivo] = useState(new Date().getFullYear());

  // Calendário de aulas
  const [turmaSelecionada, setTurmaSelecionada] = useState("");
  const [mes, setMes] = useState(() => String(new Date().getMonth() + 1).padStart(2, "0")); // "01".."12"
  const [ano, setAno] = useState(() => String(new Date().getFullYear()));

  const [aulas, setAulas] = useState([]);
  const [loadingAulas, setLoadingAulas] = useState(false);

  // Form aula
  const [dataAula, setDataAula] = useState("");
  const [tituloAula, setTituloAula] = useState("");
  const [descricaoAula, setDescricaoAula] = useState("");

  const token = localStorage.getItem("token");

  const api = useMemo(() => {
    return axios.create({
      baseURL: "http://localhost:5000",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }, [token]);

  const fetchTurmas = async () => {
    try {
      const response = await api.get("/turmas");
      setTurmas(response.data);
    } catch (error) {
      console.error("Erro ao buscar turmas:", error?.response?.data || error.message);

      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }
    fetchTurmas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Quando carregar turmas pela primeira vez, selecionar a primeira automaticamente (se quiser)
  useEffect(() => {
    if (!turmaSelecionada && turmas.length > 0) {
      setTurmaSelecionada(String(turmas[0].id));
    }
  }, [turmas, turmaSelecionada]);

  const periodo = useMemo(() => {
    const y = Number(ano);
    const mIdx = Number(mes) - 1;
    const inicio = toISODate(firstDayOfMonth(y, mIdx));
    const fim = toISODate(lastDayOfMonth(y, mIdx));
    return { inicio, fim };
  }, [ano, mes]);

  const fetchAulas = async () => {
    if (!turmaSelecionada) {
      setAulas([]);
      return;
    }

    setLoadingAulas(true);
    try {
      const response = await api.get("/aulas", {
        params: {
          turmaId: turmaSelecionada,
          inicio: periodo.inicio,
          fim: periodo.fim,
        },
      });
      setAulas(response.data);
    } catch (error) {
      console.error("Erro ao buscar aulas:", error?.response?.data || error.message);

      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
      } else {
        alert("Erro ao buscar aulas do calendário.");
      }
    } finally {
      setLoadingAulas(false);
    }
  };

  // carrega aulas quando turma/mês/ano muda
  useEffect(() => {
    fetchAulas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turmaSelecionada, periodo.inicio, periodo.fim]);

  const handleCriarTurma = async (e) => {
    e.preventDefault();

    try {
      // Agora NÃO mandamos "calendario" dentro da turma.
      await api.post("/turmas", {
        nome,
        serie,
        ano_letivo: Number(anoLetivo),
      });

      setNome("");
      setSerie("");
      setAnoLetivo(new Date().getFullYear());

      setLoading(true);
      await fetchTurmas();
      alert("Turma criada com sucesso!");
    } catch (error) {
      console.error("Erro ao criar turma:", error?.response?.data || error.message);
      alert("Erro ao criar turma. Confira os campos.");
    }
  };

  // ✅ EXCLUIR TURMA
  const handleExcluirTurma = async (id) => {
    const ok = window.confirm("Tem certeza que deseja excluir esta turma? (Isso também remove aulas e alunos ligados)");
    if (!ok) return;

    try {
      await api.delete(`/turmas/${id}`);
      setTurmas((prev) => prev.filter((t) => t.id !== id));

      // se apagou a turma selecionada, limpar seleção
      if (String(id) === String(turmaSelecionada)) {
        setTurmaSelecionada("");
        setAulas([]);
      }

      alert("Turma excluída com sucesso!");
    } catch (error) {
      console.error("Erro ao excluir turma:", error?.response?.data || error.message);
      alert("Erro ao excluir turma.");
    }
  };

  // ✅ CRIAR AULA
  const handleCriarAula = async (e) => {
    e.preventDefault();

    if (!turmaSelecionada) {
      alert("Selecione uma turma para adicionar aula.");
      return;
    }
    if (!dataAula || !tituloAula) {
      alert("Preencha data e título da aula.");
      return;
    }

    try {
      await api.post("/aulas", {
        turmaId: Number(turmaSelecionada),
        data: dataAula,
        titulo: tituloAula,
        descricao: descricaoAula || null,
      });

      setDataAula("");
      setTituloAula("");
      setDescricaoAula("");

      await fetchAulas();
      alert("Aula adicionada no calendário!");
    } catch (error) {
      console.error("Erro ao criar aula:", error?.response?.data || error.message);

      if (error?.response?.status === 409) {
        alert("Já existe uma aula com esse título nessa data para essa turma.");
      } else {
        alert("Erro ao adicionar aula.");
      }
    }
  };

  // ✅ EXCLUIR AULA
  const handleExcluirAula = async (aulaId) => {
    const ok = window.confirm("Excluir esta aula do calendário?");
    if (!ok) return;

    try {
      await api.delete(`/aulas/${aulaId}`);
      setAulas((prev) => prev.filter((a) => a.id !== aulaId));
    } catch (error) {
      console.error("Erro ao excluir aula:", error?.response?.data || error.message);
      alert("Erro ao excluir aula.");
    }
  };

  const aulasAgrupadas = useMemo(() => {
    // agrupa por data (YYYY-MM-DD)
    const map = new Map();
    for (const a of aulas) {
      const d = (a.data || "").slice(0, 10);
      if (!map.has(d)) map.set(d, []);
      map.get(d).push(a);
    }
    // ordena datas
    const datas = Array.from(map.keys()).sort();
    return datas.map((d) => ({ data: d, itens: map.get(d) }));
  }, [aulas]);

  if (loading) {
    return <div className="card">Carregando turmas...</div>;
  }

  return (
    <div className="card">
      <h2>Turmas e Calendário de Aulas</h2>

      {/* FORM CRIAR TURMA */}
      <div style={{ marginBottom: 20, padding: 12, border: "1px solid #ddd", borderRadius: 8 }}>
        <h3>Criar nova turma</h3>

        <form onSubmit={handleCriarTurma}>
          <input
            type="text"
            placeholder="Nome da turma (ex: Turma A)"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Série (ex: 7º ano)"
            value={serie}
            onChange={(e) => setSerie(e.target.value)}
            required
          />

          <input
            type="number"
            placeholder="Ano letivo (ex: 2026)"
            value={anoLetivo}
            onChange={(e) => setAnoLetivo(e.target.value)}
            required
          />

          <button type="submit" style={{ marginTop: 10 }}>
            Criar Turma
          </button>
        </form>
      </div>

      {/* ✅ CALENDÁRIO DE AULAS (NOVO) */}
      <div style={{ marginBottom: 20, padding: 12, border: "1px solid #ddd", borderRadius: 8 }}>
        <h3>Calendário de Aulas</h3>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <label>
            Turma:&nbsp;
            <select value={turmaSelecionada} onChange={(e) => setTurmaSelecionada(e.target.value)}>
              <option value="">Selecione</option>
              {turmas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nome}
                </option>
              ))}
            </select>
          </label>

          <label>
            Mês:&nbsp;
            <select value={mes} onChange={(e) => setMes(e.target.value)}>
              <option value="01">01</option>
              <option value="02">02</option>
              <option value="03">03</option>
              <option value="04">04</option>
              <option value="05">05</option>
              <option value="06">06</option>
              <option value="07">07</option>
              <option value="08">08</option>
              <option value="09">09</option>
              <option value="10">10</option>
              <option value="11">11</option>
              <option value="12">12</option>
            </select>
          </label>

          <label>
            Ano:&nbsp;
            <input value={ano} onChange={(e) => setAno(e.target.value)} style={{ width: 90 }} />
          </label>

          <span style={{ opacity: 0.8 }}>
            Período: <strong>{periodo.inicio}</strong> até <strong>{periodo.fim}</strong>
          </span>

          <button onClick={fetchAulas} disabled={!turmaSelecionada || loadingAulas}>
            {loadingAulas ? "Carregando..." : "Recarregar"}
          </button>
        </div>

        <hr style={{ margin: "12px 0" }} />

        <h4>Adicionar aula</h4>
        <form onSubmit={handleCriarAula} style={{ display: "grid", gap: 8, maxWidth: 520 }}>
          <input type="date" value={dataAula} onChange={(e) => setDataAula(e.target.value)} />

          <input
            type="text"
            placeholder="Título da aula (ex: Revisão de Frações)"
            value={tituloAula}
            onChange={(e) => setTituloAula(e.target.value)}
          />

          <input
            type="text"
            placeholder="Descrição (opcional)"
            value={descricaoAula}
            onChange={(e) => setDescricaoAula(e.target.value)}
          />

          <button type="submit" disabled={!turmaSelecionada || loadingAulas}>
            Adicionar no calendário
          </button>
        </form>

        <hr style={{ margin: "12px 0" }} />

        <h4>Aulas do mês</h4>

        {!turmaSelecionada && <p>Selecione uma turma para ver as aulas.</p>}

        {turmaSelecionada && loadingAulas && <p>Carregando aulas...</p>}

        {turmaSelecionada && !loadingAulas && aulasAgrupadas.length === 0 && (
          <p>Nenhuma aula cadastrada neste mês.</p>
        )}

        {aulasAgrupadas.length > 0 && (
          <div style={{ marginTop: 10 }}>
            {aulasAgrupadas.map((grupo) => (
              <div
                key={grupo.data}
                style={{
                  marginBottom: 12,
                  padding: 10,
                  border: "1px solid #ccc",
                  borderRadius: 8,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{grupo.data}</strong>
                  <span style={{ opacity: 0.7 }}>{grupo.itens.length} aula(s)</span>
                </div>

                <ul style={{ marginTop: 8 }}>
                  {grupo.itens.map((a) => (
                    <li key={a.id} style={{ marginBottom: 6 }}>
                      <strong>{a.titulo}</strong>
                      {a.descricao ? <span> — {a.descricao}</span> : null}
                      <button
                        onClick={() => handleExcluirAula(a.id)}
                        style={{ marginLeft: 10 }}
                        title="Excluir aula"
                      >
                        Excluir
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* LISTA TURMAS */}
      {turmas.length > 0 ? (
        <div>
          <h3>Turmas Ativas</h3>

          <ul style={{ listStyleType: "none", padding: 0 }}>
            {turmas.map((turma) => (
              <li
                key={turma.id}
                style={{
                  marginBottom: "10px",
                  padding: "10px",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                }}
              >
                <strong>{turma.nome}</strong>
                <div>Série: {turma.serie}</div>
                <div>Ano letivo: {turma.ano_letivo}</div>

                <button onClick={() => handleExcluirTurma(turma.id)} style={{ marginTop: 10 }}>
                  Excluir Turma
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p>Nenhuma turma cadastrada ainda.</p>
      )}

      <button onClick={() => navigate("/dashboard")} style={{ marginTop: 20 }}>
        Voltar para o Dashboard
      </button>
    </div>
  );
}