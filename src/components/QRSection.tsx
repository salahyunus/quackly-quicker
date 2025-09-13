import React from "react";
import { QRCodeSVG } from "qrcode.react";
import { ExternalLink, Maximize2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTheme } from "@/contexts/ThemeContext";

interface QRSectionProps {
  title: string;
  description?: string;
  url: string;
  link: string;
  buttonText: string;
  buttonColor?: string;
  onMaximize?: () => void;
}

export const QRSection: React.FC<QRSectionProps> = ({
  title,
  description,
  url,
  link,
  buttonText,
  buttonColor = "default",
  onMaximize,
}) => {
  const { theme } = useTheme();
  const navigate = useNavigate();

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

  const handleClick = () => {
    if (link.startsWith("/")) {
      navigate(link);
    } else {
      window.open(link, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <Card className="card-gentle h-full bg-card border-gentle-border group">
      <CardContent className="p-6 h-full flex flex-col">
        {/* Header with Maximize Button */}
        <div className="mb-4 relative">
          <h3 className="text-lg font-semibold text-card-foreground mb-2 pr-8">
            {title}
          </h3>
          {onMaximize && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onMaximize}
              className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity"
              title="View fullscreen"
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          )}
          {description && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* QR Code */}
        <div className="flex-1 flex items-center justify-center mb-4">
          <div className="qr-container w-full h-full">
            <img
              src={url}
              alt={`${title} QR`}
              className="w-full h-full object-cover rounded-lg"
            />
          </div>
        </div>

        {/* Action Button */}
        <Button
          variant="secondary"
          className={`w-full group transition-colors ${
            buttonColor === "yellow"
              ? "bg-[#ff8605] hover:bg-[#ff8605]/90 text-white"
              : buttonColor === "red"
              ? "bg-button-red hover:bg-button-red/90 text-white"
              : buttonColor === "blue"
              ? "bg-[#0283c0] hover:bg-[#0283c0]/90 text-white"
              : buttonColor === "purple"
              ? "bg-[#da77e1] hover:bg-[#da77e1]/90 text-white"
              : buttonColor === "black"
              ? "bg-black hover:bg-black/90 text-white"
              : "hover:bg-secondary-hover"
          }`}
          onClick={handleClick}
        >
          <ExternalLink className="w-4 h-4 mr-2 transition-transform group-hover:scale-110" />
          {buttonText}
        </Button>
      </CardContent>
    </Card>
  );
};
