"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../../services/api";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      await api.post("/auth/register", {
        name,
        email,
        password,
      });

      router.push("/login");
    } catch (error: any) {
      setError(error.response?.data?.error || "Erro ao criar conta");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800">FibroLink</h1>

          <p className="text-gray-500 mt-2">Crie sua conta para continuar</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome
            </label>

            <input
              type="text"
              placeholder="Digite seu nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-rose-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-400 text-rose-950 placeholder:text-rose-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>

            <input
              type="email"
              placeholder="Digite seu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-rose-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-400 text-rose-950 placeholder:text-rose-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Senha
            </label>

            <input
              type="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-rose-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-400 text-rose-950 placeholder:text-rose-400"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer bg-purple-600 hover:bg-purple-700 transition text-white py-3 rounded-xl font-semibold disabled:opacity-60"
          >
            {loading ? "Criando..." : "Criar conta"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          Já possui conta?
          <a
            href="/login"
            className="text-purple-600 font-medium ml-1 hover:underline"
          >
            Entrar
          </a>
        </div>
      </div>
    </div>
  );
}
