import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ExternalLink,
  MessageCircle,
  MessageSquare,
  Phone,
  RotateCcw,
  Send,
  ShieldAlert,
  Stethoscope,
  X,
} from 'lucide-react';
import { HOSPITAL_INFO } from '../config/hospitalData';
import { ChatAction, sendChatMessage } from '../services/chatApi';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  actions?: ChatAction[];
  isError?: boolean;
}

const MAX_INPUT_LENGTH = 500;
const MOBILE_BREAKPOINT_PX = 640;

const QUICK_ACTIONS: Array<{ label: string; prompt: string }> = [
  { label: 'Explore Departments', prompt: 'What departments are available?' },
  { label: 'Meet Our Doctors', prompt: 'Meet our doctors' },
  { label: 'Hospital Facilities', prompt: 'What hospital facilities are available?' },
  { label: 'Insurance Information', prompt: 'Insurance information and TPA eligibility' },
  { label: 'Book an Appointment', prompt: 'How do I book an appointment?' },
  { label: 'Contact Hospital', prompt: 'Contact hospital phone number and timings' },
];

const INITIAL_ACTIONS: ChatAction[] = [
  { label: 'Explore Departments', type: 'internal', value: '/departments' },
  {
    label: 'WhatsApp Enquiry (+91 9075023025)',
    type: 'whatsapp',
    value: HOSPITAL_INFO.contact.whatsappUrl,
  },
];

function createWelcomeMessage(): ChatMessage {
  return {
    id: `welcome-${Date.now()}`,
    sender: 'assistant',
    text: 'Welcome to Mahajan Multispecialist Hospital, Satara. I can help you with departments, doctors, facilities, timings, insurance coordination, and WhatsApp appointment enquiries. Please note: I am an administrative information assistant and not a substitute for a qualified medical professional.',
    actions: INITIAL_ACTIONS,
  };
}

