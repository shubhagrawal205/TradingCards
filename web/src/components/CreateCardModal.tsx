import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BinderPayload, CreateCardResponse } from '../types';
import { nuiPost } from '../nui';

type Props = {
  onClose: () => void;
  onCreated: (payload: BinderPayload) => void;
};

function looksLikeHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function CreateCardModal({ onClose, onCreated }: Props) {
  const [name, setName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [imageBroken, setImageBroken] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedName = name.trim();
  const trimmedUrl = imageUrl.trim();

  const validationError = useMemo(() => {
    if (!trimmedName) return 'Card name is required.';
    if (trimmedName.length > 80) return 'Name must be 80 characters or fewer.';
    if (!trimmedUrl) return 'Image URL is required.';
    if (!looksLikeHttpUrl(trimmedUrl)) return 'Enter a valid http:// or https:// image URL.';
    if (description.trim().length > 500) return 'Description must be 500 characters or fewer.';
    return null;
  }, [trimmedName, trimmedUrl, description]);

  const urlValid = looksLikeHttpUrl(trimmedUrl);

  useEffect(() => {
    setImageBroken(false);
  }, [trimmedUrl]);

  useEffect(() => {
    setError(null);
  }, [name, imageUrl, description]);

  const submit = useCallback(async () => {
    if (validationError) {
      setError(validationError);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = (await nuiPost('createCard', {
        name: trimmedName,
        imageUrl: trimmedUrl,
        description: description.trim() || undefined,
      })) as CreateCardResponse;

      if (!res || typeof res !== 'object') {
        setError('Unexpected response from game client.');
        return;
      }
      if (!res.ok) {
        setError(res.error || 'Could not create card.');
        return;
      }
      onCreated(res.binderData);
    } catch {
      setError('Network error — try again.');
    } finally {
      setLoading(false);
    }
  }, [validationError, trimmedName, trimmedUrl, description, onCreated]);

  return (
    <div className="tc-modal-overlay" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="tc-modal" role="dialog" aria-labelledby="tc-create-card-title">
        <header className="tc-modal-header">
          <div>
            <div className="tc-kicker">New</div>
            <h2 id="tc-create-card-title" className="tc-modal-title">
              Create trading card
            </h2>
          </div>
          <button type="button" className="tc-btn tc-btn-ghost" onClick={onClose} disabled={loading}>
            Cancel
          </button>
        </header>

        <div className="tc-modal-body">
          <label className="tc-field">
            <span className="tc-field-label">Card name *</span>
            <input
              className="tc-input tc-input-block"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Midnight Runner"
              maxLength={80}
              autoComplete="off"
            />
          </label>

          <label className="tc-field">
            <span className="tc-field-label">Image URL *</span>
            <input
              className="tc-input tc-input-block"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://…"
              autoComplete="off"
            />
          </label>

          <label className="tc-field">
            <span className="tc-field-label">Description</span>
            <textarea
              className="tc-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional flavor text"
              rows={3}
              maxLength={500}
            />
          </label>

          {urlValid ? (
            <div className="tc-create-preview">
              <span className="tc-field-label">Preview</span>
              <div className="tc-create-preview-frame rarity-custom">
                <div className="tc-card-media">
                  {!imageBroken ? (
                    <img
                      src={trimmedUrl}
                      alt=""
                      onError={() => {
                        setImageBroken(true);
                        setError('Image failed to load — check the URL.');
                      }}
                    />
                  ) : null}
                  <div className="tc-card-shine" />
                </div>
                <div className="tc-card-meta">
                  <div className="tc-card-name">{trimmedName || 'Untitled'}</div>
                  <div className="tc-card-rarity">player made</div>
                </div>
              </div>
            </div>
          ) : null}

          {error && <div className="tc-form-error">{error}</div>}
        </div>

        <footer className="tc-modal-footer">
          <button type="button" className="tc-btn tc-btn-primary" onClick={() => void submit()} disabled={loading}>
            {loading ? 'Creating…' : 'Create card'}
          </button>
        </footer>
      </div>
    </div>
  );
}
