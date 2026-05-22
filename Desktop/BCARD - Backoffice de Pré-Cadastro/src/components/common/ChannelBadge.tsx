import type { Channel } from '../../types/preBoarding';
import { normalizeChannel } from '../../utils/format';

/** Canal ausente na API (`null`) é exibido como Web — único campo com valor padrão na UI. */
export function ChannelBadge({ channel }: { channel: Channel | null }) {
  const normalized = normalizeChannel(channel);
  return (
    <span className={`badge badge--channel badge--channel-${normalized}`}>
      {normalized === 'whatsapp' ? 'WhatsApp' : 'Web'}
    </span>
  );
}
