
export interface Board {
  id: string;
  user_id: string;
  name: string;
  description?: string | null;
  background_color?: string;
  created_at?: string;
  updated_at?: string;
  lists?: List[];
}

export interface Card {
  id: string;
  list_id: string;
  title: string;
  description?: string | null;
  position: number;
  due_date?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface List {
  id: string;
  board_id: string;
  name: string;
  position: number;
  created_at?: string;
  cards?: Card[];
}