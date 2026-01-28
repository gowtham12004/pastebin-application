
import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { pasteService } from '../services/pasteService';
import { PasteResponse } from '../types';

const ViewPaste: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const [paste, setPaste] = useState<PasteResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Simulation of header based deterministic time for testing
  const testNowMs = searchParams.get('test_now_ms');

  useEffect(() => {
    const fetchPaste = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await pasteService.getPasteApi(id, testNowMs);
        setPaste(data);
      } catch (err: any) {
        if (err.message === '404') {
          setError('404: Paste not found, expired, or view limit exceeded.');
        } else {
          setError(err.message || 'Failed to load paste');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPaste();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, testNowMs]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8 text-center space-y-4 animate-in zoom-in duration-300">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Unavailable</h2>
        <p className="text-gray-500 max-w-md mx-auto">{error}</p>
        <div className="pt-4">
          <a href="/" className="text-indigo-600 hover:text-indigo-800 font-medium">Create a New Paste</a>
        </div>
      </div>
    );
  }

  if (!paste) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4 text-xs font-medium uppercase tracking-wider text-gray-500">
            {paste.expires_at && (
              <span className="flex items-center space-x-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Expires: {new Date(paste.expires_at).toLocaleString()}</span>
              </span>
            )}
            {paste.remaining_views !== null && (
              <span className="flex items-center space-x-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span>Remaining Views: {paste.remaining_views}</span>
              </span>
            )}
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(paste.content);
              alert('Content copied!');
            }}
            className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-md hover:bg-indigo-100 transition-colors"
          >
            Copy Raw
          </button>
        </div>
        <div className="p-6 overflow-x-auto">
          <pre className="font-mono text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
            {paste.content}
          </pre>
        </div>
      </div>

      <div className="flex justify-center">
        <a href="/" className="text-sm font-medium text-gray-500 hover:text-indigo-600">
          &larr; Create another paste
        </a>
      </div>
    </div>
  );
};

export default ViewPaste;
