import StarrySpaceBackground from '@/components/effects/StarrySpaceBackground';
import { dashboard, login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage<SharedData>().props;
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    // Reusable set of navigation links
    const navLinks = (
        <>
            <Link
                href={login()}
                className="nav-link-glow text-yellow-300 transition hover:text-white"
            >
                Home
            </Link>
            <Link
                href={login()}
                className="nav-link-glow text-yellow-300 transition hover:text-white"
            >
                Rambler Quest
            </Link>
            <Link
                href={login()}
                className="nav-link-glow text-yellow-300 transition hover:text-white"
            >
                Trait Store
            </Link>
            <Link
                href={login()}
                className="nav-link-glow text-yellow-300 transition hover:text-white"
            >
                Arcade
            </Link>
            <Link
                href={login()}
                className="nav-link-glow text-yellow-300 transition hover:text-white"
            >
                Lore
            </Link>
        </>
    );

    return (
        <>
            <Head title="Welcome" />
            <StarrySpaceBackground />

            <div className="relative z-10 flex min-h-screen flex-col">
                {/* Navbar */}
                <nav className="bg-transaparent/50 border-b border-white/10 backdrop-blur-xl">
                    <div className="mx-auto max-w-full px-1 sm:px-2 lg:px-4 xl:max-w-screen-2xl">
                        <div className="flex h-16 items-center justify-between">
                            {/* Logo */}
                            <Link
                                href="/"
                                className="flex items-center space-x-3"
                            >
                                <svg
                                    className="h-8 w-8 text-red-500"
                                    viewBox="0 0 438 104"
                                    fill="currentColor"
                                >
                                    <path d="M17.2036 -3H0V102.197H49.5189V86.7187H17.2036V-3Z" />
                                    <path d="M110.256 41.6337C108.061 38.1275 104.945 35.3731 100.905 33.3681C96.8667 31.3647 92.8016 30.3618 88.7131 30.3618C83.4247 30.3618 78.5885 31.3389 74.201 33.2923C69.8111 35.2456 66.0474 37.928 62.9059 41.3333C59.7643 44.7401 57.3198 48.6726 55.5754 53.1293C53.8287 57.589 52.9572 62.274 52.9572 67.1813C52.9572 72.1925 53.8287 76.8995 55.5754 81.3069C57.3191 85.7173 59.7636 89.6241 62.9059 93.0293C66.0474 96.4361 69.8119 99.1155 74.201 101.069C78.5885 103.022 83.4247 103.999 88.7131 103.999C92.8016 103.999 96.8667 102.997 100.905 100.994C104.945 98.9911 108.061 96.2359 110.256 92.7282V102.195H126.563V32.1642H110.256V41.6337Z" />
                                </svg>
                                <span className="pixel-body text-2xl font-bold text-white">
                                    The Ramblers
                                </span>
                            </Link>

                            {/* Auth Links & Mobile Toggle (FIXED: combined structural div) */}
                            <div className="flex items-center space-x-6">
                                {auth.user ? (
                                    <Link
                                        href={dashboard()}
                                        className="rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20"
                                    >
                                        Dashboard
                                    </Link>
                                ) : (
                                    <>
                                        {/* Desktop Links (Show only on sm and up) */}
                                        <div className="hidden items-center space-x-6 sm:flex">
                                            {navLinks}
                                            {canRegister && (
                                                <Link
                                                    href={register()}
                                                    className="transform rounded-full bg-gradient-to-r from-red-600 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:scale-105 hover:from-red-700 hover:to-purple-700"
                                                >
                                                    Connect Wallet
                                                </Link>
                                            )}
                                        </div>

                                        {/* Mobile Menu Button (Show only on mobile) */}
                                        <div className="sm:hidden">
                                            <button
                                                onClick={toggleMenu}
                                                type="button"
                                                className="p-2 text-gray-400 hover:text-white focus:ring-2 focus:ring-white focus:outline-none"
                                                aria-controls="mobile-menu"
                                                aria-expanded={isMenuOpen}
                                            >
                                                <span className="sr-only">
                                                    Open main menu
                                                </span>
                                                {isMenuOpen ? (
                                                    <svg
                                                        className="block h-6 w-6"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        aria-hidden="true"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="2"
                                                            d="M6 18L18 6M6 6l12 12"
                                                        />
                                                    </svg>
                                                ) : (
                                                    <svg
                                                        className="block h-6 w-6"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        aria-hidden="true"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="2"
                                                            d="M4 6h16M4 12h16M4 18h16"
                                                        />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Mobile Menu Dropdown (Conditionally Rendered) */}
                    {/* Mobile Menu Dropdown (Conditionally Rendered) */}
                    {isMenuOpen && (
                        <div
                            className="border-t border-white/10 sm:hidden"
                            id="mobile-menu"
                        >
                            {/*
            Change items-start to items-center to center the links horizontally.
            We also remove px-2 since the links already have padding for a cleaner look.
        */}
                            <div className="flex w-full flex-col items-center space-y-2 py-3">
                                {auth.user ? (
                                    <Link
                                        href={dashboard()}
                                        className="block rounded-md px-3 py-2 text-base font-medium text-white"
                                    >
                                        Dashboard
                                    </Link>
                                ) : (
                                    <>
                                        {navLinks}
                                        {canRegister && (
                                            <Link
                                                href={register()}
                                                // Added mx-auto to ensure the button container is centered if needed
                                                className="mx-auto mt-4 block transform rounded-full bg-gradient-to-r from-red-600 to-purple-600 px-6 py-2.5 text-center text-sm font-semibold text-white shadow-lg transition hover:scale-[1.02] hover:from-red-700 hover:to-purple-700"
                                            >
                                                Connect Wallet
                                            </Link>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </nav>

                {/* Hero Section */}
                <main className="bg-space-pattern flex min-h-screen flex-col items-center justify-center p-4">
                    {/* 1. Main Title and Subtitle */}
                    <div className="mb-12 text-center">
                        {/* The main pixel title (FIXED: responsive sizing) */}
                        <h2 className="pixel-title pixel-shadow-effect bg-gradient-to-b from-blue-400 to-purple-500 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
                            THE
                            <span className="block text-5xl sm:text-7xl md:text-8xl">
                                RAMBLERS
                            </span>
                        </h2>

                        {/* Subtitle/Slogan (FIXED: responsive sizing) */}
                        <p className="mt-6 text-base tracking-wider text-yellow-300 sm:text-xl md:text-[28px]">
                            Wandering the Cosmos. Sharing the Love. From
                            Kepler-90c to Earth.
                        </p>
                    </div>

                    {/* 2. Buttons Area */}
                    <div className="flex flex-col space-y-6 sm:flex-row sm:space-y-0 sm:space-x-8">
                        {/* Button 1 (Blue/Yellow - Whitelist) */}
                        <button className="rounded-xl border-4 border-yellow-300 bg-blue-600 px-8 py-4 font-bold text-white shadow-xl transition hover:scale-105">
                            APPLY FOR WHITELIST
                        </button>

                        {/* Button 2 (Orange/Green - Collaborations) */}
                        <button className="rounded-xl border-4 border-green-500 bg-orange-600 px-8 py-4 font-bold text-white shadow-xl transition hover:scale-105">
                            APPLY FOR COLLABORATIONS
                        </button>
                    </div>
                </main>

                {/* Optional: Footer */}
                <footer className="py-8 text-center text-sm text-gray-500">
                    <p>© 2025 YourApp. Built for the stars.</p>
                </footer>
            </div>
        </>
    );
}
