export interface FeedbackItem {
  id: string;
  text: string;
  type: 'pro' | 'con' | 'other';
  timestamp: number;
  likes: number;
  dislikes: number;
  likedBy: string[];
  dislikedBy: string[];
  emoji?: string;
}

const STORAGE_KEY = 'quackly-feedback';

export const getFeedback = (): FeedbackItem[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading feedback:', error);
    return [];
  }
};

export const saveFeedback = (feedback: FeedbackItem[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(feedback));
  } catch (error) {
    console.error('Error saving feedback:', error);
  }
};

export const addFeedback = (text: string, type: 'pro' | 'con' | 'other', emoji?: string): FeedbackItem => {
  const newFeedback: FeedbackItem = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    text: text.trim(),
    type,
    timestamp: Date.now(),
    likes: 0,
    dislikes: 0,
    likedBy: [],
    dislikedBy: [],
    emoji: emoji || undefined,
  };

  const currentFeedback = getFeedback();
  const updatedFeedback = [newFeedback, ...currentFeedback];
  saveFeedback(updatedFeedback);
  
  return newFeedback;
};

export const updateFeedbackReaction = (
  id: string, 
  action: 'like' | 'dislike', 
  userId: string
): FeedbackItem[] => {
  const feedback = getFeedback();
  const updatedFeedback = feedback.map(item => {
    if (item.id === id) {
      const newItem = { ...item };
      
      if (action === 'like') {
        if (newItem.likedBy.includes(userId)) {
          // Remove like
          newItem.likedBy = newItem.likedBy.filter(id => id !== userId);
          newItem.likes--;
        } else {
          // Add like and remove dislike if exists
          newItem.likedBy.push(userId);
          newItem.likes++;
          if (newItem.dislikedBy.includes(userId)) {
            newItem.dislikedBy = newItem.dislikedBy.filter(id => id !== userId);
            newItem.dislikes--;
          }
        }
      } else {
        if (newItem.dislikedBy.includes(userId)) {
          // Remove dislike
          newItem.dislikedBy = newItem.dislikedBy.filter(id => id !== userId);
          newItem.dislikes--;
        } else {
          // Add dislike and remove like if exists
          newItem.dislikedBy.push(userId);
          newItem.dislikes++;
          if (newItem.likedBy.includes(userId)) {
            newItem.likedBy = newItem.likedBy.filter(id => id !== userId);
            newItem.likes--;
          }
        }
      }
      
      return newItem;
    }
    return item;
  });

  saveFeedback(updatedFeedback);
  return updatedFeedback;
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