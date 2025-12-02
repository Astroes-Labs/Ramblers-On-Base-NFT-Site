// resources/js/components/effects/SpaceBackground.tsx
import StarsCanvas from './StarsCanvas';
import NebulaLayers from './NebulaLayers';

export default function SpaceBackground() {

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Deep space gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a001f] via-[#1a0033] to-black" />

      {/* Nebula glow */}
      <NebulaLayers />

      {/* Twinkling stars */}
      <StarsCanvas />

      {/* Subtle cosmic dust */}
      <div className="absolute inset-0 opacity-10 mix-blend-soft-light pointer-events-none">
        <div className="h-full w-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[length:60px_60px]" />
      </div>
    </div>
  );
}