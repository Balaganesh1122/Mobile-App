import { useState, useEffect } from 'react';
import { X, Calendar, AlignLeft, Trash2 } from 'lucide-react';
import type { Card } from '../types';

interface CardModalProps {
  card: Card;
  onClose: () => void;
  onUpdate: (cardId: string, updates: Partial<Card>) => void;
  onDelete: (cardId: string) => void;
}

export function CardModal({ card, onClose, onUpdate, onDelete }: CardModalProps) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || '');
  const [dueDate, setDueDate] = useState(
    card.due_date ? new Date(card.due_date).toISOString().split('T')[0] : ''
  );
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleSaveTitle = () => {
    if (title.trim() && title !== card.title) {
      onUpdate(card.id, { title });
    }
    setIsEditingTitle(false);
  };

  const handleSaveDescription = () => {
    if (description !== (card.description || '')) {
      onUpdate(card.id, { description: description || null });
    }
    setIsEditingDescription(false);
  };

  const handleSaveDueDate = (date: string) => {
    onUpdate(card.id, { due_date: date ? new Date(date).toISOString() : null });
  };

  const handleDelete = () => {
    if (confirm('Delete this card?')) {
      onDelete(card.id);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              {isEditingTitle ? (
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleSaveTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveTitle();
                  }}
                  className="w-full text-2xl font-bold text-gray-900 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  autoFocus
                />
              ) : (
                <h2
                  className="text-2xl font-bold text-gray-900 px-3 py-2 hover:bg-gray-100 rounded cursor-pointer"
                  onClick={() => setIsEditingTitle(true)}
                >
                  {title}
                </h2>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-2 rounded transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <AlignLeft className="w-5 h-5 text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-900">Description</h3>
              </div>
              {isEditingDescription ? (
                <div>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={6}
                    placeholder="Add a more detailed description..."
                    autoFocus
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={handleSaveDescription}
                      className="bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700 transition"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setDescription(card.description || '');
                        setIsEditingDescription(false);
                      }}
                      className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setIsEditingDescription(true)}
                  className="px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer transition min-h-[100px]"
                >
                  {description ? (
                    <p className="text-gray-700 whitespace-pre-wrap">{description}</p>
                  ) : (
                    <p className="text-gray-400">Add a more detailed description...</p>
                  )}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-5 h-5 text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-900">Due Date</h3>
              </div>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  handleSaveDueDate(e.target.value);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {dueDate && (
                <button
                  onClick={() => {
                    setDueDate('');
                    handleSaveDueDate('');
                  }}
                  className="ml-2 text-sm text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              )}
            </div>

            <div className="pt-4 border-t">
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-4 py-2 rounded transition"
              >
                <Trash2 className="w-4 h-4" />
                Delete Card
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
