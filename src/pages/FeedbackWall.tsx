import React, { useState, useEffect } from 'react';
import { ArrowLeft, MessageSquarePlus, TrendingUp, TrendingDown, Smile, ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import EmojiPicker from 'emoji-picker-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Header } from '@/components/Header';
import { DraggableFeedbackCard } from '@/components/DraggableFeedbackCard';
import { FeedbackSearch } from '@/components/FeedbackSearch';
import { TypewriterText } from '@/components/TypewriterText';
import { useTheme } from '@/contexts/ThemeContext';
import { 
  FeedbackItem, 
  getFeedback, 
  addFeedback, 
  updateFeedbackReaction,
  updateFeedbackOrder,
  getUserId,
  saveFeedbackOrder,
  getFeedbackOrder 
} from '@/utils/supabaseFeedback';
import { useToast } from '@/hooks/use-toast';

const FeedbackWall = () => {
  const { theme } = useTheme();
  const { toast } = useToast();
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [filteredFeedback, setFilteredFeedback] = useState<FeedbackItem[]>([]);
  const [newFeedback, setNewFeedback] = useState('');
  const [feedbackType, setFeedbackType] = useState<'pro' | 'con' | 'other'>('pro');
  const [selectedEmoji, setSelectedEmoji] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormCollapsed, setIsFormCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const userId = getUserId();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    loadFeedback();
  }, []);

  useEffect(() => {
    // Filter feedback based on search term
    if (searchTerm.trim() === '') {
      setFilteredFeedback(feedback);
    } else {
      const filtered = feedback.filter(item =>
        item.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredFeedback(filtered);
    }
  }, [feedback, searchTerm]);

  const loadFeedback = async () => {
    setIsLoading(true);
    try {
      const data = await getFeedback();
      
      // Apply saved order from localStorage if available
      const savedOrder = getFeedbackOrder();
      if (savedOrder.length > 0) {
        const orderedData = [...data].sort((a, b) => {
          const aIndex = savedOrder.indexOf(a.id);
          const bIndex = savedOrder.indexOf(b.id);
          if (aIndex === -1 && bIndex === -1) return 0;
          if (aIndex === -1) return 1;
          if (bIndex === -1) return -1;
          return aIndex - bIndex;
        });
        setFeedback(orderedData);
      } else {
        setFeedback(data);
      }
    } catch (error) {
      toast({
        title: "Error loading feedback",
        description: "Please try refreshing the page.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!newFeedback.trim()) {
      toast({
        title: "Please enter your feedback",
        description: "Feedback text cannot be empty.",
        variant: "destructive",
      });
      return;
    }

    if (newFeedback.trim().length < 3) {
      toast({
        title: "Feedback too short",
        description: "Please provide at least 3 characters of feedback.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const newItem = await addFeedback(newFeedback, feedbackType, feedbackType === 'other' ? selectedEmoji : undefined);
      if (newItem) {
        setFeedback([newItem, ...feedback]);
        setNewFeedback('');
        setSelectedEmoji('');
        
        toast({
          title: "Feedback submitted!",
          description: `Your ${feedbackType} has been added to the wall.`,
        });
      } else {
        throw new Error('Failed to add feedback');
      }
    } catch (error) {
      toast({
        title: "Error submitting feedback",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReaction = async (id: string, action: 'like' | 'dislike') => {
    try {
      const updatedItem = await updateFeedbackReaction(id, action, userId);
      if (updatedItem) {
        setFeedback(prev => prev.map(item => 
          item.id === id ? updatedItem : item
        ));
      }
    } catch (error) {
      toast({
        title: "Error updating reaction",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = filteredFeedback.findIndex(item => item.id === active.id);
      const newIndex = filteredFeedback.findIndex(item => item.id === over.id);
      
      const newOrder = arrayMove(filteredFeedback, oldIndex, newIndex);
      setFilteredFeedback(newOrder);
      
      // Update the main feedback array as well
      const newFeedbackOrder = arrayMove(feedback, 
        feedback.findIndex(item => item.id === active.id),
        feedback.findIndex(item => item.id === over.id)
      );
      setFeedback(newFeedbackOrder);
      
      // Save order to localStorage
      const orderIds = newFeedbackOrder.map(item => item.id);
      saveFeedbackOrder(orderIds);
      
      // Optionally update order in database
      await updateFeedbackOrder(newFeedbackOrder);
    }
  };

  const proCount = feedback.filter(item => item.type === 'pro').length;
  const conCount = feedback.filter(item => item.type === 'con').length;
  const otherCount = feedback.filter(item => item.type === 'other').length;

  const getUserReaction = (feedbackItem: FeedbackItem) => ({
    hasLiked: feedbackItem.liked_by.includes(userId),
    hasDisliked: feedbackItem.disliked_by.includes(userId),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background theme-transition">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading feedback...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background theme-transition">
      <Header />
      
      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-6">
            <Link to="/">
              <Button variant="ghost" size="sm" className="hover:bg-secondary-hover">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Hub
              </Button>
            </Link>
          </div>
          
          <div className="text-center mb-8">
            <h1 className={`text-4xl md:text-5xl font-bold text-foreground mb-4 ${theme === 'hacker' ? 'matrix-glow' : ''}`}>
              <TypewriterText text="Feedback Wall" />
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              <TypewriterText 
                text="Share your thoughts anonymously. Whether it's a pro or con, your feedback helps make things better."
                speed={50}
              />
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-8">
            <Card className="bg-pro-bg border-pro-color/20">
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-pro-color" />
                  <span className="font-semibold text-pro-color">Pros</span>
                </div>
                <div className="text-2xl font-bold text-pro-color">{proCount}</div>
              </CardContent>
            </Card>
            
            <Card className="bg-con-bg border-con-color/20">
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <TrendingDown className="h-5 w-5 text-con-color" />
                  <span className="font-semibold text-con-color">Cons</span>
                </div>
                <div className="text-2xl font-bold text-con-color">{conCount}</div>
              </CardContent>
            </Card>

            <Card className="bg-other-bg border-other-color/20">
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <Smile className="h-5 w-5 text-other-color" />
                  <span className="font-semibold text-other-color">Other</span>
                </div>
                <div className="text-2xl font-bold text-other-color">{otherCount}</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Collapsible Feedback Form */}
        <Collapsible open={!isFormCollapsed} onOpenChange={(open) => setIsFormCollapsed(!open)}>
          <Card className="card-gentle mb-8 bg-card border-gentle-border">
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full p-6 justify-between hover:bg-secondary/50">
                <div className="flex items-center">
                  <MessageSquarePlus className="h-5 w-5 mr-2" />
                  <span className="text-xl font-semibold text-card-foreground">Share Your Feedback</span>
                </div>
                {isFormCollapsed ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
              </Button>
            </CollapsibleTrigger>
            
            <CollapsibleContent>
              <CardContent className="px-6 pb-6">
                {/* Type Toggle */}
                <div className="flex space-x-2 mb-4">
                  <Button
                    variant={feedbackType === 'pro' ? 'default' : 'outline'}
                    onClick={() => setFeedbackType('pro')}
                    className={feedbackType === 'pro' ? 'bg-pro-color hover:bg-pro-color/90 text-white' : 'hover:bg-pro-bg hover:text-pro-color hover:border-pro-color'}
                  >
                    👍 Pro
                  </Button>
                  <Button
                    variant={feedbackType === 'con' ? 'default' : 'outline'}
                    onClick={() => setFeedbackType('con')}
                    className={feedbackType === 'con' ? 'bg-con-color hover:bg-con-color/90 text-white' : 'hover:bg-con-bg hover:text-con-color hover:border-con-color'}
                  >
                    👎 Con
                  </Button>
                  <Button
                    variant={feedbackType === 'other' ? 'default' : 'outline'}
                    onClick={() => setFeedbackType('other')}
                    className={feedbackType === 'other' ? 'bg-other-color hover:bg-other-color/90 text-white' : 'hover:bg-other-bg hover:text-other-color hover:border-other-color'}
                  >
                    {selectedEmoji || '😊'} Other
                  </Button>
                </div>

                {/* Emoji Picker for Other */}
                {feedbackType === 'other' && (
                  <div className="mb-4 relative">
                    <Button
                      variant="outline"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="mb-2"
                    >
                      <Smile className="h-4 w-4 mr-2" />
                      {selectedEmoji ? `Change Emoji ${selectedEmoji}` : 'Choose Emoji'}
                    </Button>
                    {showEmojiPicker && (
                      <div className="absolute top-12 left-0 z-50 bg-background border rounded-lg shadow-lg">
                        <EmojiPicker
                          onEmojiClick={(emojiData) => {
                            setSelectedEmoji(emojiData.emoji);
                            setShowEmojiPicker(false);
                          }}
                          width={300}
                          height={400}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Feedback Input */}
                <Textarea
                  placeholder={`Share a ${feedbackType} about this service or experience...`}
                  value={newFeedback}
                  onChange={(e) => setNewFeedback(e.target.value)}
                  className="mb-4 min-h-[120px] resize-none"
                  maxLength={500}
                />
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {newFeedback.length}/500 characters (min 3)
                  </span>
                  <Button 
                    onClick={handleSubmit}
                    disabled={isSubmitting || !newFeedback.trim()}
                    className="bg-primary hover:bg-primary-hover"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                  </Button>
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Search Bar */}
        <FeedbackSearch searchTerm={searchTerm} onSearchChange={setSearchTerm} />

        {/* Feedback Wall */}
        {filteredFeedback.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={filteredFeedback} strategy={verticalListSortingStrategy}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredFeedback.map((item) => {
                  const { hasLiked, hasDisliked } = getUserReaction(item);
                  return (
                    <DraggableFeedbackCard
                      key={item.id}
                      feedback={item}
                      onReaction={handleReaction}
                      userHasLiked={hasLiked}
                      userHasDisliked={hasDisliked}
                    />
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <Card className="card-gentle bg-card border-gentle-border">
            <CardContent className="p-12 text-center">
              <div className="space-y-4">
                <div className="text-4xl mb-4">💭</div>
                <h3 className="text-xl font-semibold text-card-foreground">
                  {searchTerm ? 'No matching feedback found' : 'No feedback yet'}
                </h3>
                <p className="text-muted-foreground">
                  {searchTerm 
                    ? 'Try adjusting your search terms to find what you\'re looking for.'
                    : 'Be the first to share your thoughts and help improve the experience!'
                  }
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default FeedbackWall;