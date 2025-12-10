import { Head, Link} from '@inertiajs/react';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import StarrySpaceBackground from '@/components/effects/StarrySpaceBackground';
import NavBar from '@/components/layout/NavBar';

interface SpinResult {
    type: 'GTD' | 'WL';
    message: string;
}

interface PopupState {
    isOpen: boolean;
    type: 'info' | 'success' | 'error';
    title: string;
    message: string;
}


// Define the expected props structure for RamblerQuest
interface RamblerQuestProps {
    canRegister: boolean; // Expecting a boolean prop
}

export default function RamblerQuest({canRegister = true}: RamblerQuestProps) {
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

    const handleSpin = async () => {
        if (isSpinning) return;

        setIsSpinning(true);
        const spinDegrees = Math.random() * 360 + 1440;
        setRotation((prev) => prev + spinDegrees);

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
                const result = determineWinResult();
                setPendingResult(result);
                setShowWalletInput(true);
            } else {
                setPopup({
                    isOpen: true,
                    type: 'error',
                    title: 'Please Try Again Later',
                    message: `You can spin again in ${data.hoursRemaining} hour(s)`,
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
        setIsSpinning(false);
    };

    const determineWinResult = (): SpinResult => {
        const randomChance = Math.random() * 100;
        if (randomChance <= 5) {
            return { type: 'GTD', message: 'Congratulations! You won GTD!' };
        }
        return { type: 'WL', message: 'Congratulations! You won Whitelist!' };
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
                    message: `Congratulations! You have been accepted into the ${pendingResult.type} team.`,
                });
            } else {
                setPopup({
                    isOpen: true,
                    type: 'error',
                    title: 'Already Registered',
                    message: `You are already registered on the ${pendingResult.type} list.`,
                });
            }
        } catch (error) {
            setPopup({
                isOpen: true,
                type: 'error',
                title: 'Error',
                message: 'Failed to submit. Please try again.',
            });
        }

        setShowWalletInput(false);
        setWalletInput('');
        setPendingResult(null);
    };

    return (
        <>
           
            <Head title="Apply for Whitelist" />
            <StarrySpaceBackground />

            {/* Main Container */}
            <div className="relative z-10 flex min-h-screen flex-col pt-16">
                {/* Navbar */}
                
                <NavBar canRegister={canRegister}/>

                {/* Main Content */}
                <div className="flex min-h-[calc(100vh-80px)] items-center justify-center p-4">
                    <div className="w-full max-w-md rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-900/40 to-black/40 p-12 backdrop-blur-lg">
                        <h2 className="mb-8 text-center text-3xl font-bold text-white">
                            Spin the Wheel
                        </h2>

                        {/* Wheel */}
                        <div className="mb-8 flex justify-center">
                            <div className="relative h-64 w-64">
                                <div
                                    className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-pink-600 transition-transform ${
                                        isSpinning ? '' : 'cursor-pointer'
                                    }`}
                                    style={{
                                        transform: `rotate(${rotation}deg)`,
                                        transitionDuration: isSpinning
                                            ? '2s'
                                            : '0s',
                                        transitionTimingFunction:
                                            'cubic-bezier(0.17, 0.67, 0.12, 0.98)',
                                    }}
                                    onClick={
                                        !isSpinning ? handleSpin : undefined
                                    }
                                >
                                    <div className="absolute flex h-40 w-40 items-center justify-center rounded-full bg-black">
                                        <div className="text-center">
                                            <div className="mb-2 text-sm text-purple-300">
                                                SPIN
                                            </div>
                                            <div className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-2xl font-bold text-transparent">
                                                WHEEL
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Pointer */}
                                <div className="absolute top-0 left-1/2 z-10 h-0 w-0 -translate-x-1/2 -translate-y-2 transform border-t-8 border-r-6 border-l-6 border-t-yellow-400 border-r-transparent border-l-transparent"></div>

                                {/* Segments */}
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
                            5% chance to win GTD • Spin once per day
                        </p>
                    </div>
                </div>

                {/* Wallet Input Modal */}
                {showWalletInput && (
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
                                    onClick={() => {
                                        setShowWalletInput(false);
                                        setWalletInput('');
                                    }}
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
                )}

                {/* Popup Notification */}
                {popup.isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="flex w-full max-w-sm flex-col items-center rounded-lg border border-purple-500/30 bg-gray-900 p-6">
                            {popup.type === 'success' && (
                                <CheckCircle className="mb-4 h-12 w-12 text-green-500" />
                            )}
                            {popup.type === 'error' && (
                                <XCircle className="mb-4 h-12 w-12 text-red-500" />
                            )}
                            {popup.type === 'info' && (
                                <AlertCircle className="mb-4 h-12 w-12 text-yellow-500" />
                            )}

                            <h3 className="mb-2 text-center text-xl font-bold text-white">
                                {popup.title}
                            </h3>
                            <p className="mb-6 text-center text-gray-300">
                                {popup.message}
                            </p>
                            <button
                                onClick={() =>
                                    setPopup({ ...popup, isOpen: false })
                                }
                                className="w-full rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-white hover:from-purple-700 hover:to-pink-700"
                            >
                                OK
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
