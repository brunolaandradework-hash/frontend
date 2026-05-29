"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../../services/api";
import Image from "next/image";

interface User {
  id: number;
  name: string;
  email: string;
}

interface Symptom {
  id: number;
  painLevel: number;
  fatigueLevel: number;
  sleepQuality: number;
  mood: string;
  createdAt: string;
}

interface Post {
  id: number;
  content: string;
  createdAt: string;
  user: {
    id: number;
    name: string;
  };
}

export default function MePage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [openUserMenu, setOpenUserMenu] = useState(false);

  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    async function loadData() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const userResponse = await api.get("/auth/me", { headers });
        const symptomsResponse = await api.get("/symptoms", { headers });
        const postsResponse = await api.get("/posts", { headers });

        setUser(userResponse.data);
        setSymptoms(symptomsResponse.data);
        setPosts(postsResponse.data);
      } catch {
        localStorage.removeItem("token");
        router.push("/login");
      }
    }

    loadData();
  }, [router]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenUserMenu(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    router.push("/login");
  }

  const lastSymptom = symptoms[0];

  const averagePain =
    symptoms.length > 0
      ? (
          symptoms.reduce((total, symptom) => total + symptom.painLevel, 0) /
          symptoms.length
        ).toFixed(1)
      : "0";

  const myPosts = posts.filter((post) => post.user.id === user?.id);

  return (
    <div className="min-h-screen bg-linear-to-br from-rose-50 via-pink-50 to-white">
      <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-rose-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="FibroLink"
              width={64}
              height={64}
              style={{
                width: "auto",
                height: "64px",
              }}
              className="object-contain"
            />

            <h1 className="text-2xl font-bold text-rose-950">FibroLink</h1>
          </div>

          <div className="relative flex items-center gap-4" ref={menuRef}>
            <button
              onClick={() => setOpenUserMenu(!openUserMenu)}
              className="cursor-pointer flex items-center gap-3 bg-white hover:bg-rose-50 border border-rose-100 rounded-2xl px-3 py-2 transition"
            >
              <div className="h-10 w-10 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-800 font-bold">
                {user?.name?.charAt(0).toUpperCase() || "?"}
              </div>

              <div className="hidden sm:block text-left">
                <p className="text-sm text-rose-950 font-bold">
                  {user ? user.name : "Carregando..."}
                </p>
                <p className="text-xs text-rose-500">Usuária logada</p>
              </div>
            </button>

            {openUserMenu && (
              <div className="absolute right-0 top-16 w-64 bg-white border border-rose-100 rounded-3xl shadow-xl p-4 z-50">
                <div className="flex items-center gap-3 pb-4 border-b border-rose-100">
                  <div className="h-11 w-11 rounded-full bg-rose-100 flex items-center justify-center text-rose-800 font-bold">
                    {user?.name?.charAt(0).toUpperCase() || "?"}
                  </div>

                  <div>
                    <p className="text-rose-950 font-bold">{user?.name}</p>
                    <p className="text-xs text-rose-500">{user?.email}</p>
                  </div>
                </div>

                <button
                  onClick={() => router.push("/symptoms")}
                  className="cursor-pointer w-full text-left px-3 py-3 rounded-xl text-rose-800 hover:bg-rose-50 font-semibold"
                >
                  Histórico de sintomas
                </button>

                <button
                  onClick={handleLogout}
                  className="cursor-pointer w-full text-left px-3 py-3 rounded-xl text-red-600 hover:bg-red-50 font-semibold"
                >
                  Sair
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <section className="relative overflow-hidden bg-white rounded-4xl border border-rose-100 shadow-xl p-8 md:p-10 mb-8">
          <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-rose-100 blur-2xl" />
          <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-pink-100 blur-2xl" />

          <div className="relative z-10 max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-700 mb-5">
              Meu espaço
            </span>

            <h2 className="text-4xl md:text-5xl font-black text-rose-950 leading-tight">
              Bem-vinda, {user?.name || "usuária"}
            </h2>

            <p className="text-rose-700 mt-4 max-w-2xl text-lg leading-relaxed">
              Acompanhe seus registros, veja seu histórico recente e acesse as
              principais funcionalidades do FibroLink.
            </p>
          </div>
        </section>
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="group bg-white rounded-4xl shadow-md hover:shadow-xl border border-rose-100 p-7 transition">
            <div className="h-14 w-14 rounded-2xl bg-rose-100 flex items-center justify-center text-3xl mb-6">
              📝
            </div>

            <h3 className="text-2xl font-black text-rose-950">
              Registrar sintomas
            </h3>

            <p className="text-rose-700 mt-3 mb-8 leading-relaxed">
              Faça um novo registro diário de dor, fadiga, sono, humor e
              observações.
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

            <h3 className="text-2xl font-black text-rose-950">Histórico</h3>

            <p className="text-rose-700 mt-3 mb-8 leading-relaxed">
              Visualize todos os registros feitos ao longo do tempo.
            </p>

            <button
              onClick={() => router.push("/symptoms")}
              className="w-full cursor-pointer bg-rose-100 hover:bg-rose-200 transition text-rose-800 py-3 rounded-2xl font-bold"
            >
              Ver histórico
            </button>
          </div>

          <div className="group bg-white rounded-4xl shadow-md hover:shadow-xl border border-rose-100 p-7 transition">
            <div className="h-14 w-14 rounded-2xl bg-rose-100 flex items-center justify-center text-3xl mb-6">
              💬
            </div>

            <h3 className="text-2xl font-black text-rose-950">Fórum</h3>

            <p className="text-rose-700 mt-3 mb-8 leading-relaxed">
              Acesse publicações, comentários e interações da comunidade.
            </p>

            <button
              onClick={() => router.push("/posts")}
              className="w-full cursor-pointer bg-rose-100 hover:bg-rose-200 transition text-rose-800 py-3 rounded-2xl font-bold"
            >
              Acessar fórum
            </button>
          </div>
        </section>

        <section className="bg-white border border-rose-100 rounded-4xl shadow-md p-7">
          <h3 className="text-2xl font-black text-rose-950 mb-5">
            Último registro
          </h3>

          {lastSymptom ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4">
                <p className="text-sm text-rose-500 font-semibold">Dor</p>
                <p className="text-2xl font-black text-rose-950">
                  {lastSymptom.painLevel}/10
                </p>
              </div>

              <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4">
                <p className="text-sm text-rose-500 font-semibold">Fadiga</p>
                <p className="text-2xl font-black text-rose-950">
                  {lastSymptom.fatigueLevel}/10
                </p>
              </div>

              <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4">
                <p className="text-sm text-rose-500 font-semibold">Sono</p>
                <p className="text-2xl font-black text-rose-950">
                  {lastSymptom.sleepQuality}/10
                </p>
              </div>

              <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4">
                <p className="text-sm text-rose-500 font-semibold">Data</p>
                <p className="text-lg font-black text-rose-950">
                  {new Date(lastSymptom.createdAt).toLocaleDateString("pt-BR")}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-rose-700">
              Você ainda não possui registros de sintomas.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
