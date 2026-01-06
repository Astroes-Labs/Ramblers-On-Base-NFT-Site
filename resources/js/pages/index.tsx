import { Head, Link} from '@inertiajs/react';
import rambler from '@/routes/rambler';
import StarrySpaceBackground from '@/components/effects/StarrySpaceBackground';
import NavBar from '@/components/layout/NavBar';

interface WelcomeProps {
    canRegister?: boolean;
}


export default function Welcome({
    canRegister = true,
}: WelcomeProps) {
   

    

    return (
        <>
            <Head title="Welcome" />
            <StarrySpaceBackground />

            {/* Main Container */}
            <div className="relative z-10 flex min-h-screen flex-col pt-16">
                {/* Navbar */}
                
                <NavBar canRegister={canRegister}/>
                {/* Hero Section */}
                <main className="bg-space-pattern flex min-h-screen flex-col items-center justify-center p-4">
                    {/* 1. Main Title and Subtitle */}
                    <div className="mb-12 text-center">
                        <h2 className="pixel-title pixel-shadow-effect bg-gradient-to-b from-blue-400 to-purple-500 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
                            THE
                            <span className="block text-5xl sm:text-7xl md:text-8xl">
                                RAMBLERS
                            </span>
                        </h2>

                        {/* Subtitle/Slogan */}
                        <p className="mt-6 text-base tracking-wider text-yellow-300 sm:text-xl md:text-[28px]">
                            Wandering the Cosmos. Sharing the Love. From
                            Kepler-90c to Earth.
                        </p>
                    </div>

                    {/* 2. Buttons Area */}
                    <div className="flex flex-col space-y-6 sm:flex-row sm:space-y-0 sm:space-x-8">
                        <Link
                            href={rambler.quest.url()} 
                            className="cursor-pointer rounded-xl border-4 border-yellow-300 bg-[#4f13d1] px-8 py-4 text-xs pixel-title text-center font-bold text-white shadow-xl transition hover:scale-105"
                        >
                            APPLY FOR WHITELIST
                        </Link>


                        <Link
                            href={rambler.quest.url()} 
                            className="secondary-border cursor-pointer rounded-xl border-4 bg-transparent px-8 py-4 text-xs pixel-title font-bold text-white shadow-xl transition hover:scale-105 hover:text-yellow-300"
                        >
                            APPLY FOR COLLABORATIONS
                        </Link>
                    </div>
                </main>

                {/* Optional: Footer */}
                <footer className="py-8 text-center text-sm text-gray-500">
                    <p>
                        © 2025 {import.meta.env.VITE_APP_NAME}. Built for the
                        stars.
                    </p>
                </footer>
            </div>
        </>
    );
}
