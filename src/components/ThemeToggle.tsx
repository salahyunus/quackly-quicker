import React from 'react';
import { Sun, Moon, Terminal } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const themes = [
  { id: 'light', name: 'Light Mode', icon: Sun },
  { id: 'dark', name: 'Dark Mode', icon: Moon },
  { id: 'hacker', name: 'Hacker Mode', icon: Terminal },
] as const;

export const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const currentTheme = themes.find(t => t.id === theme);
  const Icon = currentTheme?.icon || Sun;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="theme-transition hover:bg-secondary-hover group"
          title="Change theme"
        >
          <Icon className={`h-4 w-4 mr-2 transition-all duration-300 group-hover:scale-110 ${theme === 'hacker' ? 'matrix-glow' : ''}`} />
          <span className="text-sm font-medium hidden sm:inline">
            {currentTheme?.name}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {themes.map((themeOption) => {
          const ThemeIcon = themeOption.icon;
          return (
            <DropdownMenuItem
              key={themeOption.id}
              onClick={() => setTheme(themeOption.id)}
              className="flex items-center gap-3 cursor-pointer"
            >
              <ThemeIcon className={`w-4 h-4 ${themeOption.id === 'hacker' && theme === 'hacker' ? 'matrix-glow' : ''}`} />
              <span className="flex-1">{themeOption.name}</span>
              {theme === themeOption.id && (
                <div className="w-2 h-2 rounded-full bg-primary" />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};