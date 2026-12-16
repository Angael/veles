import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { Card } from '@/components/ui/card/Card';
import { storyUser } from '../../../../.storybook/fixtures';
import { AppFrame } from './AppFrame';

const navbar = {
  backFallback: { to: '/recipes' },
  label: { en: 'Smoky chicken bowl', pl: 'Wędzony kurczak' },
} as const;
// Routes choose their chrome through `staticData`, see `staticRouteData.ts`.
const sectionRoute = { path: '/recipes/view', staticData: { navbar } } as const;
const taskRoute = {
  path: '/recipes/edit',
  staticData: { layout: 'task', navbar },
} as const;

const meta = {
  title: 'Containers/AppFrame',
  component: AppFrame,
  args: { children: <Card>Page content</Card>, user: storyUser },
  argTypes: { children: { control: false }, user: { control: false } },
  parameters: { docs: { story: { height: '28rem', inline: false } }, layout: 'fullscreen' },
} satisfies Meta<typeof AppFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Page without route chrome data: logo and primary navigation. */
export const Home: Story = {};

export const Scrollable: Story = {
  args: {
    children: (
      <div style={{ minHeight: '180vh', display: 'grid', alignContent: 'start', gap: '1rem' }}>
        <Card>Scroll to see the light move more slowly than the cards</Card>
        <Card tone='sky'>Light on a tinted surface</Card>
      </div>
    ),
  },
};

/** Section page: title, back button, and primary navigation. */
export const Section: Story = { parameters: { tanstack: { router: { route: sectionRoute } } } };

/** `layout: 'task'`: sticky back button and title in a narrow column, no primary navigation. */
export const Task: Story = { parameters: { tanstack: { router: { route: taskRoute } } } };

export const Phone: Story = {
  ...Section,
  globals: { viewport: { value: 'galaxyS21Plus' } },
};
