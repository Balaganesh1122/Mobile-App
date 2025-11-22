// src/components/BoardView.tsx
import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, MoreVertical, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Board, List, Card } from '../types';
import { ListColumn } from './ListColumn';
import { CardModal } from './CardModal';

interface BoardViewProps {
  boardId: string;
  onBack: () => void;
}

export function BoardView({ boardId, onBack }: BoardViewProps) {
  const [board, setBoard] = useState<Board | null>(null);
  const [lists, setLists] = useState<List[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [newListName, setNewListName] = useState('');
  const [showNewList, setShowNewList] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [showBoardMenu, setShowBoardMenu] = useState(false);

  useEffect(() => {
    // load board data when boardId changes
    loadBoardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId]);

  // Fetch board, lists and cards (cards joined by lists to filter by board)
  const loadBoardData = async () => {
    setLoading(true);
    try {
      const [boardRes, listsRes, cardsRes] = await Promise.all([
        supabase.from('boards').select('*').eq('id', boardId).maybeSingle(),
        supabase.from('lists').select('*').eq('board_id', boardId).order('position', { ascending: true }),
        supabase
          .from('cards')
          // join to lists and filter by lists.board_id via inner join
          .select('*, lists!inner(board_id)')
          .eq('lists.board_id', boardId)
          .order('position', { ascending: true }),
      ]);

      if (boardRes.error) throw boardRes.error;
      if (listsRes.error) throw listsRes.error;
      if (cardsRes.error) throw cardsRes.error;

      setBoard(boardRes.data ?? null);
      setLists(Array.isArray(listsRes.data) ? (listsRes.data as List[]) : []);
      setCards(Array.isArray(cardsRes.data) ? (cardsRes.data as Card[]) : []);
    } catch (err) {
      console.error('Error loading board data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Create list (use array form for insert so types resolve)
  const createList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;

    try {
      const maxPosition = lists.length > 0 ? Math.max(...lists.map((l) => l.position)) : -1;

      const { data, error } = await supabase.from('lists' as const).insert([{
        board_id: boardId,
        name: newListName,
        position: maxPosition + 1,
      }]);

      if (error) throw error;

      // refresh data
      setNewListName('');
      setShowNewList(false);
      await loadBoardData();
    } catch (err) {
      console.error('Error creating list:', err);
    }
  };

  // Delete list by id
  const deleteList = async (listId: string) => {
    if (!confirm('Delete this list and all its cards?')) return;
    try {
      const { error } = await supabase.from('lists').delete().eq('id', listId);
      if (error) throw error;
      await loadBoardData();
    } catch (err) {
      console.error('Error deleting list:', err);
    }
  };

  // Create card in list (typed insert)
  const createCard = async (listId: string, title: string) => {
    try {
      const listCards = cards.filter((c) => c.list_id === listId);
      const maxPosition = listCards.length > 0 ? Math.max(...listCards.map((c) => c.position)) : -1;

      const { data, error } = await supabase.from('cards').insert([{
        list_id: listId,
        title,
        position: maxPosition + 1,
      }]);

      if (error) throw error;
      await loadBoardData();
    } catch (err) {
      console.error('Error creating card:', err);
    }
  };

  // Update card fields (Partial<Card>)
  const updateCard = async (cardId: string, updates: Partial<Card>) => {
    try {
      const payload = { ...updates, updated_at: new Date().toISOString() };
      const { error } = await supabase.from('cards').update(payload).eq('id', cardId);
      if (error) throw error;
      await loadBoardData();
    } catch (err) {
      console.error('Error updating card:', err);
    }
  };

  // Delete card
  const deleteCard = async (cardId: string) => {
    try {
      const { error } = await supabase.from('cards').delete().eq('id', cardId);
      if (error) throw error;
      await loadBoardData();
    } catch (err) {
      console.error('Error deleting card:', err);
    }
  };

  // Move card to a target list/position
  const moveCard = async (cardId: string, targetListId: string, targetPosition: number) => {
    try {
        const { error } = await supabase
        .from('cards')
        .update<Database['public']['Tables']['cards']['Update']>({
            list_id: targetListId,
            position: targetPosition,
            updated_at: new Date().toISOString(),
        })
        .eq('id', cardId);

      if (error) throw error;
      await loadBoardData();
    } catch (err) {
      console.error('Error moving card:', err);
    }
  };

  // Delete board and go back
  const deleteBoard = async () => {
    if (!confirm('Delete this board and all its contents?')) return;
    try {
      const { error } = await supabase.from('boards').delete().eq('id', boardId);
      if (error) throw error;
      onBack();
    } catch (err) {
      console.error('Error deleting board:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: board?.background_color ?? '#0079bf' }}>
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!board) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-gray-600">Board not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: board.background_color }}>
      <div className="bg-black bg-opacity-20 backdrop-blur-sm">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded transition">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold text-white">{board.name}</h1>
          </div>

          <div className="relative">
            <button onClick={() => setShowBoardMenu((s) => !s)} className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded transition">
              <MoreVertical className="w-5 h-5" />
            </button>

            {showBoardMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl py-2 z-10">
                <button
                  onClick={() => { deleteBoard(); setShowBoardMenu(false); }}
                  className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Board
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 overflow-x-auto">
        <div className="flex gap-4 pb-4" style={{ minHeight: 'calc(100vh - 80px)' }}>
          {lists.map((list) => (
            <ListColumn
              key={list.id}
              list={list}
              cards={cards.filter((c) => c.list_id === list.id)}
              onCreateCard={createCard}
              onDeleteList={deleteList}
              onCardClick={setSelectedCard}
              onMoveCard={moveCard}
            />
          ))}

          <div className="flex-shrink-0 w-72">
            {showNewList ? (
              <form onSubmit={createList} className="bg-white rounded-lg p-3 shadow-md">
                <input
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter list title..."
                  autoFocus
                />
                <div className="flex gap-2">
                  <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700 transition">
                    Add List
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowNewList(false); setNewListName(''); }}
                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => setShowNewList(true)}
                className="w-full bg-white bg-opacity-30 hover:bg-opacity-40 text-white font-medium px-4 py-3 rounded-lg flex items-center gap-2 transition"
              >
                <Plus className="w-5 h-5" />
                Add a list
              </button>
            )}
          </div>
        </div>
      </div>

      {selectedCard && (
        <CardModal
          card={selectedCard}
          onClose={() => setSelectedCard(null)}
          onUpdate={updateCard}
          onDelete={deleteCard}
        />
      )}
    </div>
  );
}
