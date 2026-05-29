"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../services/api";

interface Symptom {
  id: number;
  painLevel: number;
  fatigueLevel: number;
  sleepQuality: number;
  mood: string;
  notes?: string;
  createdAt: string;
}

export default function SymptomsPage() {
  const router = useRouter();

  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [openModal, setOpenModal] = useState(false);
  const [selectedSymptomId, setSelectedSymptomId] = useState<number | null>(
    null,
  );
  const [openReportModal, setOpenReportModal] = useState(false);

  const availableMonths = Array.from(
    new Set(
      symptoms.map((symptom) => {
        const date = new Date(symptom.createdAt);
        return `${date.getFullYear()}-${date.getMonth() + 1}`;
      }),
    ),
  );

  const filteredSymptoms = symptoms.filter((symptom) => {
    if (selectedMonth === "all") return true;

    const date = new Date(symptom.createdAt);
    const symptomMonth = `${date.getFullYear()}-${date.getMonth() + 1}`;

    return symptomMonth === selectedMonth;
  });

  useEffect(() => {
    async function loadSymptoms() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await api.get("/symptoms", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setSymptoms(response.data);
      } catch {
        setError("Erro ao carregar sintomas");
      } finally {
        setLoading(false);
      }
    }

    loadSymptoms();
  }, [router]);

  function openDeleteModal(symptomId: number) {
    setSelectedSymptomId(symptomId);
    setOpenModal(true);
  }

  function closeDeleteModal() {
    setSelectedSymptomId(null);
    setOpenModal(false);
  }

  async function handleDeleteSymptom() {
    if (!selectedSymptomId) return;

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      await api.delete(`/symptoms/${selectedSymptomId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSymptoms((prev) =>
        prev.filter((symptom) => symptom.id !== selectedSymptomId),
      );

      closeDeleteModal();
    } catch {
      setError("Erro ao deletar sintoma");
    }
  }

  async function handleGenerateReport() {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      if (selectedMonth === "all") {
        setOpenReportModal(true);
        return;
      }

      const [year, month] = selectedMonth.split("-");

      const response = await api.get(
        `/reports/symptoms/monthly?month=${month}&year=${year}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));

      const link = document.createElement("a");
      link.href = url;
      link.download = `relatorio-sintomas-${month}-${year}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch {
      setError("Erro ao gerar relatório");
    }
  }

  return (
    <div className="min-h-screen bg-rose-50 p-6">
      {openReportModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-rose-100 p-6">
            <h2 className="text-2xl font-bold text-rose-950 mb-3">
              Selecione um mês
            </h2>

            <p className="text-rose-700 mb-6">
              Para gerar o relatório mensal é necessário selecionar um mês
              específico no filtro acima.
            </p>

            <div className="flex justify-end">
              <button
                onClick={() => setOpenReportModal(false)}
                className="cursor-pointer px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700 transition"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}
      {openModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-rose-100 p-6">
            <h2 className="text-2xl font-bold text-rose-950 mb-3">
              Deletar registro?
            </h2>

            <p className="text-rose-700 mb-6">
              Essa ação não poderá ser desfeita. Tem certeza que deseja remover
              este registro de sintomas?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={closeDeleteModal}
                className="px-4 py-2 rounded-xl border border-rose-200 text-rose-800 font-semibold hover:bg-rose-50 transition"
              >
                Cancelar
              </button>

              <button
                onClick={handleDeleteSymptom}
                className="px-4 py-2 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition"
              >
                Deletar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-rose-950">
              Histórico de Sintomas
            </h1>

            <p className="text-rose-700 mt-2">
              Veja todos os registros que você já fez.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleGenerateReport}
              className="cursor-pointer bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl font-semibold transition"
            >
              Gerar PDF
            </button>

            <button
              onClick={() => router.push("/me")}
              className="cursor-pointer bg-white border border-rose-200 text-rose-800 px-4 py-2 rounded-xl font-semibold hover:bg-rose-100 transition"
            >
              Voltar
            </button>
          </div>
        </header>

        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => setSelectedMonth("all")}
            className={`cursor-pointer px-4 py-2 rounded-xl font-semibold transition ${
              selectedMonth === "all"
                ? "bg-rose-600 text-white"
                : "bg-white text-rose-800 border border-rose-200 hover:bg-rose-50"
            }`}
          >
            Todos
          </button>

          {availableMonths.map((month) => {
            const [year, monthNumber] = month.split("-");

            return (
              <button
                key={month}
                onClick={() => setSelectedMonth(month)}
                className={`cursor-pointer px-4 py-2 rounded-xl font-semibold transition ${
                  selectedMonth === month
                    ? "bg-rose-600 text-white"
                    : "bg-white text-rose-800 border border-rose-200 hover:bg-rose-50"
                }`}
              >
                {new Date(
                  Number(year),
                  Number(monthNumber) - 1,
                ).toLocaleDateString("pt-BR", {
                  month: "long",
                  year: "numeric",
                })}
              </button>
            );
          })}
        </div>

        {loading && <p className="text-rose-700">Carregando sintomas...</p>}

        {error && <p className="text-red-500">{error}</p>}

        {!loading && filteredSymptoms.length === 0 && (
          <div className="bg-white border border-rose-100 rounded-2xl shadow-md p-8 text-center">
            <p className="text-rose-800 text-lg font-semibold">
              Nenhum sintoma encontrado para este filtro.
            </p>

            <button
              onClick={() => router.push("/symptoms/create")}
              className="mt-5 bg-rose-600 hover:bg-rose-700 transition text-white px-6 py-3 rounded-xl font-semibold"
            >
              Criar registro
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredSymptoms.map((symptom) => (
            <div
              key={symptom.id}
              className="bg-white border border-rose-100 rounded-3xl shadow-md hover:shadow-xl transition overflow-hidden"
            >
              <div className="bg-linear-to-r from-rose-100 to-rose-50 px-6 py-5 border-b border-rose-100">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-wide text-rose-500 font-semibold">
                      Registro do dia
                    </p>

                    <div className="mt-1 flex items-end gap-3">
                      <h2 className="text-4xl font-bold text-rose-950 leading-none">
                        {new Date(symptom.createdAt).toLocaleTimeString(
                          "pt-BR",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </h2>

                      <p className="text-sm text-rose-700 mb-1">
                        {new Date(symptom.createdAt).toLocaleDateString(
                          "pt-BR",
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        router.push(`/symptoms/update/${symptom.id}`)
                      }
                      className="bg-white hover:bg-rose-100 text-rose-800 px-4 py-2 rounded-xl font-semibold border border-rose-200 transition"
                    >
                      Editar
                    </button>

                    <button
                      onClick={() => openDeleteModal(symptom.id)}
                      className="bg-red-50 hover:bg-red-100 text-red-700 px-4 py-2 rounded-xl font-semibold border border-red-100 transition"
                    >
                      Deletar
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-rose-50 rounded-2xl p-4 text-center border border-rose-100">
                    <p className="text-sm text-rose-600 font-medium">Dor</p>

                    <p className="text-2xl font-bold text-rose-950 mt-1">
                      {symptom.painLevel}
                      <span className="text-base text-rose-500">/10</span>
                    </p>
                  </div>

                  <div className="bg-rose-50 rounded-2xl p-4 text-center border border-rose-100">
                    <p className="text-sm text-rose-600 font-medium">Fadiga</p>

                    <p className="text-2xl font-bold text-rose-950 mt-1">
                      {symptom.fatigueLevel}
                      <span className="text-base text-rose-500">/10</span>
                    </p>
                  </div>

                  <div className="bg-rose-50 rounded-2xl p-4 text-center border border-rose-100">
                    <p className="text-sm text-rose-600 font-medium">Sono</p>

                    <p className="text-2xl font-bold text-rose-950 mt-1">
                      {symptom.sleepQuality}
                      <span className="text-base text-rose-500">/10</span>
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4">
                    <p className="text-sm font-semibold text-rose-600 mb-1">
                      Humor
                    </p>

                    <p className="text-rose-950 text-lg">{symptom.mood}</p>
                  </div>

                  {symptom.notes && (
                    <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4">
                      <p className="text-sm font-semibold text-rose-600 mb-1">
                        Observações
                      </p>

                      <p className="text-rose-900 leading-relaxed">
                        {symptom.notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
