import { useRef, useState } from 'react';


const invitations = [
  {
    id: 'wedding',
    category: 'Wedding',
    theme: 'wedding',
    eyebrow: 'Together with their families',
    title: 'Grace & Daniel',
    subtitle: 'Request the pleasure of your company',
    date: '2026-06-28',
    time: '2:00 PM',
    venue: 'The Royal Gardens',
    location: 'Lilongwe, Malawi',
    footer: 'Two hearts. One journey. Forever.',
    detail: 'Elegant floral wedding invitation'
  },
  {
    id: 'birthday',
    category: 'Birthday',
    theme: 'birthday',
    eyebrow: "You're invited to",
    title: "Sophia's Birthday",
    subtitle: 'A celebration filled with joy',
    date: '2027-01-17',
    time: '4:00 PM',
    venue: 'The Celebration Hall',
    location: 'Lilongwe, Malawi',
    footer: "Let's make beautiful memories!",
    detail: 'Festive pink birthday invitation'
  },
  {
    id: 'graduation',
    category: 'Graduation',
    theme: 'graduation',
    eyebrow: 'A milestone worth celebrating',
    title: "Daniel's Graduation",
    subtitle: 'Join us to celebrate this achievement',
    date: '2027-01-31',
    time: '10:00 AM',
    venue: 'University Hall',
    location: 'Lilongwe, Malawi',
    footer: 'Dream. Achieve. Inspire.',
    detail: 'Navy and gold graduation invitation'
  },
  {
    id: 'engagement',
    category: 'Engagement',
    theme: 'engagement',
    eyebrow: 'A beautiful new beginning',
    title: 'Blessing & Anita',
    subtitle: 'Invite you to celebrate their engagement',
    date: '2027-02-14',
    time: '5:00 PM',
    venue: 'The Royal Gardens',
    location: 'Lilongwe, Malawi',
    footer: 'Love makes life beautiful.',
    detail: 'Romantic floral engagement invitation'
  }
];

const categories = ['All', 'Wedding', 'Birthday', 'Graduation', 'Engagement'];

function formatDate(value) {
  if (!value) return 'YOUR EVENT DATE';
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date).toUpperCase();
}

function InvitationArtwork({ invitation, elementRef }) {
  return (
    <div ref={elementRef} className={`bdl-invite-art ${invitation.theme}`}>
      <div className="bdl-invite-border">
        <span className="bdl-invite-decoration" aria-hidden="true">
          {invitation.theme === 'wedding' && '❀'}
          {invitation.theme === 'birthday' && '✦'}
          {invitation.theme === 'graduation' && '✧'}
          {invitation.theme === 'engagement' && '♡'}
        </span>
        <p className="bdl-invite-eyebrow">{invitation.eyebrow}</p>
        <h3>{invitation.title || 'Your Event Title'}</h3>
        <p className="bdl-invite-subtitle">{invitation.subtitle}</p>
        <div className="bdl-invite-divider"><span>✦</span></div>
        <p className="bdl-invite-date">{formatDate(invitation.date)}</p>
        <p className="bdl-invite-time">{invitation.time || 'YOUR EVENT TIME'}</p>
        <div className="bdl-invite-venue">
          <strong>{invitation.venue || 'Your venue'}</strong>
          <span>{invitation.location || 'Your location'}</span>
        </div>
        <p className="bdl-invite-footer">{invitation.footer}</p>
      </div>
    </div>
  );
}

