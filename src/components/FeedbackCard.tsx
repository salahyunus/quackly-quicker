import React from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTheme } from "@/contexts/ThemeContext";
import { FeedbackItem } from "@/utils/supabaseFeedback";

interface FeedbackCardProps {
  feedback: FeedbackItem;
  onReaction: (id: string, action: "like" | "dislike") => void;
  userHasLiked: boolean;
  userHasDisliked: boolean;
}

export const FeedbackCard: React.FC<FeedbackCardProps> = ({
  feedback,
  onReaction,
  userHasLiked,
  userHasDisliked,
}) => {
  const { theme } = useTheme();

  const getCardStyle = () => {
    const baseStyle = "card-gentle h-full border transition-all duration-300";

    if (feedback.type === "pro") {
      return `${baseStyle} bg-pro-bg border-pro-color/20 hover:border-pro-color/40`;
    } else if (feedback.type === "con") {
      return `${baseStyle} bg-con-bg border-con-color/20 hover:border-con-color/40`;
    } else {
      return `${baseStyle} bg-other-bg border-other-color/20 hover:border-other-color/40`;
    }
  };

  const getTypeIndicator = () => {
    if (feedback.type === "pro") {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-pro-color/10 text-pro-color border border-pro-color/20">
          👍 Pro
        </span>
      );
    } else if (feedback.type === "con") {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-con-color/10 text-con-color border border-con-color/20">
          👎 Con
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-other-color/10 text-other-color border border-other-color/20">
          {feedback.emoji || "😊"} Other
        </span>
      );
    }
  };

  const formatTimestamp = (dateString: string) => {
    const now = Date.now();
    const timestamp = new Date(dateString).getTime();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return "Just now";
  };

  return (
    <Card className={getCardStyle()}>
      <CardContent className="p-4">
        <div className="flex flex-col space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between">
            {getTypeIndicator()}
            <span className="text-xs text-muted-foreground">
              {formatTimestamp(feedback.created_at)}
            </span>
          </div>

          {/* Feedback Text */}
          <p
            className={`text-sm leading-relaxed ${
              theme === "hacker" ? "font-mono" : ""
            }`}
          >
            {feedback.text}
          </p>

          {/* Reaction Buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-border/50">
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation(); // 👈 prevent card drag/click
                  onReaction(feedback.id, "like");
                }}
                className={`h-8 px-2 ${
                  userHasLiked
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <ThumbsUp
                  className={`h-3 w-3 mr-1 ${
                    userHasLiked ? "fill-current" : ""
                  }`}
                />
                <span className="text-xs">{feedback.likes}</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation(); // 👈 prevent card drag/click
                  onReaction(feedback.id, "dislike");
                }}
                className={`h-8 px-2 ${
                  userHasDisliked
                    ? "bg-destructive/10 text-destructive"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <ThumbsDown
                  className={`h-3 w-3 mr-1 ${
                    userHasDisliked ? "fill-current" : ""
                  }`}
                />
                <span className="text-xs">{feedback.dislikes}</span>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
