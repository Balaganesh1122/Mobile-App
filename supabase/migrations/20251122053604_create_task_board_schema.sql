/*
  # Task Board Management System Schema

  ## Overview
  Creates a complete schema for a Trello-inspired task management application with boards, lists, and cards.

  ## New Tables

  ### `boards`
  - `id` (uuid, primary key) - Unique board identifier
  - `user_id` (uuid, foreign key to auth.users) - Board owner
  - `name` (text) - Board name
  - `description` (text, nullable) - Board description
  - `background_color` (text) - Board background color
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `lists`
  - `id` (uuid, primary key) - Unique list identifier
  - `board_id` (uuid, foreign key to boards) - Parent board
  - `name` (text) - List name
  - `position` (integer) - Display order position
  - `created_at` (timestamptz) - Creation timestamp

  ### `cards`
  - `id` (uuid, primary key) - Unique card identifier
  - `list_id` (uuid, foreign key to lists) - Parent list
  - `title` (text) - Card title
  - `description` (text, nullable) - Card description
  - `position` (integer) - Display order position
  - `due_date` (timestamptz, nullable) - Optional due date
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - RLS enabled on all tables
  - Users can only access their own boards
  - Cascade deletes for data integrity
  - Policies for SELECT, INSERT, UPDATE, DELETE operations

  ## Important Notes
  1. All tables use UUID primary keys for scalability
  2. Position fields enable drag-and-drop ordering
  3. Timestamps track creation and modification
  4. Foreign keys ensure referential integrity with CASCADE deletes
*/

-- Create boards table
CREATE TABLE IF NOT EXISTS boards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  background_color text DEFAULT '#0079bf',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create lists table
CREATE TABLE IF NOT EXISTS lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id uuid NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
  name text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create cards table
CREATE TABLE IF NOT EXISTS cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  position integer NOT NULL DEFAULT 0,
  due_date timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards ENABLE ROW LEVEL SECURITY;

-- Boards policies
CREATE POLICY "Users can view own boards"
  ON boards FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own boards"
  ON boards FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own boards"
  ON boards FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own boards"
  ON boards FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Lists policies
CREATE POLICY "Users can view lists in own boards"
  ON lists FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM boards
      WHERE boards.id = lists.board_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create lists in own boards"
  ON lists FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM boards
      WHERE boards.id = lists.board_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update lists in own boards"
  ON lists FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM boards
      WHERE boards.id = lists.board_id
      AND boards.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM boards
      WHERE boards.id = lists.board_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete lists in own boards"
  ON lists FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM boards
      WHERE boards.id = lists.board_id
      AND boards.user_id = auth.uid()
    )
  );

-- Cards policies
CREATE POLICY "Users can view cards in own boards"
  ON cards FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lists
      JOIN boards ON boards.id = lists.board_id
      WHERE lists.id = cards.list_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create cards in own boards"
  ON cards FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM lists
      JOIN boards ON boards.id = lists.board_id
      WHERE lists.id = cards.list_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update cards in own boards"
  ON cards FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lists
      JOIN boards ON boards.id = lists.board_id
      WHERE lists.id = cards.list_id
      AND boards.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM lists
      JOIN boards ON boards.id = lists.board_id
      WHERE lists.id = cards.list_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete cards in own boards"
  ON cards FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lists
      JOIN boards ON boards.id = lists.board_id
      WHERE lists.id = cards.list_id
      AND boards.user_id = auth.uid()
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS boards_user_id_idx ON boards(user_id);
CREATE INDEX IF NOT EXISTS lists_board_id_idx ON lists(board_id);
CREATE INDEX IF NOT EXISTS lists_position_idx ON lists(position);
CREATE INDEX IF NOT EXISTS cards_list_id_idx ON cards(list_id);
CREATE INDEX IF NOT EXISTS cards_position_idx ON cards(position);