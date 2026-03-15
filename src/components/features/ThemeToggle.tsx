import { Moon, Sun } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/useTheme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      variant="secondary"
      className="h-11 rounded-full px-4"
      onClick={toggleTheme}
      icon={theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    >
      {theme === 'light' ? 'Dark mode' : 'Light mode'}
    </Button>
  );
}
