import { useState } from 'react';
import { Car, LogIn, AlertCircle } from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';

const AUTH_ERROR_MESSAGES = {
    'auth/invalid-credential': 'Correo o contraseña incorrectos.',
    'auth/user-not-found': 'No existe una cuenta con ese correo.',
    'auth/wrong-password': 'Contraseña incorrecta.',
    'auth/too-many-requests': 'Demasiados intentos. Intenta de nuevo en unos minutos.',
    'auth/invalid-email': 'El correo no tiene un formato válido.',
};

export default function LoginScreen({ auth }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!auth) {
            setError('Firebase no está configurado. Revisa las variables de entorno del proyecto.');
            return;
        }

        setSubmitting(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err) {
            setError(AUTH_ERROR_MESSAGES[err.code] || 'No se pudo iniciar sesión. Intenta nuevamente.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
            <div className="w-full max-w-sm">
                <div className="text-center mb-8">
                    <div className="inline-block p-4 bg-red-700 rounded-2xl shadow-lg mb-4">
                        <Car size={36} className="text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Royal Car</h1>
                    <p className="text-slate-500 text-sm mt-1">Gestión de Mantenimientos de Flota</p>
                </div>

                <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
                    {error && (
                        <div className="flex items-start gap-2 bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-100">
                            <AlertCircle size={16} className="mt-0.5 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Correo</label>
                        <input
                            required
                            type="email"
                            autoComplete="email"
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
                        <input
                            required
                            type="password"
                            autoComplete="current-password"
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-red-700 hover:bg-red-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg shadow-lg shadow-red-900/20 flex items-center justify-center gap-2 transition-colors"
                    >
                        <LogIn size={18} />
                        {submitting ? 'Ingresando…' : 'Ingresar'}
                    </button>
                </form>

                <p className="text-center text-xs text-slate-400 mt-6">
                    Las cuentas se crean desde Firebase Console (Authentication).
                </p>
            </div>
        </div>
    );
}
