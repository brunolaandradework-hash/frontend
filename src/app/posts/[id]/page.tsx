"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "../../../services/api";

interface Post {
  id: number;
  content: string;
  createdAt: string;
  user: {
    id: number;
    name: string;
  };
}

interface Comment {
  id: number;
  content: string;
  createdAt: string;
  user: {
    id: number;
    name: string;
  };
}

export default function PostDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const postId = params.id;

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState("");

  const [loggedUserId, setLoggedUserId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [openCommentModal, setOpenCommentModal] = useState(false);

  async function loadPostData() {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const meResponse = await api.get("/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const postResponse = await api.get(`/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const commentsResponse = await api.get(`/posts/${postId}/comments`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setLoggedUserId(meResponse.data.id);
      setPost(postResponse.data);
      setComments(commentsResponse.data);
    } catch {
      setError("Erro ao carregar postagem");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPostData();
  }, [postId]);

  async function handleCreateComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!content.trim()) return;

    try {
      setSending(true);
      setError("");

      const token = localStorage.getItem("token");

      await api.post(
        `/posts/${postId}/comments`,
        { content },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setContent("");
      setOpenCommentModal(false);
      await loadPostData();
    } catch {
      setError("Erro ao comentar");
    } finally {
      setSending(false);
    }
  }

  async function handleDeleteComment(commentId: number) {
    try {
      const token = localStorage.getItem("token");

      await api.delete(`/comments/${commentId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      await loadPostData();
    } catch {
      setError("Erro ao deletar comentário");
    }
  }

  async function handleDeletePost() {
    try {
      const token = localStorage.getItem("token");

      await api.delete(`/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      router.push("/posts");
    } catch {
      setError("Erro ao deletar postagem");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-rose-50 flex items-center justify-center">
        <p className="text-rose-700">Carregando postagem...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-rose-50 via-pink-50 to-white p-6">
      {openCommentModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-rose-100 p-6">
            <h2 className="text-2xl font-black text-rose-950 mb-2">
              Escrever comentário
            </h2>

            <p className="text-rose-600 mb-5">
              Compartilhe sua resposta para esta postagem.
            </p>

            <form onSubmit={handleCreateComment} className="space-y-4">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Digite seu comentário..."
                className="w-full min-h-32 resize-none rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 outline-none focus:ring-2 focus:ring-rose-400 text-rose-950 placeholder:text-rose-400"
              />

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setOpenCommentModal(false);
                    setContent("");
                  }}
                  className="cursor-pointer px-4 py-2 rounded-xl border border-rose-200 text-rose-800 font-semibold hover:bg-rose-50 transition"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={sending}
                  className="cursor-pointer px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700 transition disabled:opacity-60"
                >
                  {sending ? "Postando..." : "Postar comentário"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <main className="max-w-4xl mx-auto">
        <button
          onClick={() => router.push("/posts")}
          className="cursor-pointer mb-6 bg-white border border-rose-200 text-rose-800 px-4 py-2 rounded-xl font-semibold hover:bg-rose-100 transition"
        >
          ← Voltar para o fórum
        </button>

        {post && (
          <article className="bg-white border border-rose-100 rounded-4xl shadow-xl overflow-hidden mb-8">
            <div className="bg-rose-100/80 border-b border-rose-200 px-7 py-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-white border border-rose-200 flex items-center justify-center text-rose-800 font-black">
                  {post.user.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h1 className="text-xl font-black text-rose-950">
                    {post.user.name}
                  </h1>

                  <p className="text-sm text-rose-600">
                    {new Date(post.createdAt).toLocaleString("pt-BR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
              </div>

              {post.user.id === loggedUserId && (
                <button
                  onClick={handleDeletePost}
                  className="cursor-pointer bg-red-50 hover:bg-red-100 text-red-700 px-4 py-2 rounded-xl font-semibold border border-red-100 transition"
                >
                  Deletar
                </button>
              )}
            </div>

            <div className="p-8 bg-white">
              <span className="inline-flex bg-rose-50 border border-rose-100 text-rose-700 px-3 py-1 rounded-full text-sm font-bold mb-5">
                Postagem principal
              </span>

              <p className="text-rose-950 text-lg leading-relaxed whitespace-pre-line">
                {post.content}
              </p>

              <div className="mt-7 flex justify-between items-center border-t border-rose-100 pt-5">
                <p className="text-sm text-rose-600 font-semibold">
                  {comments.length} comentário(s)
                </p>

                <button
                  onClick={() => setOpenCommentModal(true)}
                  className="cursor-pointer bg-rose-600 hover:bg-rose-700 text-white px-5 py-3 rounded-2xl font-bold transition"
                >
                  Comentar
                </button>
              </div>
            </div>
          </article>
        )}

        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-3xl font-black text-rose-950">
              Comentários
            </h2>

            <span className="text-sm bg-white border border-rose-100 text-rose-700 px-3 py-1 rounded-full font-semibold">
              {comments.length} no total
            </span>
          </div>

          <div className="space-y-4">
            {comments.length === 0 && (
              <div className="bg-white border border-rose-100 rounded-3xl shadow-md p-8 text-center">
                <p className="text-rose-700 font-semibold">
                  Nenhum comentário ainda.
                </p>
              </div>
            )}

            {comments.map((comment) => {
              const isMine = comment.user.id === loggedUserId;

              return (
                <div
                  key={comment.id}
                  className={`
                    rounded-3xl p-5 shadow-sm transition border
                    ${
                      isMine
                        ? "bg-white/80 hover:bg-rose-50 border-rose-100"
                        : "bg-white/80 hover:bg-rose-50 border-rose-100"
                    }
                  `}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`
                        h-10 w-10 rounded-full flex items-center justify-center font-bold border
                        ${
                          isMine
                            ? "bg-rose-200 border-rose-300 text-rose-900"
                            : "bg-rose-100 border-rose-200 text-rose-800"
                        }
                      `}
                    >
                      {comment.user.name.charAt(0).toUpperCase()}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-rose-950">
                              {comment.user.name}
                            </p>

                            {isMine && (
                              <span className="bg-rose-600 text-white text-[11px] px-2 py-1 rounded-full font-semibold">
                                Você
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-rose-500 mt-1">
                            {new Date(comment.createdAt).toLocaleString(
                              "pt-BR",
                              {
                                dateStyle: "short",
                                timeStyle: "short",
                              }
                            )}
                          </p>
                        </div>

                        {isMine && (
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="cursor-pointer bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 px-3 py-2 rounded-xl text-sm font-semibold transition"
                          >
                            Deletar
                          </button>
                        )}
                      </div>

                      <p className="text-rose-900 leading-relaxed mt-3">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {error && <p className="mt-5 text-red-500 text-sm">{error}</p>}
      </main>
    </div>
  );
}