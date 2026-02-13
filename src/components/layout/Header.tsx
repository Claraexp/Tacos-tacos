import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';
import { useNavigate } from 'react-router-dom';

export function Header() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="border-b-2 border-cyan-500/30 bg-black/60 backdrop-blur-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-cyan-400 tracking-wider">
            MEMORY ARCHIVE
          </h1>
          <div className="h-6 w-px bg-cyan-500/30" />
          <div className="text-xs text-cyan-600 uppercase tracking-widest">
            Graph Navigation System
          </div>
        </div>

        {/* User Info & Actions */}
        <div className="flex items-center gap-4">
          {user && (
            <>
              <div className="text-sm text-cyan-500 font-mono">
                {user.email}
              </div>
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                Logout
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
