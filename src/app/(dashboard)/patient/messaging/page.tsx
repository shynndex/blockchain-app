"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import {
  MessageSquare,
  Send,
  Search,
  ArrowLeft,
  CheckCheck,
  Check,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useMessages, type ConversationPartner } from "@/hooks/use-messages";

function formatTime(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  return date.toLocaleDateString("vi-VN");
}

export default function PatientMessagingPage() {
  const { user } = useAuth();
  const [selectedContact, setSelectedContact] = useState<ConversationPartner | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, isLoading, conversations, isLoadingConversations, fetchMessages, fetchConversations, sendMessage, markAsRead } =
    useMessages(user?.id || null);

  useEffect(() => {
    if (user?.id) {
      fetchConversations();
    }
  }, [user?.id, fetchConversations]);

  useEffect(() => {
    if (selectedContact && user?.id) {
      fetchMessages(selectedContact.id);
      markAsRead(selectedContact.id);
    }
  }, [selectedContact, user?.id, fetchMessages, markAsRead]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!inputMessage.trim() || !selectedContact) return;
    try {
      await sendMessage(selectedContact.id, inputMessage.trim());
      setInputMessage("");
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const filteredContacts = useMemo(() =>
    conversations.filter((c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase())
    ),
    [conversations, searchQuery]
  );


  return (
    <div className="flex h-[calc(100vh-8rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {/* Contact List */}
      <div
        className={`flex w-80 flex-col border-r border-slate-200 ${
          selectedContact ? "hidden md:flex" : "flex"
        }`}
      >
        <div className="border-b border-slate-200 p-4">
          <h2 className="mb-3 text-lg font-semibold text-slate-900">
            Tin nhắn
          </h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm bác sĩ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredContacts.map((contact) => {
            const lastMsg = getLastMessage(contact.id);
            const isSelected = selectedContact?.id === contact.id;

            return (
              <button
                key={contact.id}
                onClick={() => setSelectedContact(contact)}
                className={`flex w-full items-center gap-3 border-b border-slate-100 p-4 text-left transition-colors hover:bg-slate-50 ${
                  isSelected ? "bg-sky-50" : ""
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">
                  {contact.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {contact.name}
                    </p>
                    <span className="ml-2 text-xs text-slate-400">
                      {formatTime(contact.lastMessageTime)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-slate-500">
                    {contact.lastMessage}
                  </p>
                  {contact.unreadCount > 0 && (
                    <span className="mt-1 inline-flex items-center justify-center rounded-full bg-sky-500 px-2 py-0.5 text-xs font-medium text-white">
                      {contact.unreadCount}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      {selectedContact ? (
        <div className="flex flex-1 flex-col">
          {/* Chat Header */}
          <div className="flex items-center gap-3 border-b border-slate-200 p-4">
            <button
              onClick={() => setSelectedContact(null)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 md:hidden"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">
              {selectedContact.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {selectedContact.name}
              </p>
              <p className="text-xs text-slate-500">
                {selectedContact.role === 'doctor' ? 'Bác sĩ' : 'Bệnh nhân'}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-sky-600" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <MessageSquare className="h-12 w-12 text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">
                  Bắt đầu cuộc trò chuyện
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => {
                  const isMe = msg.sender_id === user?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-xs rounded-2xl px-4 py-2.5 ${
                          isMe
                            ? "bg-sky-500 text-white"
                            : "bg-slate-100 text-slate-900"
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-xs ${
                            isMe ? "text-sky-100" : "text-slate-400"
                          }`}
                        >
                          <span>
                            {new Date(msg.created_at).toLocaleTimeString(
                              "vi-VN",
                              { hour: "2-digit", minute: "2-digit" }
                            )}
                          </span>
                          {isMe &&
                            (msg.read ? (
                              <CheckCheck className="h-3 w-3" />
                            ) : (
                              <Check className="h-3 w-3" />
                            ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-slate-200 p-4">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Nhập tin nhắn..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
              <button
                onClick={handleSend}
                disabled={!inputMessage.trim()}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 text-white transition-colors hover:bg-sky-600 disabled:opacity-40"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      ) : (            <div className="hidden flex-1 flex-col items-center justify-center text-center md:flex">
          <MessageSquare className="h-16 w-16 text-slate-300" />
          <h3 className="mt-4 text-lg font-medium text-slate-900">
            Chọn cuộc trò chuyện
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {conversations.length === 0 ? "Chưa có cuộc trò chuyện nào" : "Chọn bác sĩ từ danh sách bên trái để bắt đầu nhắn tin"}
          </p>
        </div>
      )}
    </div>
  );
}
