import { useState, useRef, useEffect, type FormEvent } from 'react';
import { MessageSquare, X, Send, Loader2, ArrowUpRight, UtensilsCrossed } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { apiRequest } from '../lib/api.ts';
import { useRouter } from '../lib/router.tsx';
import type { ChatMessage } from '../../shared/types.ts';

const STARTER_PROMPTS = [
  'I am organizing a birthday party for 80 guests with a 40,000 BDT budget. What fits?',
  'Compare wedding catering options for 150 guests.',
  'How does CaterPro’s Pay After Service Completion process work?',
];

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Hello! Tell me your event type, estimated guest count, and budget in BDT—I will match you with real CaterPro packages and exact pricing.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  const { navigate } = useRouter();

  useEffect(() => {
    const onOpenAssistant = () => setOpen(true);
    window.addEventListener('caterpro:open-assistant', onOpenAssistant);
    return () => window.removeEventListener('caterpro:open-assistant', onOpenAssistant);
  }, []);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;
    setError(null);
    setInput('');

    const userMsg: ChatMessage = {
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const res = await apiRequest<{ reply: string }>('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError((err as Error).message || 'Could not reach CaterPro Assistant right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            aria-label="CaterPro Assistant"
            className="fixed bottom-20 right-4 z-50 flex h-[540px] max-h-[calc(100vh-7rem)] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-xl border border-[#CDD4CF] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E6E3] bg-[#141917] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F5132]">
                  <UtensilsCrossed className="h-4 w-4 text-white" />
                </span>
                <div>
                  <h2 className="font-sans text-sm font-semibold leading-tight">CaterPro Assistant</h2>
                  <p className="text-[11px] text-[#B6C0BC]">Grounded in live catering packages</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close CaterPro Assistant"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#B6C0BC] hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F6F7F5]">
              {messages.map((msg, idx) => (
                <div
                  key={`${msg.timestamp}-${idx}`}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-[#0F5132] text-white'
                        : 'border border-[#E2E6E3] bg-white text-[#141917]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {messages.length === 1 && !loading && (
                <div className="pt-2 space-y-2">
                  <p className="text-xs font-medium text-[#5F6B66]">Try asking</p>
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#E2E6E3] bg-white px-3 py-2 text-left text-xs text-[#434E49] hover:border-[#0F5132]/40 hover:text-[#141917] transition-colors"
                    >
                      <span>{prompt}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#0F5132]" />
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-lg border border-[#E2E6E3] bg-white px-3.5 py-2.5 text-xs text-[#5F6B66]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F5132]" />
                    Checking live packages and pricing...
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-lg border border-[#B91C1C]/30 bg-[#FDF2F2] px-3 py-2.5 text-xs text-[#B91C1C]">
                  {error}
                </div>
              )}

              <div ref={endRef} />
            </div>

            <div className="border-t border-[#E2E6E3] bg-white p-3">
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe event, guests, and budget..."
                  aria-label="Ask CaterPro Assistant"
                  disabled={loading}
                  className="min-w-0 flex-1 rounded-md border border-[#CDD4CF] px-3 py-2 text-sm text-[#141917] placeholder:text-[#7E8984] focus:border-[#0F5132] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#0F5132] text-white hover:bg-[#0A3C25] disabled:opacity-50 transition-colors"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
              <div className="mt-2 flex items-center justify-between px-0.5 text-[11px] text-[#5F6B66]">
                <span>Real database pricing in BDT</span>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate('/packages');
                  }}
                  className="text-[#0F5132] hover:underline font-medium"
                >
                  Browse all packages
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close CaterPro Assistant' : 'Open CaterPro Assistant'}
        className="fixed bottom-4 right-4 z-50 inline-flex h-12 items-center gap-2.5 rounded-full bg-[#0F5132] px-4 text-sm font-medium text-white shadow-lg hover:bg-[#0A3C25] transition-colors whitespace-nowrap"
      >
        {open ? <X className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
        <span>{open ? 'Close Assistant' : 'CaterPro Assistant'}</span>
      </button>
    </>
  );
}
