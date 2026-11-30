import type { ChangeEventHandler, RefObject } from 'react';
import { THUMBNAIL_TYPES } from '../../shared/submission';

type Props = {
    name: string;
    subtitle: string;
    type: string;
    previewUrl: string | null;
    error?: string | null;
    fileInput: RefObject<HTMLInputElement | null>;
    onChange: ChangeEventHandler<HTMLInputElement>;
};

export function ApplicationThumbnailField({ name, subtitle, type, previewUrl, error, fileInput, onChange }: Props) {
    return <div className="join-field">
        <label htmlFor="thumbnail">Thumbnail / Profile Image</label>
        <input id="thumbnail" name="thumbnail" ref={fileInput} type="file" required accept={THUMBNAIL_TYPES.join(',')} aria-describedby={error ? 'image-help image-error' : 'image-help'} aria-invalid={Boolean(error)} onChange={onChange} />
        <p id="image-help" className="join-note">JPG, PNG, WebP or GIF, up to 10 MB. At least 1024px.{type === 'artist' && ' A portrait or silhouette is preferred.'}</p>
        {error && <p id="image-error" role="alert" className="join-error">{error}</p>}
        {previewUrl && <figure className="join-preview"><img src={previewUrl} alt="Selected directory image" /><figcaption>{name}{subtitle && <small>{subtitle}</small>}</figcaption></figure>}
    </div>;
}
