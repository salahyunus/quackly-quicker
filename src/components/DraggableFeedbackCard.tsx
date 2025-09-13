import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FeedbackCard } from './FeedbackCard';
import { FeedbackItem } from '@/utils/supabaseFeedback';

interface DraggableFeedbackCardProps {
  feedback: FeedbackItem;
  onReaction: (id: string, action: 'like' | 'dislike') => void;
  userHasLiked: boolean;
  userHasDisliked: boolean;
}

export const DraggableFeedbackCard: React.FC<DraggableFeedbackCardProps> = ({
  feedback,
  onReaction,
  userHasLiked,
  userHasDisliked,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: feedback.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="cursor-grab active:cursor-grabbing"
    >
      <FeedbackCard
        feedback={feedback}
        onReaction={onReaction}
        userHasLiked={userHasLiked}
        userHasDisliked={userHasDisliked}
      />
    </div>
  );
};