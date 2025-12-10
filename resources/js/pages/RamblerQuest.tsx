import React, { useState } from 'react';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';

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

export default function RamblerQuest() {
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
        setRotation(prev => prev + spinDegrees);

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
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-purple-900">
            {/* Navigation */}
            <nav className="bg-black/50 backdrop-blur-md border-b border-purple-500/20">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-white">Rambler Quest</h1>
                    <button
                        onClick={() => window.history.back()}
                        className="text-purple-400 hover:text-purple-300 transition"
                    >
                        Back
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <div className="flex items-center justify-center min-h-[calc(100vh-80px)] p-4">
                <div className="bg-gradient-to-br from-purple-900/40 to-black/40 backdrop-blur-lg rounded-2xl p-12 border border-purple-500/20 max-w-md w-full">
                    <h2 className="text-center text-3xl font-bold text-white mb-8">
                        Spin the Wheel
                    </h2>

                    {/* Wheel */}
                    <div className="flex justify-center mb-8">
                        <div className="relative w-64 h-64">
                            <div
                                className={`w-full h-full rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center transition-transform ${
                                    isSpinning ? '' : 'cursor-pointer'
                                }`}
                                style={{
                                    transform: `rotate(${rotation}deg)`,
                                    transitionDuration: isSpinning ? '2s' : '0s',
                                    transitionTimingFunction: 'cubic-bezier(0.17, 0.67, 0.12, 0.98)',
                                }}
                                onClick={!isSpinning ? handleSpin : undefined}
                            >
                                <div className="absolute w-40 h-40 rounded-full bg-black flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="text-sm text-purple-300 mb-2">SPIN</div>
                                        <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                                            WHEEL
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Pointer */}
                            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 w-0 h-0 border-l-6 border-r-6 border-t-8 border-l-transparent border-r-transparent border-t-yellow-400 z-10"></div>

                            {/* Segments */}
                            <div className="absolute inset-0 rounded-full flex items-center justify-center opacity-50">
                                <div className="absolute w-2 h-20 bg-white/30 left-1/2 -translate-x-1/2 top-4"></div>
                                <div className="absolute w-2 h-20 bg-white/30 left-1/2 -translate-x-1/2 bottom-4 rotate-180"></div>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleSpin}
                        disabled={isSpinning}
                        className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                        {isSpinning ? 'Spinning...' : 'Click to Spin'}
                    </button>

                    <p className="text-center text-purple-300 text-sm mt-4">
                        5% chance to win GTD • Spin once per day
                    </p>
                </div>
            </div>

            {/* Wallet Input Modal */}
            {showWalletInput && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-gray-900 rounded-lg p-6 max-w-sm w-full border border-purple-500/30">
                        <h3 className="text-xl font-bold text-white mb-4">
                            Enter Your Wallet Address
                        </h3>
                        <input
                            type="text"
                            value={walletInput}
                            onChange={(e) => setWalletInput(e.target.value)}
                            placeholder="0x..."
                            className="w-full px-4 py-2 bg-gray-800 text-white rounded-lg border border-purple-500/30 mb-4 focus:outline-none focus:border-purple-500"
                        />
                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowWalletInput(false);
                                    setWalletInput('');
                                }}
                                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleWalletSubmit}
                                disabled={!walletInput}
                                className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50"
                            >
                                Submit
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Popup Notification */}
            {popup.isOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-gray-900 rounded-lg p-6 max-w-sm w-full border border-purple-500/30 flex flex-col items-center">
                        {popup.type === 'success' && (
                            <CheckCircle className="w-12 h-12 text-green-500 mb-4" />
                        )}
                        {popup.type === 'error' && (
                            <XCircle className="w-12 h-12 text-red-500 mb-4" />
                        )}
                        {popup.type === 'info' && (
                            <AlertCircle className="w-12 h-12 text-yellow-500 mb-4" />
                        )}

                        <h3 className="text-xl font-bold text-white mb-2 text-center">
                            {popup.title}
                        </h3>
                        <p className="text-gray-300 text-center mb-6">{popup.message}</p>
                        <button
                            onClick={() => setPopup({ ...popup, isOpen: false })}
                            className="w-full px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700"
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}