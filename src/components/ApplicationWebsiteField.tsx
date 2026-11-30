import type { useEmbedCheck } from '../hooks/useEmbedCheck';

type Props = {
    value: string;
    onChange: (value: string) => void;
    check: ReturnType<typeof useEmbedCheck>;
    error?: string;
};

export function ApplicationWebsiteField({ value, onChange, check, error }: Props) {
    const invalid = Boolean(error) || check.status === 'blocked' || check.status === 'invalid';
    return <div className="join-field">
        <label htmlFor="website-url">Website URL</label>
        <input id="website-url" name="websiteUrl" type="url" autoComplete="url" required aria-describedby="embed-status" aria-invalid={invalid}
            value={value} onChange={e => onChange(e.target.value)} placeholder="https://your-domain.com"
            onBlur={() => { if (check.status === 'blocked' || check.status === 'unknown') check.recheck(); }} />
        <p id="embed-status" className={invalid ? 'join-error' : 'join-note'} role="status">{error || check.message}</p>
    </div>;
}
