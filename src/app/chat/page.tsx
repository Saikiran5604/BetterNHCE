"use client";

import { useState, useEffect, useRef } from "react";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  deleteDoc,
  doc,
  limit,
  Timestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { isAdmin } from "@/lib/admin";
import { Send, LogIn, Trash2, MessageCircle } from "lucide-react";

interface ChatMessage {
  id: string;
  text: string;
  uid: string;
  createdAt: Timestamp | null;
}

export default function ChatPage() {
  const { user, signInWithGoogle } = useAuth();
  const admin = isAdmin(user?.email);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastSentRef = useRef<number>(0);

  useEffect(() => {
    const q = query(
      collection(getFirebaseDb(), "chat"),
      orderBy("createdAt", "asc"),
      limit(200)
    );
    const unsub = onSnapshot(q, (snap) => {
      setMessages(
        snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ChatMessage)
      );
    });
    return unsub;
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const msg = text.trim();
    if (!msg || !user) return;
    const now = Date.now();
    if (now - lastSentRef.current < 2000) return;
    lastSentRef.current = now;
    setSending(true);
    setText("");
    try {
      await addDoc(collection(getFirebaseDb(), "chat"), {
        text: msg,
        uid: user.uid,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Send error:", err);
      setText(msg);
    } finally {
      setSending(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDoc(doc(getFirebaseDb(), "chat", id));
    } catch (err) {
      console.error("Delete error:", err);
    }
  }

  function formatTime(ts: Timestamp | null) {
    if (!ts) return "";
    const d = ts.toDate();
    return d.toLocaleString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <div
          className="rounded-xl p-10"
          style={{
            background: "var(--bg-secondary)",
            border: "1px solid var(--border)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <MessageCircle
            size={40}
            className="mx-auto mb-4"
            style={{ color: "var(--accent)" }}
          />
          <h1
            className="text-xl font-bold mb-2"
            style={{ color: "var(--text-primary)" }}
          >
            Resource Chat
          </h1>
          <p
            className="text-sm mb-6 leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Sign in to chat with fellow students. Ask for resources, share
            links, and help each other out — all anonymously.
          </p>
          <button
            onClick={signInWithGoogle}
            className="px-6 py-2.5 text-sm font-bold rounded-lg btn-primary"
            style={{ background: "var(--cta)", color: "var(--cta-text)" }}
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-6 sm:px-8 flex flex-col" style={{ minHeight: "calc(100vh - 56px)" }}>
      <div className="mb-4">
        <h1
          className="text-xl font-bold"
          style={{ color: "var(--text-primary)" }}
        >
          Resource Chat
        </h1>
        <p
          className="text-xs mt-1"
          style={{ color: "var(--text-muted)" }}
        >
          Ask for notes, slides, or any study material — all messages are anonymous.
        </p>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto rounded-xl p-4 space-y-3 custom-scrollbar"
        style={{
          background: "var(--bg-secondary)",
          border: "1px solid var(--border)",
          minHeight: 300,
          maxHeight: "calc(100vh - 240px)",
        }}
      >
        {messages.length === 0 ? (
          <div className="text-center py-16">
            <MessageCircle
              size={32}
              className="mx-auto mb-3"
              style={{ color: "var(--text-muted)" }}
            />
            <p
              className="text-sm font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              No messages yet. Start the conversation!
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.uid === user.uid;
            return (
              <div
                key={msg.id}
                className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
              >
                <div
                  className="max-w-[80%] rounded-xl px-4 py-2.5 relative group"
                  style={{
                    background: isOwn ? "var(--accent)" : "var(--bg-card)",
                    color: isOwn ? "#fff" : "var(--text-primary)",
                    border: isOwn ? "none" : "1px solid var(--border)",
                  }}
                >
                  <p className="text-sm whitespace-pre-wrap break-words">
                    {msg.text}
                  </p>
                  <div
                    className="flex items-center gap-2 mt-1"
                    style={{
                      color: isOwn
                        ? "rgba(255,255,255,0.6)"
                        : "var(--text-muted)",
                    }}
                  >
                    <span className="text-[10px]">
                      {isOwn ? "You" : "Anonymous"}
                    </span>
                    <span className="text-[10px]">
                      {formatTime(msg.createdAt)}
                    </span>
                  </div>
                  {(isOwn || admin) && (
                    <button
                      onClick={() => handleDelete(msg.id)}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{
                        background: "var(--danger)",
                        color: "#fff",
                      }}
                      title="Delete message"
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="mt-3 flex gap-2"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask for a resource or share something..."
          className="flex-1 px-4 py-2.5 rounded-lg text-sm outline-none"
          style={{
            background: "var(--bg-secondary)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
          maxLength={500}
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="px-4 py-2.5 rounded-lg btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: "var(--cta)", color: "var(--cta-text)" }}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
