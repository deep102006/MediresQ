import { statusTones } from '../../config/statusTones.js';

export default function StatusBadge({ status }) {
  const tone = statusTones[status] || 'neutral';
  return <span className={`badge tone-${tone}`}>{status}</span>;
}
