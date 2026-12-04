import type { ComponentType } from 'react';
import { PostersTool } from '../posters/PostersTool';
import { PuzzlesTool } from '../puzzles/PuzzlesTool';
import { CardsTool } from '../cards/CardsTool';
import { CalligraphyTool } from '../calligraphy/CalligraphyTool';
import { DiplomasTool } from '../diplomas/components/DiplomasTool';

export interface ToolDefinition {
  id: string;
  label: string;
  icon: string;
  component: ComponentType;
}

/** Para sumar una herramienta nueva basta con agregar una entrada aquí. */
export const tools: ToolDefinition[] = [
  { id: 'diplomas', label: 'Diplomas', icon: '🎓', component: DiplomasTool },
  { id: 'tarjetas', label: 'Tarjetas e invitaciones', icon: '💌', component: CardsTool },
  { id: 'pasatiempos', label: 'Sopas de letras y laberintos', icon: '🧩', component: PuzzlesTool },
  { id: 'carteles', label: 'Carteles grandes', icon: '🖼️', component: PostersTool },
  { id: 'caligrafia', label: 'Caligrafía', icon: '✏️', component: CalligraphyTool },
];
