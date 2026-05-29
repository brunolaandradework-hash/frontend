"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../services/api";
import Image from "next/image";

interface Post {
  id: number;
  content: string;
  createdAt: string;
  user: {
    id: number;
    name: string;
  };
  _count?: {
    comments: number;
  };
}

export default function PostsPage() {
  const router = useRouter();

  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState("");
  const [loggedUserId, setLoggedUserId] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | "mine" | "others">("all");

  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");

  const filteredPosts = posts.filter((post) => {
    if (filter === "mine") return post.user.id === loggedUserId;
    if (filter === "others") return post.user.id !== loggedUserId;
    return true;
  });

  useEffect(() => {
    async function loadPosts() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const meResponse = await api.get("/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setLoggedUserId(meResponse.data.id);

        const response = await api.get("/posts", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setPosts(response.data);
      } catch {
        setError("Erro ao carregar publicações");
      } finally {
        setLoading(false);
      }
    }

    loadPosts();
  }, [router]);

  async function handleCreatePost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!content.trim()) return;

    try {
      setPublishing(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      await api.post(
        "/posts",
        { content },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setContent("");

      const response = await api.get("/posts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setPosts(response.data);
      setFilter("all");
    } catch {
      setError("Erro ao criar publicação");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-rose-50 via-pink-50 to-white">
      <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-rose-100">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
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
          <div>
            <h1 className="text-2xl font-black text-rose-950">
              Fórum FibroLink
            </h1>
            <p className="text-xs text-rose-500">
              Espaço de troca entre usuárias
            </p>
          </div>

          <button
            onClick={() => router.push("/me")}
            className="cursor-pointer bg-rose-100 hover:bg-rose-200 transition text-rose-800 px-4 py-2 rounded-xl font-semibold"
          >
            Voltar
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <section className="bg-white border border-rose-100 rounded-4xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-black text-rose-950 mb-2">
            Criar publicação
          </h2>

          <p className="text-rose-700 mb-5">
            Compartilhe uma experiência, dúvida ou relato com a comunidade.
          </p>

          <form onSubmit={handleCreatePost} className="space-y-4">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Escreva sua publicação..."
              className="w-full min-h-32 resize-none rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 outline-none focus:ring-2 focus:ring-rose-400 text-rose-950 placeholder:text-rose-400"
            />

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={publishing}
              className="cursor-pointer w-full bg-rose-600 hover:bg-rose-700 transition text-white py-3 rounded-2xl font-bold disabled:opacity-60"
            >
              {publishing ? "Publicando..." : "Publicar"}
            </button>
          </form>
        </section>

        <section className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => setFilter("all")}
            className={`cursor-pointer px-4 py-2 rounded-xl font-semibold transition ${
              filter === "all"
                ? "bg-rose-600 text-white"
                : "bg-white text-rose-800 border border-rose-200 hover:bg-rose-50"
            }`}
          >
            Todas
          </button>

          <button
            onClick={() => setFilter("mine")}
            className={`cursor-pointer px-4 py-2 rounded-xl font-semibold transition ${
              filter === "mine"
                ? "bg-rose-600 text-white"
                : "bg-white text-rose-800 border border-rose-200 hover:bg-rose-50"
            }`}
          >
            Minhas postagens
          </button>

          <button
            onClick={() => setFilter("others")}
            className={`cursor-pointer px-4 py-2 rounded-xl font-semibold transition ${
              filter === "others"
                ? "bg-rose-600 text-white"
                : "bg-white text-rose-800 border border-rose-200 hover:bg-rose-50"
            }`}
          >
            Outras usuárias
          </button>
        </section>

        {loading && <p className="text-rose-700">Carregando publicações...</p>}

        {!loading && filteredPosts.length === 0 && (
          <div className="bg-white border border-rose-100 rounded-3xl shadow-md p-8 text-center">
            <p className="text-rose-800 font-semibold">
              Nenhuma publicação encontrada.
            </p>
          </div>
        )}

        <section className="space-y-5">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              onClick={() => router.push(`/posts/${post.id}`)}
              className="cursor-pointer bg-white border border-rose-100 rounded-3xl shadow-md hover:shadow-xl hover:bg-rose-50 transition-all duration-200 overflow-hidden"
            >
              <div className="bg-rose-100/80 border-b border-rose-200 px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-rose-950">
                      {post.user.name}
                    </h3>

                    {post.user.id === loggedUserId && (
                      <span className="bg-rose-600 text-white text-[11px] px-2 py-1 rounded-full font-semibold">
                        Você
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-rose-600">
                    {new Date(post.createdAt).toLocaleString("pt-BR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <span className="bg-white border border-rose-200 text-rose-700 px-3 py-1 rounded-full text-sm font-semibold">
                  {post._count?.comments || 0} comentários
                </span>
              </div>

              <div className="p-6">
                <p className="text-rose-900 leading-relaxed whitespace-pre-line">
                  {post.content}
                </p>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
