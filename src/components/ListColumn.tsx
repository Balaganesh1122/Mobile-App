import { useState } from 'react';
import { Plus, MoreVertical, Trash2 } from 'lucide-react';
import { List, Card } from '../types';
import { CardItem } from './CardItem';

interface ListColumnProps {
  list: List;
  cards: Card[];
  onCreateCard: (listId: string, title: string) => void;
  onDeleteList: (listId: string) => void;
  onCardClick: (card: Card) => void;
  onMoveCard: (cardId: string, targetListId: string, targetPosition: number) => void;
}

export function ListColumn({
  list,
  cards,
  onCreateCard,
  onDeleteList,
  onCardClick,
  onMoveCard,
}: ListColumnProps) {
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardTitle.trim()) return;

    onCreateCard(list.id, newCardTitle);
    setNewCardTitle('');
    setShowAddCard(false);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, targetPosition: number) => {
    e.preventDefault();
    setDragOverIndex(null);

    const cardId = e.dataTransfer.getData('cardId');
    if (cardId) {
      onMoveCard(cardId, list.id, targetPosition);
    }
  };

  return (
    <div className="flex-shrink-0 w-72">
      <div className="bg-gray-100 rounded-lg p-3 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">{list.name}</h3>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="text-gray-600 hover:bg-gray-200 p-1 rounded transition"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-1 w-40 bg-white rounded-lg shadow-xl py-2 z-10">
                <button
                  onClick={() => {
                    onDeleteList(list.id);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2 text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete List
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2 mb-2">
          {cards
            .sort((a, b) => a.position - b.position)
            .map((card, index) => (
              <div
                key={card.id}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={(e) => handleDrop(e, index)}
              >
                {dragOverIndex === index && (
                  <div className="h-2 bg-blue-400 rounded mb-2"></div>
                )}
                <CardItem card={card} onClick={() => onCardClick(card)} />
              </div>
            ))}
          {dragOverIndex === cards.length && (
            <div className="h-2 bg-blue-400 rounded"></div>
          )}
          <div
            onDragOver={(e) => handleDragOver(e, cards.length)}
            onDrop={(e) => handleDrop(e, cards.length)}
            className="min-h-[20px]"
          />
        </div>

        {showAddCard ? (
          <form onSubmit={handleSubmit} className="mt-2">
            <textarea
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter a title for this card..."
              rows={3}
              autoFocus
            />
            <div className="flex gap-2 mt-2">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700 transition text-sm"
              >
                Add Card
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddCard(false);
                  setNewCardTitle('');
                }}
                className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded transition text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowAddCard(true)}
            className="w-full text-left text-gray-600 hover:bg-gray-200 px-3 py-2 rounded flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            Add a card
          </button>
        )}
      </div>
    </div>
  );
}
