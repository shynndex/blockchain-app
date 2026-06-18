"use client";

import { useEffect, useCallback, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Message } from "@/types";

export interface ConversationPartner {
  id: string;
  name: string;
  role: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export function useMessages(userId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [conversations, setConversations] = useState<ConversationPartner[]>([]);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const supabase = createClient();

  // Fetch messages with a specific user
  const fetchMessages = useCallback(
    async (otherId: string) => {
      if (!userId) return;

      setIsLoading(true);
      const res = await fetch(
        `/api/messages?user_id=${userId}&other_id=${otherId}`
      );
      const { data } = await res.json();
      setMessages(data || []);
      setIsLoading(false);
    },
    [userId]
  );

  // Send a message
  const sendMessage = useCallback(
    async (receiverId: string, content: string) => {
      if (!userId) return;

      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender_id: userId, receiver_id: receiverId, content }),
      });

      const { data } = await res.json();
      if (data) {
        setMessages((prev) => [...prev, data]);
      }
      return data;
    },
    [userId]
  );

  // Mark messages as read
  const markAsRead = useCallback(
    async (otherId: string) => {
      if (!userId) return;

      await supabase
        .from("messages")
        .update({ read: true })
        .eq("receiver_id", userId)
        .eq("sender_id", otherId)
        .eq("read", false);

      // Update local state to reflect read status
      setMessages((prev) =>
        prev.map((m) =>
          m.sender_id === otherId && m.receiver_id === userId && !m.read
            ? { ...m, read: true }
            : m
        )
      );
    },
    [userId, supabase]
  );

  // Fetch conversation partners
  const fetchConversations = useCallback(async () => {
    if (!userId) return;

    setIsLoadingConversations(true);
    const res = await fetch(`/api/messages?user_id=${userId}`);
    const { data } = await res.json();

    if (data) {
      // Group messages by conversation partner
      const partnerMap = new Map<string, { lastMessage: string; lastMessageTime: string; unreadCount: number }>();

      data.forEach((msg: Message) => {
        const partnerId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;
        const existing = partnerMap.get(partnerId);
        if (!existing || new Date(msg.created_at) > new Date(existing.lastMessageTime)) {
          partnerMap.set(partnerId, {
            lastMessage: msg.content,
            lastMessageTime: msg.created_at,
            unreadCount: (existing?.unreadCount || 0) + (msg.receiver_id === userId && !msg.read ? 1 : 0),
          });
        } else if (msg.receiver_id === userId && !msg.read) {
          partnerMap.set(partnerId, { ...existing, unreadCount: existing.unreadCount + 1 });
        }
      });

      // Fetch user profiles for each partner
      const partnerIds = Array.from(partnerMap.keys());
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .in("id", partnerIds);

      const profileMap = new Map((profiles || []).map((p: Record<string, unknown>) => [p.id, p]));

      const conversationsList: ConversationPartner[] = partnerIds.map((id) => {
        const profile = profileMap.get(id) as Record<string, unknown> | undefined;
        const info = partnerMap.get(id)!;
        return {
          id,
          name: (profile?.full_name as string) || "Unknown",
          role: (profile?.role as string) || "unknown",
          lastMessage: info.lastMessage,
          lastMessageTime: info.lastMessageTime,
          unreadCount: info.unreadCount,
        };
      });

      // Sort by last message time
      conversationsList.sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime());
      setConversations(conversationsList);
    }
    setIsLoadingConversations(false);
  }, [userId, supabase]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel("messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const newMessage = payload.new as Message;
          // Only add if relevant to this user
          if (
            newMessage.sender_id === userId ||
            newMessage.receiver_id === userId
          ) {
            setMessages((prev) => {
              // Avoid duplicates
              if (prev.some((m) => m.id === newMessage.id)) return prev;
              return [...prev, newMessage];
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, supabase]);

  return { messages, isLoading, conversations, isLoadingConversations, fetchMessages, fetchConversations, sendMessage, markAsRead };
}
