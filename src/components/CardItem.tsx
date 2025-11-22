import { Calendar, AlignLeft } from 'lucide-react';
import type { Card } from '../types';

interface CardItemProps {
  card: Card;
  onClick: () => void;
}

export function CardItem({ card, onClick }: CardItemProps) {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('cardId', card.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const isOverdue = card.due_date && new Date(card.due_date) < new Date();

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={onClick}
      className="bg-white rounded-lg p-3 shadow-sm hover:shadow-md transition cursor-pointer border border-gray-200"
    >
      <h4 className="text-gray-900 font-medium mb-2">{card.title}</h4>

      <div className="flex flex-wrap gap-2 text-xs">
        {card.due_date && (
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded ${
              isOverdue
                ? 'bg-red-100 text-red-700'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            <Calendar className="w-3 h-3" />
            {formatDate(card.due_date)}
          </div>
        )}

        {card.description && (
          <div className="flex items-center gap-1 px-2 py-1 rounded bg-gray-100 text-gray-700">
            <AlignLeft className="w-3 h-3" />
          </div>
        )}
      </div>
    </div>
  );
}
