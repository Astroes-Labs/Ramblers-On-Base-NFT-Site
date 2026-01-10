import { Head, router } from '@inertiajs/react';
import React, { useState } from 'react';

export default function AdminDashboard() {
    const [fingerprint, setFingerprint] = useState('');
    const [type, setType] = useState('WL');
    const [wallet, setWallet] = useState('');

    const handleAssign = () => {
        router.post('/admin/assign-prize', { fingerprint, type, wallet });
    };

    const handleLogout = () => {
        router.post('/admin/logout');
    };

    return (
        <>
            <Head title="Admin Dashboard" />
            <div className="flex min-h-screen items-center justify-center">
                <div className="w-full max-w-md p-8 bg-gray-800 rounded-lg">
                    <h2 className="text-2xl font-bold text-white mb-6">Debug Assign Prize</h2>
                    <input
                        value={fingerprint}
                        onChange={(e) => setFingerprint(e.target.value)}
                        placeholder="User Fingerprint"
                        className="w-full mb-4 p-2 bg-gray-700 text-white rounded"
                    />
                    <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="w-full mb-4 p-2 bg-gray-700 text-white rounded"
                    >
                        <option value="WL">Whitelist (WL)</option>
                        <option value="OG">OG Spot</option>
                    </select>
                    <input
                        value={wallet}
                        onChange={(e) => setWallet(e.target.value)}
                        placeholder="Optional Wallet (0x...)"
                        className="w-full mb-4 p-2 bg-gray-700 text-white rounded"
                    />
                    <button
                        onClick={handleAssign}
                        className="w-full bg-green-600 py-2 text-white rounded mb-4"
                    >
                        Assign Prize
                    </button>
                    <button
                        onClick={handleLogout}
                        className="w-full bg-red-600 py-2 text-white rounded"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </>
    );
}