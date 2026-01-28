
import { Paste, CreatePasteRequest, CreatePasteResponse, PasteResponse } from '../types';

const STORAGE_KEY = 'pastebin_lite_pastes';

/**
 * Utility to generate a unique ID for pastes
 */
const generateId = () => Math.random().toString(36).substring(2, 10);

/**
 * Gets current time, supporting the deterministic x-test-now-ms header simulation
 */
const getCurrentTime = (testNowMs?: string | null): number => {
  if (testNowMs) {
    const parsed = parseInt(testNowMs, 10);
    if (!isNaN(parsed)) return parsed;
  }
  return Date.now();
};

/**
 * Local storage abstraction to act as a persistence layer
 */
const getStoredPastes = (): Paste[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const savePastes = (pastes: Paste[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pastes));
};

/**
 * API Simulation Service
 */
export const pasteService = {
  healthCheck: async () => {
    // In a real app, this would check DB connectivity
    return { ok: true };
  },

  createPaste: async (req: CreatePasteRequest): Promise<CreatePasteResponse> => {
    if (!req.content || req.content.trim() === '') {
      throw new Error('Content is required and must be a non-empty string');
    }

    if (req.ttl_seconds !== undefined && req.ttl_seconds < 1) {
      throw new Error('ttl_seconds must be an integer >= 1');
    }

    if (req.max_views !== undefined && req.max_views < 1) {
      throw new Error('max_views must be an integer >= 1');
    }

    const id = generateId();
    const newPaste: Paste = {
      id,
      content: req.content,
      createdAt: Date.now(),
      ttlSeconds: req.ttl_seconds,
      maxViews: req.max_views,
      currentViews: 0,
    };

    const pastes = getStoredPastes();
    pastes.push(newPaste);
    savePastes(pastes);

    const baseUrl = window.location.origin + window.location.pathname;
    return {
      id,
      url: `${baseUrl}#/p/${id}`,
    };
  },

  getPasteApi: async (id: string, testNowMs?: string | null): Promise<PasteResponse> => {
    const pastes = getStoredPastes();
    const index = pastes.findIndex((p) => p.id === id);

    if (index === -1) {
      throw new Error('404');
    }

    const paste = pastes[index];
    const now = getCurrentTime(testNowMs);

    // Check TTL
    if (paste.ttlSeconds) {
      const expiryTime = paste.createdAt + paste.ttlSeconds * 1000;
      if (now >= expiryTime) {
        throw new Error('404');
      }
    }

    // Check Max Views
    if (paste.maxViews && paste.currentViews >= paste.maxViews) {
      throw new Error('404');
    }

    // Increment views (successful fetch)
    paste.currentViews += 1;
    savePastes(pastes);

    return {
      content: paste.content,
      remaining_views: paste.maxViews ? paste.maxViews - paste.currentViews : null,
      expires_at: paste.ttlSeconds ? new Date(paste.createdAt + paste.ttlSeconds * 1000).toISOString() : null,
    };
  },

  getPasteHtml: async (id: string, testNowMs?: string | null): Promise<string> => {
    // This is essentially the same as the API fetch but returns just the content
    // and satisfies the HTML route requirement.
    const res = await pasteService.getPasteApi(id, testNowMs);
    return res.content;
  },
};
