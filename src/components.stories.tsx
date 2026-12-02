import type { Meta, StoryObj } from '@storybook/react';
import { Button, MetricCard, StatusPill } from './components';
const meta = { title: 'Precision/Buttons', component: Button, args: { children: 'Nueva operación' }, tags: ['autodocs'] } satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary', children: 'Ver servicios' } };
export const Disabled: Story = { args: { disabled: true } };
export const Metric = () => <MetricCard label="Servicios activos" value="12" detail="Datos sintéticos" icon="◇" />;
export const Success = () => <StatusPill tone="success">Activo</StatusPill>;

import { AtmosScope, AtmosInput, AtmosButton, AtmosCounter, AtmosContour } from './components';
import './atmos.css';
export const AtmosFoundations = () => <>{(['light','dark'] as const).map(theme => <AtmosScope key={theme} theme={theme}><div className="at-row"><AtmosInput aria-label="Buscar contenidos" placeholder="Buscar contenidos"/><AtmosButton>Crear contenido</AtmosButton><AtmosCounter value={1284}/><AtmosContour/></div></AtmosScope>)}</>;
export const AtmosProductInheritance = () => <>{(['media','engineering'] as const).map(product => <AtmosScope key={product} product={product}><div className="at-row"><AtmosInput aria-label="Buscar" placeholder="Buscar"/><AtmosButton>Crear</AtmosButton><AtmosCounter value={106}/></div></AtmosScope>)}</>;
