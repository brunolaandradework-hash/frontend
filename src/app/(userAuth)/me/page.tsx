"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../../services/api";

interface User {
  id: number;
  name: string;
  email: string;
}

export default function MePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await api.get("/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser(response.data);
      } catch {
        localStorage.removeItem("token");
        router.push("/login");
      }
    }

    loadUser();
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("token");
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-rose-50 via-pink-50 to-white">
      <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-rose-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-rose-950">
              FibroLink
            </h1>
            <p className="text-xs text-rose-500">
              Seu espaço de cuidado
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-xs text-rose-500">
                Olá,
              </p>
              <p className="text-rose-950 font-bold">
                {user ? user.name : "Carregando..."}
              </p>
            </div>

            <div className="h-10 w-10 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-800 font-bold">
              {user?.name?.charAt(0).toUpperCase() || "?"}
            </div>

            <button
              onClick={handleLogout}
              className="cursor-pointer bg-rose-600 hover:bg-rose-700 transition text-white px-4 py-2 rounded-xl font-semibold shadow-sm"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <section className="relative overflow-hidden bg-white rounded-4xl border border-rose-100 shadow-xl p-8 md:p-10 mb-8">
          <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-rose-100 blur-2xl" />
          <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-pink-100 blur-2xl" />

          <div className="relative z-10 max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-700 mb-5">
              Diário de acompanhamento
            </span>

            <h2 className="text-4xl md:text-5xl font-black text-rose-950 leading-tight">
              Bem-vinda ao seu espaço de cuidado
            </h2>

            <p className="text-rose-700 mt-4 max-w-2xl text-lg leading-relaxed">
              Registre seus sintomas, acompanhe seu histórico e mantenha sua
              rotina organizada em um ambiente simples, acolhedor e seguro.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="group bg-white rounded-4xl shadow-md hover:shadow-xl border border-rose-100 p-7 transition">
            <div className="h-14 w-14 rounded-2xl bg-rose-100 flex items-center justify-center text-3xl mb-6">
              📝
            </div>

            <h3 className="text-2xl font-black text-rose-950">
              Registrar sintomas
            </h3>

            <p className="text-rose-700 mt-3 mb-8 leading-relaxed">
              Faça um novo registro diário informando dor, fadiga, sono, humor e
              observações sobre como foi o seu dia.
            </p>

            <button
              onClick={() => router.push("/symptoms/create")}
              className="cursor-pointer w-full bg-rose-600 hover:bg-rose-700 transition text-white py-3 rounded-2xl font-bold shadow-sm"
            >
              Novo registro
            </button>
          </div>

          <div className="group bg-white rounded-4xl shadow-md hover:shadow-xl border border-rose-100 p-7 transition">
            <div className="h-14 w-14 rounded-2xl bg-pink-100 flex items-center justify-center text-3xl mb-6">
              📖
            </div>

            <h3 className="text-2xl font-black text-rose-950">
              Histórico de sintomas
            </h3>

            <p className="text-rose-700 mt-3 mb-8 leading-relaxed">
              Visualize todos os registros feitos ao longo do tempo e acompanhe
              melhor sua rotina de sintomas.
            </p>

            <button
              onClick={() => router.push("/symptoms")}
              className="w-full cursor-pointer bg-rose-100 hover:bg-rose-200 transition text-rose-800 py-3 rounded-2xl font-bold"
            >
              Ver histórico
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}