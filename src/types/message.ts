export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

export interface MessageInsert {
  sender_id: string;
  receiver_id: string;
  content: string;
  read?: boolean;
}
