// resources/js/Pages/About.tsx
import { Head } from '@inertiajs/react';
import StarrySpaceBackground from '@/components/effects/StarrySpaceBackground';

// If @/ doesn't work → use relative path:
// import StarrySpaceBackground from '../../components/effects/StarrySpaceBackground';

export default function About() {
  return (
    <>
      <Head title="About" />

      {/* This single component = full space theme */}
      <StarrySpaceBackground />

      {/* Your content on top */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-6">
        <div className="text-center text-white">
          <h1 className="text-6xl sm:text-7xl font-bold mb-8 bg-gradient-to-r from-red-500 to-purple-500 bg-clip-text text-transparent">
            About Us
          </h1>
          <p className="text-2xl text-gray-300 max-w-2xl">
            We build things in space.
          </p>
        </div>
      </div>
    </>
  );
}