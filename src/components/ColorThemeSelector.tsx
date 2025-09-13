import React from 'react';
import { Palette } from 'lucide-react';
import { useColorTheme } from '@/contexts/ColorThemeContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const colorThemes = [
  { id: 'blue', name: 'Ocean Blue', color: '#3b82f6' },
  { id: 'purple', name: 'Royal Purple', color: '#8b5cf6' },
  { id: 'green', name: 'Forest Green', color: '#10b981' },
  { id: 'orange', name: 'Sunset Orange', color: '#f59e0b' },
  { id: 'pink', name: 'Blossom Pink', color: '#ec4899' },
] as const;

export const ColorThemeSelector: React.FC = () => {
  const { colorTheme, setColorTheme } = useColorTheme();

  const currentTheme = colorThemes.find(theme => theme.id === colorTheme);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="theme-transition hover:bg-secondary-hover group"
          title="Change color theme"
        >
          <Palette className="h-4 w-4 mr-2 transition-all duration-300 group-hover:scale-110" />
          <span className="text-sm font-medium hidden sm:inline">
            {currentTheme?.name}
          </span>
          <div 
            className="w-3 h-3 rounded-full ml-2 border border-border"
            style={{ backgroundColor: currentTheme?.color }}
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {colorThemes.map((theme) => (
          <DropdownMenuItem
            key={theme.id}
            onClick={() => setColorTheme(theme.id)}
            className="flex items-center gap-3 cursor-pointer"
          >
            <div 
              className="w-4 h-4 rounded-full border border-border"
              style={{ backgroundColor: theme.color }}
            />
            <span className="flex-1">{theme.name}</span>
            {colorTheme === theme.id && (
              <div className="w-2 h-2 rounded-full bg-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};