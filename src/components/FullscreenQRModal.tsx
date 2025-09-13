import React, { useState, useEffect } from "react";
import { Maximize2, ChevronLeft, ChevronRight, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useTheme } from "@/contexts/ThemeContext";

interface QRSectionData {
  title: string;
  description?: string;
  url: string;
  buttonText: string;
}

interface FullscreenQRModalProps {
  sections: QRSectionData[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export const FullscreenQRModal: React.FC<FullscreenQRModalProps> = ({
  sections,
  currentIndex,
  isOpen,
  onClose,
  onNavigate,
}) => {
  const { theme } = useTheme();
  const [slideDirection, setSlideDirection] = useState<"left" | "right" | null>(
    null
  );
  const currentSection = sections[currentIndex];

  const goToPrevious = () => {
    setSlideDirection("right");
    const newIndex = currentIndex > 0 ? currentIndex - 1 : sections.length - 1;
    onNavigate(newIndex);
  };

  const goToNext = () => {
    setSlideDirection("left");
    const newIndex = currentIndex < sections.length - 1 ? currentIndex + 1 : 0;
    onNavigate(newIndex);
  };

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case "ArrowLeft":
        case "a":
        case "A":
          event.preventDefault();
          goToPrevious();
          break;
        case "ArrowRight":
        case "d":
        case "D":
          event.preventDefault();
          goToNext();
          break;
        case "ArrowUp":
        case "w":
        case "W":
          event.preventDefault();
          goToPrevious();
          break;
        case "ArrowDown":
        case "s":
        case "S":
          event.preventDefault();
          goToNext();
          break;
        case "Escape":
          event.preventDefault();
          onClose();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, goToPrevious, goToNext, onClose]);

  // Reset slide direction after animation
  useEffect(() => {
    if (slideDirection) {
      const timer = setTimeout(() => setSlideDirection(null), 400);
      return () => clearTimeout(timer);
    }
  }, [slideDirection]);

  if (!currentSection) return null;

  const getQRColors = () => {
    switch (theme) {
      case "light":
        return {
          fgColor: "#0f172a",
          bgColor: "#ffffff",
        };
      case "dark":
        return {
          fgColor: "#e5e5e5",
          bgColor: "#000000",
        };
      case "hacker":
        return {
          fgColor: "#00ff00",
          bgColor: "#000000",
        };
      default:
        return {
          fgColor: "#0f172a",
          bgColor: "#ffffff",
        };
    }
  };

  const qrColors = getQRColors();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full h-[90vh] p-0 bg-background border-border">
        <div className="relative h-full flex flex-col">
          {/* Close Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 bg-background/80 hover:bg-background"
          >
            <X className="h-4 w-4" />
          </Button>

          {/* Navigation Arrows */}
          <Button
            variant="ghost"
            size="sm"
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-background/80 hover:bg-background"
            disabled={sections.length <= 1}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={goToNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-background/80 hover:bg-background"
            disabled={sections.length <= 1}
          >
            <ChevronRight className="h-6 w-6" />
          </Button>

          {/* Content */}
          <div className="flex-1 flex items-center justify-center p-8">
            <div
              className={`text-center space-y-8 max-w-lg ${
                slideDirection === "left"
                  ? "slide-left"
                  : slideDirection === "right"
                  ? "slide-right"
                  : ""
              }`}
            >
              {/* Header */}
              <div>
                <h2
                  className={`text-3xl font-bold text-foreground mb-3 ${
                    theme === "hacker" ? "matrix-glow" : ""
                  }`}
                >
                  {currentSection.title}
                </h2>
                {currentSection.description && (
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    {currentSection.description}
                  </p>
                )}
              </div>

              {/* Large QR Code */}
              <div className="flex justify-center">
                <div className="qr-container">
                  <img
                    src={currentSection.url}
                    alt={` QR`}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
              </div>

              {/* Action Button */}
              <Button
                size="lg"
                className="w-full max-w-sm text-lg py-6"
                onClick={() =>
                  window.open(
                    currentSection.url,
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
              >
                {currentSection.buttonText}
              </Button>

              {/* Pagination Dots */}
              {sections.length > 1 && (
                <div className="flex justify-center space-x-2 pt-4">
                  {sections.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => onNavigate(index)}
                      className={`w-3 h-3 rounded-full transition-all duration-300 ${
                        index === currentIndex
                          ? "bg-primary scale-125"
                          : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                      }`}
                    />
                  ))}
                </div>
              )}

              {/* Keyboard Instructions */}
              <div className="text-xs text-muted-foreground mt-4">
                Use arrow keys or WASD to navigate • ESC to close
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
