import { Head, Link } from '@inertiajs/react';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import React, { useState } from 'react';
// Assuming these paths are correct
import StarrySpaceBackground from '@/components/effects/StarrySpaceBackground';
import NavBar from '@/components/layout/NavBar'; 

// --- Interface Definitions ---
interface SpinResult {
    type: 'OG' | 'WL';
    message: string;
}

interface PopupState {
    isOpen: boolean;
    type: 'info' | 'success' | 'error';
    title: string;
    message: string;
}

interface RamblerQuestProps {
    canRegister: boolean;
}

// =======================================================
// 1. EXTRACTED COMPONENT: WALLET INPUT MODAL
// =======================================================

interface WalletInputModalProps {
    walletInput: string;
    setWalletInput: (wallet: string) => void;
    handleWalletSubmit: () => Promise<void>;
    onCancel: () => void;
}

const WalletInputModal: React.FC<WalletInputModalProps> = ({
    walletInput,
    setWalletInput,
    handleWalletSubmit,
    onCancel,
}) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-lg border border-purple-500/30 bg-gray-900 p-6">
                <h3 className="mb-4 text-xl font-bold text-white">
                    Enter Your Wallet Address
                </h3>
                <input
                    type="text"
                    value={walletInput}
                    onChange={(e) => setWalletInput(e.target.value)}
                    placeholder="0x..."
                    className="mb-4 w-full rounded-lg border border-purple-500/30 bg-gray-800 px-4 py-2 text-white focus:border-purple-500 focus:outline-none"
                />
                <div className="flex gap-3">
                    <button
                        onClick={onCancel}
                        className="flex-1 rounded-lg bg-gray-700 px-4 py-2 text-white hover:bg-gray-600"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleWalletSubmit}
                        disabled={!walletInput}
                        className="flex-1 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-white hover:from-purple-700 hover:to-pink-700 disabled:opacity-50"
                    >
                        Submit
                    </button>
                </div>
            </div>
        </div>
    );
};

// =======================================================
// 2. EXTRACTED COMPONENT: STATUS POPUP
// =======================================================

interface StatusPopupProps {
    popup: PopupState;
    onClose: () => void;
}

const StatusPopup: React.FC<StatusPopupProps> = ({ popup, onClose }) => {
    const Icon =
        popup.type === 'success'
            ? CheckCircle
            : popup.type === 'error'
            ? XCircle
            : AlertCircle;
    
    if (!popup.isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="flex w-full max-w-sm flex-col items-center rounded-lg border border-purple-500/30 bg-gray-900 p-6">
                <Icon
                    className={`mb-4 h-12 w-12 ${
                        popup.type === 'success'
                            ? 'text-green-500'
                            : popup.type === 'error'
                            ? 'text-red-500'
                            : 'text-yellow-500'
                    }`}
                />

                <h3 className="mb-2 text-center text-xl font-bold text-white">
                    {popup.title}
                </h3>
                <p className="mb-6 text-center text-gray-300">
                    {popup.message}
                </p>
                <button
                    onClick={onClose}
                    className="w-full rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-white hover:from-purple-700 hover:to-pink-700"
                >
                    OK
                </button>
            </div>
        </div>
    );
};

// =======================================================
// 3. MAIN COMPONENT
// =======================================================

