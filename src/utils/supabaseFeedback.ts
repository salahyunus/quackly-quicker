import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type FeedbackRow = Database['public']['Tables']['feedback']['Row'];

export interface FeedbackItem {
  id: string;
  text: string;
  type: 'pro' | 'con' | 'other';
  emoji?: string | null;
  likes: number;
  dislikes: number;
  liked_by: string[];
  disliked_by: string[];
  display_order: number;
  created_at: string;
  updated_at: string;
}

// Get all feedback ordered by display_order, then by created_at
export const getFeedback = async (): Promise<FeedbackItem[]> => {
  try {
    const { data, error } = await supabase
      .from('feedback')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as FeedbackItem[];
  } catch (error) {
    console.error('Error fetching feedback:', error);
    return [];
  }
};

// Add new feedback
export const addFeedback = async (
  text: string, 
  type: 'pro' | 'con' | 'other', 
  emoji?: string
): Promise<FeedbackItem | null> => {
  try {
    const { data, error } = await supabase
      .from('feedback')
      .insert({
        text: text.trim(),
        type,
        emoji: emoji || null,
        display_order: 0 // New items go to top
      })
      .select()
      .single();

    if (error) throw error;
    return data as FeedbackItem;
  } catch (error) {
    console.error('Error adding feedback:', error);
    return null;
  }
};

// Update feedback reaction
export const updateFeedbackReaction = async (
  id: string,
  action: 'like' | 'dislike',
  userId: string
): Promise<FeedbackItem | null> => {
  try {
    // First get current feedback
    const { data: currentFeedback, error: fetchError } = await supabase
      .from('feedback')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;

    const newLikedBy = [...currentFeedback.liked_by];
    const newDislikedBy = [...currentFeedback.disliked_by];
    let newLikes = currentFeedback.likes;
    let newDislikes = currentFeedback.dislikes;

    if (action === 'like') {
      if (newLikedBy.includes(userId)) {
        // Remove like
        const index = newLikedBy.indexOf(userId);
        newLikedBy.splice(index, 1);
        newLikes--;
      } else {
        // Add like and remove dislike if exists
        newLikedBy.push(userId);
        newLikes++;
        if (newDislikedBy.includes(userId)) {
          const index = newDislikedBy.indexOf(userId);
          newDislikedBy.splice(index, 1);
          newDislikes--;
        }
      }
    } else {
      if (newDislikedBy.includes(userId)) {
        // Remove dislike
        const index = newDislikedBy.indexOf(userId);
        newDislikedBy.splice(index, 1);
        newDislikes--;
      } else {
        // Add dislike and remove like if exists
        newDislikedBy.push(userId);
        newDislikes++;
        if (newLikedBy.includes(userId)) {
          const index = newLikedBy.indexOf(userId);
          newLikedBy.splice(index, 1);
          newLikes--;
        }
      }
    }

    const { data, error } = await supabase
      .from('feedback')
      .update({
        likes: newLikes,
        dislikes: newDislikes,
        liked_by: newLikedBy,
        disliked_by: newDislikedBy
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as FeedbackItem;
  } catch (error) {
    console.error('Error updating feedback reaction:', error);
    return null;
  }
};

// Update feedback display order
export const updateFeedbackOrder = async (feedbackItems: FeedbackItem[]): Promise<boolean> => {
  try {
    for (let i = 0; i < feedbackItems.length; i++) {
      const { error } = await supabase
        .from('feedback')
        .update({ display_order: i })
        .eq('id', feedbackItems[i].id);
      
      if (error) throw error;
    }
    return true;
  } catch (error) {
    console.error('Error updating feedback order:', error);
    return false;
  }
};

// Generate a simple user ID for reaction tracking
export const getUserId = (): string => {
  let userId = localStorage.getItem('quackly-user-id');
  if (!userId) {
    userId = 'user_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('quackly-user-id', userId);
  }
  return userId;
};

// Order management for local storage
const FEEDBACK_ORDER_KEY = 'quackly-feedback-order';

export const saveFeedbackOrder = (orderIds: string[]): void => {
  try {
    localStorage.setItem(FEEDBACK_ORDER_KEY, JSON.stringify(orderIds));
  } catch (error) {
    console.error('Error saving feedback order:', error);
  }
};

export const getFeedbackOrder = (): string[] => {
  try {
    const stored = localStorage.getItem(FEEDBACK_ORDER_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading feedback order:', error);
    return [];
  }
};