function InvitationEditor({ invitation, onClose, onSubmit }) {
  const [details, setDetails] = useState({ ...invitation });
  const artworkRef = useRef(null);
  const [exporting, setExporting] = useState('');
  const [exportError, setExportError] = useState('');

  const exportInvitation = async (format) => {
    const element = artworkRef.current;
    if (!element || exporting) return;

    setExporting(format);
    setExportError('');

    try {
      const { default: html2pdf } = await import('html2pdf.js');

      const safeName = (details.title || details.category || 'invitation')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'invitation';

      const widthMm = element.offsetWidth * 25.4 / 96;
      const heightMm = element.offsetHeight * 25.4 / 96;

      const commonOptions = {
        margin: 0,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 3,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false
        }
      };

      if (format === 'png') {
        const canvas = await html2pdf()
          .set(commonOptions)
          .from(element)
          .toCanvas()
          .get('canvas');

        const link = document.createElement('a');
        link.download = `${safeName}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } else {
        await html2pdf()
          .set({
            ...commonOptions,
            filename: `${safeName}.pdf`,
            jsPDF: {
              unit: 'mm',
              format: [widthMm, heightMm],
              orientation: 'portrait'
            }
          })
          .from(element)
          .save();
      }
    } catch (error) {
      console.error('Invitation export failed:', error);
      setExportError('Export failed. Please try again.');
    } finally {
      setExporting('');
    }
  };

  const update = (field, value) => {
    setDetails(current => ({ ...current, [field]: value }));
  };

  const submit = (event) => {
    event.preventDefault();
    onSubmit(details);
  };

  return (
    <div className="bdl-studio-overlay" onMouseDown={event => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div className="bdl-studio-modal" role="dialog" aria-modal="true"
        aria-labelledby="bdl-studio-title">
        <div className="bdl-studio-header">
          <div>
            <span className="bdl-invitations-kicker">BLESS DIGITAL LAB STUDIO</span>
            <h2 id="bdl-studio-title">Customise your invitation</h2>
          </div>
          <button type="button" onClick={onClose}
            className="bdl-studio-close" aria-label="Close editor">×</button>
        </div>

        <div className="bdl-studio-layout">
          <div className="bdl-studio-preview">
            <InvitationArtwork
              invitation={details}
              elementRef={artworkRef}
            />
            <p>Live preview · {details.category}</p>

            <div className="bdl-studio-export-actions">
              <button
                type="button"
                disabled={Boolean(exporting)}
                onClick={() => exportInvitation('png')}
              >
                {exporting === 'png' ? 'Preparing PNG…' : '↓ Download PNG'}
              </button>

              <button
                type="button"
                disabled={Boolean(exporting)}
                onClick={() => exportInvitation('pdf')}
              >
                {exporting === 'pdf' ? 'Preparing PDF…' : '↓ Download PDF'}
              </button>
            </div>

            {exportError && (
              <p className="bdl-studio-export-error" role="alert">
                {exportError}
              </p>
            )}
          </div>

          <form className="bdl-studio-form" onSubmit={submit}>
            <label>
              Names or event title
              <input value={details.title}
                onChange={e => update('title', e.target.value)}
                required maxLength={65} />
            </label>

            <label>
              Invitation message
              <input value={details.subtitle}
                onChange={e => update('subtitle', e.target.value)}
                required maxLength={100} />
            </label>

            <label>
              Event date
              <input type="date" value={details.date}
                onChange={e => update('date', e.target.value)} required />
            </label>

            <label>
              Event time
              <input value={details.time}
                onChange={e => update('time', e.target.value)}
                placeholder="e.g. 2:00 PM" required maxLength={30} />
            </label>

            <label>
              Venue
              <input value={details.venue}
                onChange={e => update('venue', e.target.value)}
                required maxLength={80} />
            </label>

            <label>
              Location
              <input value={details.location}
                onChange={e => update('location', e.target.value)}
                required maxLength={80} />
            </label>

            <label>
              Closing message
              <input value={details.footer}
                onChange={e => update('footer', e.target.value)}
                maxLength={90} />
            </label>

            <button className="bdl-studio-submit" type="submit">
              Request this invitation →
            </button>
            <p className="bdl-studio-note">
              This is a design preview. Final artwork and pricing will be
              confirmed with Bless Digital Lab.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

function InvitationCard({ invitation, onPreview }) {
  return (
    <article className={`bdl-invite-card ${invitation.theme}`}>
      <InvitationArtwork invitation={invitation} />
      <div className="bdl-invite-card-info">
        <div>
          <span className="bdl-invite-category">{invitation.category}</span>
          <h4>{invitation.detail}</h4>
          <p>Personalised with your event details and preferred colours.</p>
        </div>
        <button type="button" className="bdl-invite-request"
          onClick={() => onPreview(invitation)}>
          Preview & customise <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
}

export default function InvitationGallery() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [editing, setEditing] = useState(null);

  const visibleInvitations = activeCategory === 'All'
    ? invitations
    : invitations.filter(item => item.category === activeCategory);

  const requestInvitation = (details) => {
    window.dispatchEvent(new CustomEvent('bdl:invitation-request', {
      detail: {
        ...details,
        designName: details.detail,
        serviceId: 'static-invitation'
      }
    }));
    setEditing(null);
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="bdl-invitations-section" id="invitations">
      <div className="bdl-invitations-heading">
        <span className="bdl-invitations-kicker">BLESS DIGITAL LAB · CREATIVE STUDIO</span>
        <h2>Invitations worth <span>remembering.</span></h2>
        <p>
          Explore our invitation concepts, customise your event details and
          request a personalised design.
        </p>
      </div>

      <div className="bdl-invitation-filters" aria-label="Filter invitation designs">
        {categories.map(category => (
          <button key={category} type="button"
            className={activeCategory === category ? 'active' : ''}
            onClick={() => setActiveCategory(category)}
            aria-pressed={activeCategory === category}>
            {category}
          </button>
        ))}
      </div>

      <div className="bdl-invitations-grid">
        {visibleInvitations.map(invitation => (
          <InvitationCard key={invitation.id} invitation={invitation}
            onPreview={setEditing} />
        ))}
      </div>

      <div className="bdl-invitations-bottom">
        <p>Have a different celebration in mind?</p>
        <a href="#quote">Let's create your invitation →</a>
      </div>

      {editing && (
        <InvitationEditor invitation={editing}
          onClose={() => setEditing(null)}
          onSubmit={requestInvitation} />
      )}
    </section>
  );
}
