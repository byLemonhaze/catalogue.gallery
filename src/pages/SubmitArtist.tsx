import { useEffect, useRef } from 'react';
import { ApplicationThumbnailField } from '../components/ApplicationThumbnailField';
import { ApplicationWebsiteField } from '../components/ApplicationWebsiteField';
import { SiteLink } from '../components/SiteLink';
import { useApplicationForm } from '../hooks/useApplicationForm';
import '../edition-reader.css';

export function SubmitArtist() {
    const { formData, setFormData, thumbnailFile, imageError, fieldErrors, fileInput, embedCheck, isSubmitting, status, submitDisabled, handleFileChange, handleSubmit } = useApplicationForm();
    const isArtist = formData.type === 'artist';
    const confirmationHeading = useRef<HTMLHeadingElement>(null);
    useEffect(() => {
        if (status?.type === 'success') confirmationHeading.current?.focus();
    }, [status]);

    if (status?.type === 'success') return <main id="main-content" className="join-directory">
        <div className="join-intro join-confirmation">
            <h1 ref={confirmationHeading} tabIndex={-1} aria-describedby="review-next-step">Application <em>received.</em></h1>
            <p id="review-next-step" className="join-description">Thank you for applying. Our editors will review your website and email their decision to <strong>{status.email}</strong>.</p>
            <SiteLink className="solid-link" data-relief="action" to="/artists/">Browse the directory</SiteLink>
        </div>
    </main>;

    return <main id="main-content" className="join-directory">
        <div className="join-intro">
            <h1>Join the <em>directory</em></h1>
            <p className="join-description">CATALOGUE takes visitors directly into artists’ and galleries’ own websites. Submit yours for editorial review.</p>
            <details className="join-requirements">
                <summary>{isArtist ? 'Artist' : 'Gallery'} requirements</summary>
                {isArtist ? <ul>
                    <li>Apply with a personal website on your own domain. Social profiles, marketplace pages and link-in-bio pages alone do not qualify.</li>
                    <li>Include a bio, exhibitions or highlights that give visitors context for your practice. Your site can also link to marketplaces and social accounts.</li>
                </ul> : <ul>
                    <li>Represent an established platform or curated gallery.</li>
                    <li>Describe your curatorial mission and approach to preservation.</li>
                    <li>Show a cohesive visual identity that puts the art first.</li>
                </ul>}
                <p>Your website must allow embedding on catalogue.gallery.</p>
            </details>
        </div>
        <form className="join-form" noValidate onSubmit={handleSubmit}>
            <fieldset disabled={isSubmitting}>
                <legend>Application</legend>
                <div role="group" aria-label="Application type" className="join-types">
                    {(['artist', 'gallery'] as const).map(type => <button key={type} type="button" aria-pressed={formData.type === type} onClick={() => setFormData({ ...formData, type })}>{type === 'artist' ? 'Artist' : 'Gallery'}</button>)}
                    <span>Collector <small>coming soon</small></span>
                </div>
                <p className="join-note">All fields are required.</p>
                <div className="join-field">
                    <label htmlFor="applicant-name">{isArtist ? 'Artist Name' : 'Gallery Name'}</label>
                    <input id="applicant-name" name="name" type="text" required autoComplete={isArtist ? 'name' : 'organization'} value={formData.name} aria-invalid={!!fieldErrors.name} aria-describedby={fieldErrors.name ? 'applicant-name-error' : undefined} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder={isArtist ? 'Your public artist name' : 'Your gallery name'} />
                    {fieldErrors.name && <p className="join-error" id="applicant-name-error">{fieldErrors.name}</p>}
                </div>
                <div className="join-field">
                    <div className="join-label-line"><label htmlFor="subtitle">Subtitle</label><small>{formData.subtitle.length}/35</small></div>
                    <input id="subtitle" name="subtitle" type="text" required maxLength={35} value={formData.subtitle} aria-invalid={!!fieldErrors.subtitle} aria-describedby={fieldErrors.subtitle ? 'subtitle-error' : undefined} onChange={e => setFormData({ ...formData, subtitle: e.target.value })} placeholder={isArtist ? 'A few words about your practice' : 'A few words about your gallery'} />
                    {fieldErrors.subtitle && <p className="join-error" id="subtitle-error">{fieldErrors.subtitle}</p>}
                </div>
                <ApplicationWebsiteField value={formData.websiteUrl} onChange={websiteUrl => setFormData({ ...formData, websiteUrl })} check={embedCheck} error={fieldErrors.websiteUrl} />
                <div className="join-field">
                    <label htmlFor="contact-email">Contact Email</label>
                    <input id="contact-email" name="email" type="email" required autoComplete="email" value={formData.email} aria-invalid={!!fieldErrors.email} aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="you@your-domain.com" />
                    {fieldErrors.email && <p className="join-error" id="contact-email-error">{fieldErrors.email}</p>}
                </div>
                <ApplicationThumbnailField name={formData.name} subtitle={formData.subtitle} type={formData.type} thumbnailFile={thumbnailFile} error={imageError} fileInput={fileInput} onChange={handleFileChange} />
            </fieldset>
            {status && <p role="alert" className="join-error">{status.message}</p>}
            <button className="join-send" type="submit" disabled={submitDisabled}>{isSubmitting ? 'Sending…' : 'Submit Application'} <span aria-hidden="true">↗</span></button>
        </form>
    </main>;
}