export const HospitalChatbot: React.FC = () => {
  const navigate = useNavigate();
  const dialogTitleId = useId();
  const inputId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mobileViewportHeight, setMobileViewportHeight] = useState<number | null>(null);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOpen]);

  // Lock background page scroll only when open on mobile viewports & adapt cleanly to software keyboards
  useEffect(() => {
    if (!isOpen) {
      setMobileViewportHeight(null);
      return undefined;
    }

    const applyResponsiveViewportState = () => {
      const isMobile = window.innerWidth < MOBILE_BREAKPOINT_PX;
      if (isMobile) {
        document.body.style.overflow = 'hidden';
        const vv = window.visualViewport;
        setMobileViewportHeight(vv ? Math.round(vv.height) : window.innerHeight);
      } else {
        document.body.style.overflow = '';
        setMobileViewportHeight(null);
      }
    };

    applyResponsiveViewportState();

    const vv = window.visualViewport;
    window.addEventListener('resize', applyResponsiveViewportState);
    vv?.addEventListener('resize', applyResponsiveViewportState);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('resize', applyResponsiveViewportState);
      vv?.removeEventListener('resize', applyResponsiveViewportState);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    launcherRef.current?.focus();
  };

  const handleClear = () => {
    if (isLoading) return;
    setMessages([createWelcomeMessage()]);
    setInputValue('');
    inputRef.current?.focus();
  };

  const handleActionClick = (action: ChatAction) => {
    if (action.type === 'internal') {
      navigate(action.value);
      setIsOpen(false);
      return;
    }
    if (action.type === 'phone') {
      window.location.href = action.value;
      return;
    }
    window.open(action.value, '_blank', 'noopener,noreferrer');
  };

  const submitQuery = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    if (trimmed.length > MAX_INPUT_LENGTH) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          isError: true,
          text: `Please keep your message within ${MAX_INPUT_LENGTH} characters.`,
        },
      ]);
      return;
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    const result = await sendChatMessage(trimmed);

    if (result.success) {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender: 'assistant',
          text: result.reply,
          actions: result.actions,
        },
      ]);
    } else {
      const fallbackActions: ChatAction[] = [
        {
          label: 'WhatsApp Enquiry (+91 9075023025)',
          type: 'whatsapp',
          value: HOSPITAL_INFO.contact.whatsappUrl,
        },
        {
          label: 'Call OPD (+91 9075023025)',
          type: 'phone',
          value: `tel:${HOSPITAL_INFO.contact.opdPhoneClean}`,
        },
        {
          label: '24/7 Emergency (02162 232299)',
          type: 'phone',
          value: `tel:${HOSPITAL_INFO.contact.emergencyPhoneClean}`,
        },
      ];

      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender: 'assistant',
          isError: true,
          text: result.message,
          actions: result.code === 'VALIDATION_ERROR' ? undefined : fallbackActions,
        },
      ]);
    }

    setIsLoading(false);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void submitQuery(inputValue);
  };

  const handleInputFocus = () => {
    window.setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 180);
  };

  // Compute safe mobile bottom-sheet max height when virtual keyboard resizes visualViewport
  const mobileHeightStyle =
    mobileViewportHeight !== null
      ? {
          height: `${Math.min(Math.round(mobileViewportHeight * 0.88), mobileViewportHeight - 16)}px`,
          maxHeight: `${mobileViewportHeight - 16}px`,
        }
      : undefined;

  const widgetContent = (
    <>
      {/* Fixed Bottom-Right Floating Launcher */}
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Mahajan Hospital Assistant"
          aria-expanded={false}
          className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-[60] font-sans group inline-flex items-center gap-2.5 rounded-full bg-hospital-navy text-white pl-3.5 pr-4 py-2.5 shadow-floating border border-white/15 hover:bg-hospital-purple focus:outline-none focus-visible:ring-2 focus-visible:ring-hospital-accent focus-visible:ring-offset-2 transition-colors duration-200"
        >
          <span className="w-8 h-8 rounded-full bg-hospital-ice/20 border border-white/15 flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4 text-sky-200" aria-hidden="true" />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-xs font-semibold tracking-wide">Hospital Assistant</span>
            <span className="hidden sm:block text-[10px] text-sky-200/90">Departments • Enquiry</span>
          </span>
        </button>
      )}

      {/* Mobile Dimmed Backdrop */}
      {isOpen && (
        <div
          className="sm:hidden fixed inset-0 z-[55] bg-hospital-navy/40 backdrop-blur-[1px]"
          onClick={handleClose}
          aria-hidden="true"
        />
      )}

      {/* Floating Overlay (Desktop) / Bottom Sheet (Mobile) */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-labelledby={dialogTitleId}
          style={mobileHeightStyle}
          className="fixed inset-x-1.5 bottom-0 sm:inset-auto sm:bottom-6 sm:right-6 z-[60] font-sans w-auto sm:w-[400px] max-w-full h-[86dvh] max-h-[88dvh] sm:h-[min(580px,75vh)] sm:max-h-[min(620px,75vh)] rounded-t-3xl sm:rounded-2xl bg-white border border-hospital-border shadow-floating flex flex-col overflow-hidden"
        >
          {/* Compact Drag Handle on Mobile Bottom Sheet */}
          <div className="sm:hidden bg-hospital-navy pt-2 flex justify-center shrink-0">
            <span className="w-10 h-1 rounded-full bg-white/30" aria-hidden="true" />
          </div>

          {/* Compact Branded Header */}
          <header className="px-4 py-3 bg-gradient-to-r from-hospital-navy via-[#183854] to-hospital-navy text-white flex items-center justify-between gap-2.5 shrink-0 border-b border-hospital-border">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-hospital-ice/15 border border-white/15 flex items-center justify-center shrink-0">
                <Stethoscope className="w-4 h-4 text-sky-200" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 id={dialogTitleId} className="text-sm font-bold tracking-tight truncate">
                  Mahajan Hospital Assistant
                </h2>
                <p className="text-[11px] text-sky-100/85 truncate">
                  Administrative Info • Satara
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleClear}
                disabled={isLoading}
                aria-label="Clear chat conversation"
                title="Clear conversation"
                className="p-2 rounded-lg text-sky-100/85 hover:text-white hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 disabled:opacity-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close hospital assistant"
                title="Close"
                className="p-2 rounded-lg text-sky-100/85 hover:text-white hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Compact Medical Safety Banner */}
          <div className="px-4 py-1.5 bg-hospital-ice/55 border-b border-hospital-border flex items-center gap-2 text-[11px] text-hospital-navy leading-snug shrink-0">
            <ShieldAlert className="w-3.5 h-3.5 text-hospital-accent shrink-0" aria-hidden="true" />
            <span className="truncate sm:whitespace-normal">
              Admin info only — Emergency:{' '}
              <a
                href={`tel:${HOSPITAL_INFO.contact.emergencyPhoneClean}`}
                className="font-bold underline hover:text-hospital-accent-dark"
              >
                {HOSPITAL_INFO.contact.emergencyPhone}
              </a>
            </span>
          </div>

          {/* Independently Scrollable Message Thread */}
          <div
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-3.5 space-y-3.5 bg-hospital-soft/60"
            aria-live="polite"
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-subtle ${
                      isUser
                        ? 'bg-hospital-navy text-white rounded-br-sm'
                        : msg.isError
                          ? 'bg-amber-50 border border-amber-200 text-hospital-navy rounded-bl-sm'
                          : 'bg-white border border-hospital-border text-hospital-navy rounded-bl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-line break-words">{msg.text}</p>

                    {!isUser && msg.actions && msg.actions.length > 0 && (
                      <div className="mt-2.5 pt-2.5 border-t border-hospital-border/80 flex flex-wrap gap-1.5">
                        {msg.actions.map((action) => (
                          <button
                            key={`${msg.id}-${action.label}`}
                            type="button"
                            onClick={() => handleActionClick(action)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-hospital-accent ${
                              action.type === 'whatsapp'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                                : action.type === 'phone'
                                  ? 'bg-hospital-ice text-hospital-navy border border-sky-200 hover:bg-sky-200/70'
                                  : 'bg-hospital-soft text-hospital-navy border border-hospital-border hover:bg-hospital-ice/60'
                            }`}
                          >
                            {action.type === 'whatsapp' && (
                              <MessageCircle className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                            )}
                            {action.type === 'phone' && (
                              <Phone className="w-3 h-3 text-hospital-accent" aria-hidden="true" />
                            )}
                            <span>{action.label}</span>
                            {action.type === 'internal' && (
                              <ArrowRight className="w-3 h-3 text-hospital-accent" aria-hidden="true" />
                            )}
                            {action.type === 'external' && (
                              <ExternalLink className="w-3 h-3 text-hospital-accent" aria-hidden="true" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start" role="status" aria-label="Loading reply">
                <div className="rounded-2xl rounded-bl-sm bg-white border border-hospital-border px-4 py-2.5 shadow-subtle inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-hospital-accent animate-bounce [animation-delay:-0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-hospital-accent animate-bounce [animation-delay:-0.1s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-hospital-accent animate-bounce" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions — single horizontally scrollable row on mobile so input bar & messages keep space */}
          <div
            aria-label="Quick hospital topics"
            className="px-3 py-2 bg-white border-t border-hospital-border shrink-0"
          >
            <div className="flex sm:flex-wrap gap-1.5 overflow-x-auto sm:overflow-visible pb-0.5 sm:pb-0">
              {QUICK_ACTIONS.map((qa) => (
                <button
                  key={qa.label}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void submitQuery(qa.prompt)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-hospital-soft border border-hospital-border text-[11px] font-medium text-hospital-navy hover:bg-hospital-ice hover:border-sky-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-hospital-accent disabled:opacity-50 transition-colors"
                >
                  {qa.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar with safe-area padding on modern mobile devices */}
          <form
            onSubmit={handleSubmit}
            className="px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:py-2.5 bg-white border-t border-hospital-border flex items-center gap-2 shrink-0"
          >
            <label htmlFor={inputId} className="sr-only">
              Ask a hospital information question
            </label>
            <input
              id={inputId}
              ref={inputRef}
              type="text"
              value={inputValue}
              maxLength={MAX_INPUT_LENGTH}
              onFocus={handleInputFocus}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about departments, timings, doctors..."
              className="flex-1 min-w-0 rounded-full border border-hospital-border bg-hospital-soft/80 px-4 py-2 text-sm sm:text-[13px] text-hospital-navy placeholder:text-hospital-muted focus:outline-none focus:bg-white focus:border-hospital-accent transition-colors"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-hospital-purple text-white flex items-center justify-center shrink-0 hover:bg-hospital-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-hospital-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>
  );

  if (typeof document === 'undefined') {
    return widgetContent;
  }

  return createPortal(widgetContent, document.body);
};
