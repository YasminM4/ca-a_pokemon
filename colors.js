
export const colors = {
  primary: '#059669',
  primaryDark: '#065F46',
  secondary: '#34D399',
  accent: '#FBBF24',

  background: '#F0FDF4',
  surface: '#FFFFFF',
  mint: '#D1FAE5',

  text: '#064E3B',
  textSecondary: '#64748B',
  border: '#D1E7DD',

  success: '#16A34A',
  danger: '#EF4444',
  warning: '#F59E0B'
};

export const typeColors = {
  normal: '#94A3B8',
  fire: '#F97316',
  water: '#3B82F6',
  electric: '#EAB308',
  grass: '#22C55E',
  ice: '#06B6D4',
  fighting: '#DC2626',
  poison: '#A855F7',
  ground: '#B45309',
  flying: '#818CF8',
  psychic: '#EC4899',
  bug: '#84CC16',
  rock: '#78716C',
  ghost: '#7C3AED',
  dragon: '#4F46E5',
  dark: '#475569',
  steel: '#64748B',
  fairy: '#F472B6'
};

export function getTypeColor(type) {
  return typeColors[type] || colors.primary;
}
