import type { Meta, StoryObj } from '@storybook/react';

import ScriptFetch from './ScriptFetch';

const meta = {
  title: 'Script Fetch',
  component: ScriptFetch,
  parameters: {
    layout: 'fullscreen',
  },
  args: {},
} satisfies Meta<typeof ScriptFetch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
