import { Head, router } from '@inertiajs/react';
import React, { useState } from 'react';

export default function AdminLogin() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = () => {
        router.post('/admin/login', { username, password });
    };

    return (
        <>
            <Head title="Admin Login" />
            <div className="flex min-h-screen items-center justify-center">
                <div className="w-full max-w-md p-8 bg-gray-800 rounded-lg">
                    <h2 className="text-2xl font-bold text-white mb-6">Admin Login</h2>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Username"
                        className="w-full mb-4 p-2 bg-gray-700 text-white rounded"
                    />
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        className="w-full mb-4 p-2 bg-gray-700 text-white rounded"
                    />
                    <button
                        onClick={handleSubmit}
                        className="w-full bg-blue-600 py-2 text-white rounded"
                    >
                        Login
                    </button>
                </div>
            </div>
        </>
    );
}