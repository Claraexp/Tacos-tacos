import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      {/* Scan line effect */}
      <div className="scanlines fixed inset-0 pointer-events-none" />

      {/* Login Form */}
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-cyan-400 glow-strong tracking-wider mb-2">
            MEMORY ARCHIVE
          </h1>
          <p className="text-cyan-600 uppercase tracking-widest text-sm">
            Authentication Required
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="border-2 border-cyan-500/50 bg-black/60 backdrop-blur-sm p-8 space-y-6"
        >
          <div className="text-center mb-6">
            <h2 className="text-xl font-mono uppercase tracking-wider text-cyan-400">
              {isSignUp ? 'Create Account' : 'Access System'}
            </h2>
          </div>

          {/* Error Message */}
          {error && (
            <div className="border-2 border-red-500 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-sm text-cyan-400 uppercase tracking-wider mb-2">
              Email
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@archive.sys"
              required
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm text-cyan-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={loading}
              minLength={6}
            />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Processing...' : isSignUp ? 'Create Account' : 'Access Archive'}
          </Button>

          {/* Toggle Mode */}
          <div className="text-center pt-4 border-t-2 border-cyan-500/20">
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-sm text-cyan-500 hover:text-cyan-400 transition-colors uppercase tracking-wider"
              disabled={loading}
            >
              {isSignUp ? '← Back to Login' : 'Create New Account →'}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center text-cyan-600 text-xs uppercase tracking-widest">
          <p>Secure Access v1.0</p>
        </div>
      </div>
    </div>
  );
}
