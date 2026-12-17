import { I18nProvider } from '../../i18n/I18nProvider';
import { KeepAwakeView } from './KeepAwakePage';
import type { Meta, StoryObj } from '@storybook/react-vite';
const meta = {
  component: KeepAwakeView,
  decorators: [
    (Story) => (
      <I18nProvider>
        <Story />
      </I18nProvider>
    ),
  ],
  args: {
    minutes: '30',
    time: '00:30:00',
    running: false,
    status: 'idle',
    start: () => {},
    stop: () => {},
    setMinutes: () => {},
  },
} satisfies Meta<typeof KeepAwakeView>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Idle: Story = {};
export const Active: Story = { args: { status: 'active', running: true } };
export const Failed: Story = { args: { status: 'failed' } };
