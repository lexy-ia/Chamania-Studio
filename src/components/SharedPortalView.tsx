import type { SharedPortalConfig } from '../utils/portalExport';
import { BoutiquePortalPreview } from './BoutiquePortalPreview';

interface SharedPortalViewProps {
  config: SharedPortalConfig;
  onExit: () => void;
}

export function SharedPortalView({ config, onExit }: SharedPortalViewProps) {
  return (
    <div className="min-h-screen">
      <BoutiquePortalPreview config={config} onExit={onExit} />
    </div>
  );
}
