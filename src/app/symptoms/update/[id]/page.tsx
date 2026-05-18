"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { api } from "../../../../services/api";
import { Caveat } from "next/font/google";

const diaryFont = Caveat({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

function getEmoji(value: number) {
  if (value <= 3) return "😊";
  if (value <= 6) return "😐";
  if (value <= 8) return "😟";
  return "😢";
}

export default function UpdateSymptomPage() {
  const router = useRouter();
  const params = useParams();

  const symptomId = params.id;

  const [painLevel, setPainLevel] = useState(1);
  const [fatigueLevel, setFatigueLevel] = useState(1);
  const [sleepQuality, setSleepQuality] = useState(1);
  const [mood, setMood] = useState("");
  const [notes, setNotes] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    async function loadSymptom() {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const response = await api.get(`/symptoms/${symptomId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setPainLevel(response.data.painLevel);
        setFatigueLevel(response.data.fatigueLevel);
        setSleepQuality(response.data.sleepQuality);
        setMood(response.data.mood);
        setNotes(response.data.notes || "");
      } catch {
        setError("Erro ao carregar sintoma");
      } finally {
        setLoadingData(false);
      }
    }

    loadSymptom();
  }, [router, symptomId]);

  async function handleUpdateSymptom(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      await api.put(
        `/symptoms/${symptomId}`,
        {
          painLevel,
          fatigueLevel,
          sleepQuality,
          mood,
          notes,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      router.push("/symptoms");
    } catch (error: any) {
      setError(error.response?.data?.error || "Erro ao atualizar sintomas");
    } finally {
      setLoading(false);
    }
  }

  if (loadingData) {
    return (
      <div className="min-h-screen bg-rose-50 flex items-center justify-center">
        <p className="text-rose-700">Carregando registro...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-rose-50 flex items-center justify-center p-6">
      <div className="w-full max-w-5xl bg-rose-100 rounded-3xl shadow-2xl p-4 border border-rose-200">
        <div className="grid grid-cols-1 md:grid-cols-2 rounded-3xl bg-white overflow-hidden border border-rose-100">
          <div className="bg-rose-50 p-8 border-r border-rose-200">
            <p className="text-sm text-rose-500 mb-3">FibroLink</p>

            <h1
              className={`${diaryFont.className} text-5xl font-bold text-rose-950 leading-tight`}
            >
              Editar diário de sintomas
            </h1>

            <p className="text-rose-700 mt-4 leading-relaxed">
              Atualize as informações do seu registro de sintomas.
            </p>

            <div className="mt-10 space-y-5">
              <div className="bg-white rounded-2xl p-5 border border-rose-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-rose-900 font-semibold">Dor</p>
                  <p className="text-3xl font-bold text-rose-700">
                    {painLevel}/10
                  </p>
                </div>
                <span className="text-5xl">{getEmoji(painLevel)}</span>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-rose-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-rose-900 font-semibold">Fadiga</p>
                  <p className="text-3xl font-bold text-rose-700">
                    {fatigueLevel}/10
                  </p>
                </div>
                <span className="text-5xl">{getEmoji(fatigueLevel)}</span>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-rose-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-rose-900 font-semibold">Sono</p>
                  <p className="text-3xl font-bold text-rose-700">
                    {sleepQuality}/10
                  </p>
                </div>
                <span className="text-5xl">{getEmoji(10 - sleepQuality)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-8">
            <div className="flex justify-end">
              <button
                onClick={() => router.push("/symptoms")}
                className="mb-6 flex items-center gap-2 text-rose-700 hover:text-rose-900 cursor-pointer transition font-semibold"
              >
                ← Voltar
              </button>
            </div>
            <h2 className="text-2xl font-bold text-rose-950 mb-2">
              Atualizar registro
            </h2>

            <p className="text-rose-600 mb-8">
              Modifique os campos abaixo e salve novamente.
            </p>

            <form onSubmit={handleUpdateSymptom} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-rose-900 mb-2">
                  Nível de dor: {painLevel}
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={painLevel}
                  onChange={(e) => setPainLevel(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-rose-900 mb-2">
                  Nível de fadiga: {fatigueLevel}
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={fatigueLevel}
                  onChange={(e) => setFatigueLevel(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-rose-900 mb-2">
                  Qualidade do sono: {sleepQuality}
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={sleepQuality}
                  onChange={(e) => setSleepQuality(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <input
                type="text"
                placeholder="Ex: cansada, tranquila, ansiosa..."
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className={`${diaryFont.className} w-full border border-rose-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-400 text-2xl text-rose-950 placeholder:text-rose-400 bg-rose-50`}
              />

              <textarea
                placeholder="Escreva um pouco sobre seu dia..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={`${diaryFont.className} w-full border border-rose-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-400 text-2xl text-rose-950 placeholder:text-rose-400 bg-rose-50 min-h-32 resize-none`}
              />

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="cursor-pointer w-full bg-rose-600 hover:bg-rose-700 transition text-white py-3 rounded-xl font-semibold disabled:opacity-60"
              >
                {loading ? "Salvando..." : "Salvar alterações"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
