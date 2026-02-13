import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function SetupPage() {
  const [showInstructions, setShowInstructions] = useState(false);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      {/* Scan line effect */}
      <div className="scanlines fixed inset-0 pointer-events-none" />

      {/* Header */}
      <div className="text-center mb-12 relative z-10">
        <h1 className="text-6xl font-bold mb-4 text-cyan-400 glow-strong tracking-wider">
          MEMORY ARCHIVE
        </h1>
        <p className="text-xl text-cyan-600 uppercase tracking-widest">
          Graph-Based Memory Navigation System
        </p>
        <div className="mt-4 h-px w-64 mx-auto bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
      </div>

      {/* Status Grid */}
      <div className="grid grid-cols-3 gap-4 mb-8 w-full max-w-2xl">
        <div className="border-2 border-cyan-500/50 p-4 bg-black/30 backdrop-blur-sm">
          <div className="text-xs text-cyan-600 mb-1 uppercase tracking-wider">System</div>
          <div className="text-2xl text-cyan-400 font-bold">Ready</div>
        </div>
        <div className="border-2 border-red-500/50 p-4 bg-black/30 backdrop-blur-sm">
          <div className="text-xs text-red-600 mb-1 uppercase tracking-wider">Database</div>
          <div className="text-2xl text-red-400 font-bold">Offline</div>
        </div>
        <div className="border-2 border-cyan-500/50 p-4 bg-black/30 backdrop-blur-sm">
          <div className="text-xs text-cyan-600 mb-1 uppercase tracking-wider">Status</div>
          <div className="text-2xl text-amber-400 font-bold">Setup</div>
        </div>
      </div>

      {/* Main Setup Card */}
      <div className="border-2 border-cyan-500/50 bg-black/60 backdrop-blur-sm p-8 max-w-2xl w-full">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-mono uppercase tracking-wider text-cyan-400 mb-2">
            Configuration Required
          </h2>
          <p className="text-cyan-100/70 text-sm">
            Supabase database connection not detected
          </p>
        </div>

        {/* Instructions */}
        <div className="space-y-6">
          <div className="border-2 border-cyan-500/20 bg-cyan-500/5 p-6">
            <h3 className="text-cyan-400 uppercase tracking-wider mb-4 text-sm font-bold">
              Setup Instructions
            </h3>
            <ol className="space-y-4 text-sm text-cyan-100/70">
              <li className="flex items-start gap-3">
                <span className="text-cyan-500 font-mono font-bold shrink-0">1.</span>
                <div>
                  <div className="font-mono text-cyan-400 mb-1">Create Supabase Project</div>
                  <div>
                    Go to{' '}
                    <a
                      href="https://supabase.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:text-cyan-300 underline"
                    >
                      supabase.com
                    </a>{' '}
                    and create a new project
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-500 font-mono font-bold shrink-0">2.</span>
                <div>
                  <div className="font-mono text-cyan-400 mb-1">Run Database Migration</div>
                  <div>
                    Open Supabase SQL Editor and run the migration from:{' '}
                    <code className="text-cyan-400 bg-cyan-900/30 px-1">
                      supabase/migrations/001_initial_schema.sql
                    </code>
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-500 font-mono font-bold shrink-0">3.</span>
                <div>
                  <div className="font-mono text-cyan-400 mb-1">Create Storage Bucket</div>
                  <div>
                    In Supabase Storage, create a public bucket named{' '}
                    <code className="text-cyan-400 bg-cyan-900/30 px-1">memories</code>
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-500 font-mono font-bold shrink-0">4.</span>
                <div>
                  <div className="font-mono text-cyan-400 mb-1">Get Your Credentials</div>
                  <div>Go to Settings → API in Supabase Dashboard</div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-500 font-mono font-bold shrink-0">5.</span>
                <div>
                  <div className="font-mono text-cyan-400 mb-1">Update .env File</div>
                  <div>
                    Add your credentials to{' '}
                    <code className="text-cyan-400 bg-cyan-900/30 px-1">.env</code>:
                  </div>
                  <div className="mt-2 p-3 bg-black/50 border border-cyan-500/20 font-mono text-xs">
                    <div className="text-cyan-500">VITE_SUPABASE_URL=https://your-project.supabase.co</div>
                    <div className="text-cyan-500">VITE_SUPABASE_ANON_KEY=your-anon-key</div>
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-500 font-mono font-bold shrink-0">6.</span>
                <div>
                  <div className="font-mono text-cyan-400 mb-1">Reload Page</div>
                  <div>After updating .env, reload this page</div>
                </div>
              </li>
            </ol>
          </div>

          {/* Documentation Link */}
          <div className="text-center pt-4 border-t-2 border-cyan-500/20">
            <p className="text-xs text-cyan-600 mb-3 uppercase tracking-wider">
              Need detailed instructions?
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => window.open('README.md', '_blank')}
            >
              View Documentation
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 text-center text-cyan-600 text-xs uppercase tracking-widest">
        <p>Memory Archive v0.1.0 • Awaiting Database Connection</p>
      </div>
    </div>
  );
}
