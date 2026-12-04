import type { ComponentType } from 'react';
import { DiplomasTool } from '../diplomas/components/DiplomasTool';

export interface ToolDefinition {
  id: string;
  label: string;
  icon: string;
  component: ComponentType;
}

/** Para sumar una herramienta nueva basta con agregar una entrada aquí. */
export const tools: ToolDefinition[] = [{ id: 'diplomas', label: 'Diplomas', icon: '🎓', component: DiplomasTool }];
