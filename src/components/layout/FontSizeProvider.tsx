import { useEffect } from 'react';
import { useUserPreferences } from '../../store/userPreferences';

export const FontSizeProvider = ({ children }: { children: React.ReactNode }) => {
  const { font_size } = useUserPreferences();

  useEffect(() => {
    document.documentElement.style.setProperty('--app-font-size', `${font_size}px`);
  }, [font_size]);

  return <div style={{ fontSize: `var(--app-font-size)` }}>{children}</div>;
};