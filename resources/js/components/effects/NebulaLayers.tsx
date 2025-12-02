// resources/js/components/effects/NebulaLayers.tsx
export default function NebulaLayers() {


  return (
    <div className="fixed inset-0 opacity-30 pointer-events-none">
      <div className="absolute top-20 left-20 w-96 h-96 bg-purple-600 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-40 right-32 w-80 h-80 bg-pink-600 rounded-full blur-3xl animate-pulse animation-delay-2000" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-800 rounded-full blur-3xl animate-pulse animation-delay-4000" />
    </div>
  );
}