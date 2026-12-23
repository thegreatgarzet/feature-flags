import { Link } from 'react-router';
import type { Flag } from '../api/types';
import { RolloutScale } from './RolloutScale';
import { getStatus } from './status';
import { Switch } from './Switch';

interface FlagRowProps {
  flag: Flag;
  onToggle: () => void;
}

export function FlagRow({ flag, onToggle }: FlagRowProps) {
  const status = getStatus(flag, new Date());

  return (
    <li className="flag-row" data-tone={status.tone}>
      <Switch label={`Ligar ${flag.name}`} checked={flag.enabled} onToggle={onToggle} />
      <div className="flag-name">
        <Link to={`/flags/${flag.key}`}>{flag.name}</Link>
        <code>{flag.key}</code>
      </div>
      <div className="flag-rollout">
        <RolloutScale percent={flag.rolloutPercent} />
        <span>{flag.rolloutPercent}%</span>
      </div>
      <span className="status">{status.label}</span>
    </li>
  );
}
