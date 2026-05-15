import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import api from '../../lib/axios';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading');
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) { setStatus('error'); return; }
    api.get(`/auth/verify-email/${token}`)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="text-center">
      {status === 'loading' && <Loader2 className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />}
      {status === 'success' && (
        <>
          <CheckCircle className="w-16 h-16 text-success-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-surface-900 mb-2">Email Verified!</h1>
          <p className="text-surface-500 mb-6">Your email has been verified. You can now sign in.</p>
          <Link to="/login" className="btn-primary inline-block">Go to Login</Link>
        </>
      )}
      {status === 'error' && (
        <>
          <XCircle className="w-16 h-16 text-danger-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-surface-900 mb-2">Verification Failed</h1>
          <p className="text-surface-500">The link is invalid or has expired.</p>
        </>
      )}
    </div>
  );
}