export default function RamblerQuest({ canRegister = true }: RamblerQuestProps) {
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [popup, setPopup] = useState<PopupState>({
        isOpen: false,
        type: 'info',
        title: '',
        message: '',
    });
    const [showWalletInput, setShowWalletInput] = useState(false);
    const [walletInput, setWalletInput] = useState('');
    const [pendingResult, setPendingResult] = useState<SpinResult | null>(null);

    const determineWinResult = (): SpinResult => {
        const randomChance = Math.random() * 100;
        // 5% chance for GTD, 95% for WL
        if (randomChance <= 5) {
            return { type: 'OG', message: 'Congratulations! You won an OG Spot!' };
        }
        return { type: 'WL', message: 'Congratulations! You won a WL Spot!' };
    };

    const handleSpin = async () => {
        if (isSpinning) return;

        setIsSpinning(true);
        // Spin for a minimum of 4 full rotations (1440 deg)
        const spinDegrees = Math.random() * 360 + 1440; 
        setRotation((prev) => prev + spinDegrees);

        // Allow spin animation to run for 2 seconds before checking eligibility
        setTimeout(() => {
            checkSpinEligibility();
        }, 2000); 
    };

    const checkSpinEligibility = async () => {
        try {
            const response = await fetch('/api/spin/check', {
                method: 'POST',
            });
            const data = await response.json();

            if (data.canSpin) {
                // Determine result only if eligible
                const result = determineWinResult();
                setPendingResult(result);
                setShowWalletInput(true);
            } else {
                // Handle cooldown period from the backend
                const hours = data.hoursRemaining;
                const minutes = data.minutesRemaining;
                let timeMessage = '';

                if (hours > 0) {
                    timeMessage += `${hours} hour(s)`;
                }
                if (minutes > 0) {
                    if (hours > 0) timeMessage += ' and ';
                    timeMessage += `${minutes} minute(s)`;
                }
                if (!timeMessage) timeMessage = 'a few seconds'; 

                setPopup({
                    isOpen: true,
                    type: 'error',
                    title: 'Please Try Again Later',
                    message: `You can spin again in ${timeMessage}.`,
                });
            }
        } catch (error) {
            setPopup({
                isOpen: true,
                type: 'error',
                title: 'Error',
                message: 'An error occurred. Please try again.',
            });
        }
        setIsSpinning(false); // End spinning state
    };

    const handleWalletSubmit = async () => {
        if (!walletInput || !pendingResult) return;

        try {
            const response = await fetch('/api/spin/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    walletAddress: walletInput,
                    type: pendingResult.type,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setPopup({
                    isOpen: true,
                    type: 'success',
                    title: `Welcome to ${pendingResult.type}!`,
                    message: `Congratulations! Your wallet has been submitted for the ${pendingResult.type} list.`,
                });
            } else {
                 // The backend now handles multiple failure messages
                 const message = data.message.includes('Wallet address already exists')
                    ? 'This wallet is already registered. You can only win once.'
                    : `You are already registered on the ${pendingResult.type} list.`;

                setPopup({
                    isOpen: true,
                    type: 'error',
                    title: 'Already Registered',
                    message: message,
                });
            }
        } catch (error) {
            setPopup({
                isOpen: true,
                type: 'error',
                title: 'Error',
                message: 'Failed to submit wallet. Please try again.',
            });
        }

        setShowWalletInput(false);
        setWalletInput('');
        setPendingResult(null);
    };

    const handleWalletModalCancel = () => {
        setShowWalletInput(false);
        setWalletInput('');
        setPendingResult(null);
    };

    const handlePopupClose = () => {
        setPopup({ ...popup, isOpen: false });
    };

    return (
        <>
            <Head title="Rambler Quest" />
            <StarrySpaceBackground />

            {/* Main Container */}
            <div className="relative z-10 flex min-h-screen flex-col pt-16">
                
                {/* Navbar (Reusable Component) */}
                <NavBar canRegister={canRegister} />

                {/* Main Content (The Wheel Card) */}
                <div className="flex min-h-[calc(100vh-80px)] items-center justify-center p-4">
                    <div className="w-full max-w-md rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-900/40 to-black/40 p-12 backdrop-blur-lg">
                        <h2 className="mb-8 text-center text-3xl font-bold text-white">
                            Spin the Wheel
                        </h2>

                        {/* Wheel UI */}
                        <div className="mb-8 flex justify-center">
                            <div className="relative h-64 w-64">
                                <div
                                    className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-pink-600 transition-transform ${
                                        isSpinning ? '' : 'cursor-pointer'
                                    }`}
                                    style={{
                                        transform: `rotate(${rotation}deg)`,
                                        transitionDuration: isSpinning ? '2s' : '0s',
                                        transitionTimingFunction:
                                            'cubic-bezier(0.17, 0.67, 0.12, 0.98)',
                                    }}
                                    onClick={!isSpinning ? handleSpin : undefined}
                                >
                                    <div className="absolute flex h-40 w-40 items-center justify-center rounded-full bg-black">
                                        <div className="text-center">
                                            <div className="mb-2 text-sm text-purple-300 pixel-title">
                                                SPIN
                                            </div>
                                            <div className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-2xl pixel-title font-bold text-transparent">
                                                WHEEL
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Pointer and Segments */}
                                <div className="absolute top-0 left-1/2 z-10 h-0 w-0 -translate-x-1/2 -translate-y-2 transform border-t-8 border-r-6 border-l-6 border-t-yellow-400 border-r-transparent border-l-transparent"></div>
                                <div className="absolute inset-0 flex items-center justify-center rounded-full opacity-50">
                                    <div className="absolute top-4 left-1/2 h-20 w-2 -translate-x-1/2 bg-white/30"></div>
                                    <div className="absolute bottom-4 left-1/2 h-20 w-2 -translate-x-1/2 rotate-180 bg-white/30"></div>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleSpin}
                            disabled={isSpinning}
                            className="w-full rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 py-3 font-bold text-white transition hover:from-purple-700 hover:to-pink-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSpinning ? 'Spinning...' : 'Click to Spin'}
                        </button>

                        <p className="mt-4 text-center text-sm text-purple-300">
                            5% chance to win OG Free Mint • Spin once per day
                        </p>
                    </div>
                </div>
            </div>

            {/* 1. Wallet Input Modal */}
            {showWalletInput && (
                <WalletInputModal
                    walletInput={walletInput}
                    setWalletInput={setWalletInput}
                    handleWalletSubmit={handleWalletSubmit}
                    onCancel={handleWalletModalCancel}
                />
            )}

            {/* 2. Popup Notification */}
            <StatusPopup
                popup={popup}
                onClose={handlePopupClose}
            />
        </>
    );
}