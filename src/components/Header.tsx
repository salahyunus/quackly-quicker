import React from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ColorThemeSelector } from "@/components/ColorThemeSelector";
import { TypewriterText } from "@/components/TypewriterText";
import { useTheme } from "@/contexts/ThemeContext";

export const Header: React.FC = () => {
  const { theme } = useTheme();

  return (
    <header className="w-full py-6 px-4 border-b border-gentle-border bg-background/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Logo/Title */}
        <div className="flex items-center">
          <div className="w-8 mr-2 h-8 rounded-lg bg-primary flex items-center justify-center">
            <img
              src="/logor.png" // 👈 replace with your image path (put it in /public)
              alt="Q"
              className="w-8 h-8 object-contain"
            />
          </div>

          <h1
            className={` text-2xl font-bold text-foreground ${
              theme === "hacker" ? "matrix-glow" : ""
            }`}
          >
            <TypewriterText text="Quackly" />
          </h1>
        </div>

        {/* Subtitle - Hidden on mobile */}
        <div className="hidden md:block">
          <p className="text-muted-foreground text-sm">
            <TypewriterText text="Fun Gateway to Web Dev" />
          </p>
        </div>

        {/* Theme Controls */}
        <div className="flex items-center space-x-2">
          <ColorThemeSelector />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};
