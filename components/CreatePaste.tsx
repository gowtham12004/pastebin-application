
import React, { useState } from 'react';
import { pasteService } from '../services/pasteService';
import { CreatePasteResponse } from '../types';

const CreatePaste: React.FC = () => {
  const [content, setContent] = useState('');
  const [ttl, setTtl] = useState<string>('');
  const [maxViews, setMaxViews] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreatePasteResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const response = await pasteService.createPaste({
        content,
        ttl_seconds: ttl ? parseInt(ttl, 10) : undefined,
        max_views: maxViews ? parseInt(maxViews, 10) : undefined,
      });
      setResult(response);
      setContent('');
      setTtl('');
      setMaxViews('');
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('URL copied to clipboard!');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Create a New Paste</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
              Paste Content
            </label>
            <textarea
              id="content"
              required
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-mono text-sm"
              placeholder="Paste your text here..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="ttl" className="block text-sm font-medium text-gray-700 mb-2">
                Expiration (seconds) - <span className="text-gray-400">Optional</span>
              </label>
              <input
                type="number"
                id="ttl"
                min="1"
                value={ttl}
                onChange={(e) => setTtl(e.target.value)}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="e.g. 3600"
              />
            </div>
            <div>
              <label htmlFor="maxViews" className="block text-sm font-medium text-gray-700 mb-2">
                Max Views - <span className="text-gray-400">Optional</span>
              </label>
              <input
                type="number"
                id="maxViews"
                min="1"
                value={maxViews}
                onChange={(e) => setMaxViews(e.target.value)}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="e.g. 5"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Paste'}
          </button>
        </form>
      </div>

      {result && (
        <div className="bg-green-50 rounded-xl shadow-sm border border-green-200 p-6 animate-in slide-in-from-bottom duration-500">
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-green-900">Paste Created Successfully!</h3>
          </div>
          <div className="flex items-center space-x-4 bg-white p-4 rounded-lg border border-green-100">
            <code className="text-sm font-mono text-indigo-600 flex-grow break-all">{result.url}</code>
            <button
              onClick={() => copyToClipboard(result.url)}
              className="flex-shrink-0 bg-indigo-50 text-indigo-700 px-4 py-2 rounded font-medium hover:bg-indigo-100 transition-colors"
            >
              Copy URL
            </button>
          </div>
          <p className="mt-4 text-sm text-green-700">
            Share this link with others. Remember, this paste may expire or have a view limit!
          </p>
        </div>
      )}
    </div>
  );
};

export default CreatePaste;
