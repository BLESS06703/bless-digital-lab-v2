import { useEffect, useRef, useState } from 'react';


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
  const [animationStyle, setAnimationStyle] = useState('cinematic');
  const [videoRatio, setVideoRatio] = useState('vertical');
  const [videoDuration, setVideoDuration] = useState('8');
  const [musicFile, setMusicFile] = useState(null);
  const [musicVolume, setMusicVolume] = useState(75);
  const [musicFadeIn, setMusicFadeIn] = useState('2');
  const [musicFadeOut, setMusicFadeOut] = useState('2');
  const [musicPreviewUrl, setMusicPreviewUrl] = useState('');
  const [previewMotion, setPreviewMotion] = useState(false);
  const musicPreviewRef = useRef(null);
  const musicPreviewUrlRef = useRef('');

  useEffect(() => {
    return () => {
      if (musicPreviewUrlRef.current) {
        URL.revokeObjectURL(musicPreviewUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (musicPreviewRef.current) {
      musicPreviewRef.current.volume = musicVolume / 100;
    }
  }, [musicVolume, musicPreviewUrl]);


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



  const exportAnimatedInvitation = async () => {
    const element = artworkRef.current;
    if (!element || exporting) return;

    if (
      typeof MediaRecorder === 'undefined' ||
      typeof HTMLCanvasElement === 'undefined' ||
      typeof HTMLCanvasElement.prototype.captureStream !== 'function'
    ) {
      setExportError(
        'Video recording is not supported by this browser. Try an updated Chrome browser.'
      );
      return;
    }

    setExporting('video');
    setExportError('');

    let canvasStream;
    let audioContext;
    let audioSource;
    let combinedStream;

    try {
      const { default: html2pdf } = await import('html2pdf.js');

      const sourceCanvas = await html2pdf()
        .set({
          margin: 0,
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: '#ffffff',
            logging: false
          }
        })
        .from(element)
        .toCanvas()
        .get('canvas');

      const videoCanvas = document.createElement('canvas');

      if (videoRatio === 'vertical') {
        videoCanvas.width = 1080;
        videoCanvas.height = 1920;
      } else {
        videoCanvas.width = 1920;
        videoCanvas.height = 1080;
      }

      const context = videoCanvas.getContext('2d');

      if (!context) {
        throw new Error('Canvas rendering is unavailable.');
      }

      canvasStream = videoCanvas.captureStream(30);

      const tracks = [...canvasStream.getVideoTracks()];

      // Optional background music is mixed into the actual video stream.
      if (musicFile) {
        const AudioContextClass =
          window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) {
          throw new Error('This browser does not support audio mixing.');
        }

        audioContext = new AudioContextClass();

        await audioContext.resume();

        const audioData = await musicFile.arrayBuffer();
        const decodedAudio = await audioContext.decodeAudioData(audioData);

        const destination = audioContext.createMediaStreamDestination();

        audioSource = audioContext.createBufferSource();
        audioSource.buffer = decodedAudio;
        audioSource.loop = true;

        const gain = audioContext.createGain();
        const targetVolume = musicVolume / 100;
        const exportDurationSeconds = Number(videoDuration);
        const fadeInSeconds = Math.min(
          Number(musicFadeIn),
          exportDurationSeconds / 2
        );
        const fadeOutSeconds = Math.min(
          Number(musicFadeOut),
          exportDurationSeconds / 2
        );
        const audioStartTime = audioContext.currentTime;

        gain.gain.setValueAtTime(
          fadeInSeconds > 0 ? 0 : targetVolume,
          audioStartTime
        );

        if (fadeInSeconds > 0) {
          gain.gain.linearRampToValueAtTime(
            targetVolume,
            audioStartTime + fadeInSeconds
          );
        }

        if (fadeOutSeconds > 0) {
          gain.gain.setValueAtTime(
            targetVolume,
            audioStartTime + exportDurationSeconds - fadeOutSeconds
          );

          gain.gain.linearRampToValueAtTime(
            0,
            audioStartTime + exportDurationSeconds
          );
        }

        audioSource.connect(gain);
        gain.connect(destination);

        tracks.push(...destination.stream.getAudioTracks());
      }

      combinedStream = new MediaStream(tracks);

      const mimeCandidates = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
        'video/mp4'
      ];

      const mimeType = mimeCandidates.find(type =>
        MediaRecorder.isTypeSupported(type)
      );

      const recorder = mimeType
        ? new MediaRecorder(combinedStream, {
            mimeType,
            videoBitsPerSecond: 4000000
          })
        : new MediaRecorder(combinedStream, {
            videoBitsPerSecond: 4000000
          });

      const chunks = [];

      const recordingComplete = new Promise((resolve, reject) => {
        recorder.ondataavailable = event => {
          if (event.data && event.data.size > 0) {
            chunks.push(event.data);
          }
        };

        recorder.onerror = () => {
          reject(new Error('The browser could not record this invitation.'));
        };

        recorder.onstop = () => {
          resolve(new Blob(chunks, {
            type: recorder.mimeType || mimeType || 'video/webm'
          }));
        };
      });

      const duration = Number(videoDuration) * 1000;
      const scaleRatio = Math.min(
        videoCanvas.width / sourceCanvas.width,
        videoCanvas.height / sourceCanvas.height
      );

      const artworkWidth = sourceCanvas.width * scaleRatio;
      const artworkHeight = sourceCanvas.height * scaleRatio;

      recorder.start(250);

      if (audioSource) {
        audioSource.start(0);
      }

      await new Promise(resolve => {
        const startedAt = performance.now();

        const drawFrame = now => {
          const progress = Math.min(1, (now - startedAt) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);

          let scale = 1;
          let verticalOffset = 0;

          if (animationStyle === 'cinematic') {
            scale = 1.12 - 0.12 * eased;
          } else if (animationStyle === 'romantic') {
            scale = 1.05 - 0.05 * eased;
          } else if (animationStyle === 'celebration') {
            scale = 1.18 - 0.18 * eased;
          } else if (animationStyle === 'royal') {
            scale = 1.08 - 0.08 * eased;
            verticalOffset = (1 - eased) * videoCanvas.height * 0.035;
          }

          context.fillStyle = '#15121b';
          context.fillRect(0, 0, videoCanvas.width, videoCanvas.height);

          const drawWidth = artworkWidth * scale;
          const drawHeight = artworkHeight * scale;

          const opacity = animationStyle === 'romantic'
            ? Math.min(1, progress * 2.5)
            : Math.min(1, progress * 3.5);

          context.globalAlpha = opacity;

          context.drawImage(
            sourceCanvas,
            (videoCanvas.width - drawWidth) / 2,
            (videoCanvas.height - drawHeight) / 2 + verticalOffset,
            drawWidth,
            drawHeight
          );

          context.globalAlpha = 1;

          const particleCount =
            animationStyle === 'celebration' ? 32 : 18;

          for (let i = 0; i < particleCount; i++) {
            const x = ((i * 97 + 43) % videoCanvas.width);
            const cycle = (progress * 1.3 + i * 0.071) % 1;
            const y = videoCanvas.height * (1 - cycle);
            const radius = 2 + (i % 3);

            let particleColor = '226,190,105';

            if (animationStyle === 'romantic') {
              particleColor = '235,166,188';
            } else if (animationStyle === 'celebration') {
              const hue = (i * 37 + progress * 360) % 360;
              particleColor = `hsl(${hue},85%,70%)`;
            }

            context.beginPath();
            context.arc(x, y, radius, 0, Math.PI * 2);

            context.fillStyle = animationStyle === 'celebration'
              ? particleColor
              : `rgba(${particleColor}, ${0.15 + 0.45 * Math.sin(cycle * Math.PI)})`;

            context.fill();
          }

          if (progress < 1) {
            requestAnimationFrame(drawFrame);
          } else {
            if (recorder.state === 'recording') recorder.stop();
            resolve();
          }
        };

        requestAnimationFrame(drawFrame);
      });

      const blob = await recordingComplete;

      if (!blob.size) {
        throw new Error('The video recording was empty.');
      }

      const safeName = (details.title || details.category || 'invitation')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'invitation';

      const extension = blob.type.includes('mp4') ? 'mp4' : 'webm';
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = `${safeName}-animated.${extension}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 3000);

    } catch (error) {
      console.error('Animated invitation export failed:', error);

      setExportError(
        error.message || 'Video export failed. Please try again.'
      );
    } finally {
      try {
        audioSource?.stop();
      } catch {
        // Audio may already have stopped.
      }

      canvasStream?.getTracks().forEach(track => track.stop());
      combinedStream?.getTracks().forEach(track => track.stop());

      if (audioContext && audioContext.state !== 'closed') {
        await audioContext.close();
      }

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
          <div className={`bdl-studio-preview${previewMotion ? " bdl-live-motion" : ""}`}>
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

              <button
                type="button"
                className="bdl-studio-video-button"
                disabled={Boolean(exporting)}
                onClick={exportAnimatedInvitation}
              >
                {exporting === 'video'
                  ? 'Recording video…'
                  : '▶ Create animated video'}
              </button>
            </div>

            <div className="bdl-video-controls">
              <h4>Animated video settings</h4>

              <button
                type="button"
                className="bdl-live-preview-toggle"
                aria-pressed={previewMotion}
                onClick={() => setPreviewMotion(value => !value)}
              >
                {previewMotion ? 'Ⅱ Pause motion preview' : '▶ Preview invitation motion'}
              </button>

              <label>
                Animation style
                <select
                  value={animationStyle}
                  onChange={e => setAnimationStyle(e.target.value)}
                  disabled={Boolean(exporting)}
                >
                  <option value="cinematic">Cinematic Gold</option>
                  <option value="romantic">Romantic Reveal</option>
                  <option value="celebration">Celebration Burst</option>
                  <option value="royal">Royal Achievement</option>
                </select>
              </label>

              <label>
                Video format
                <select
                  value={videoRatio}
                  onChange={e => setVideoRatio(e.target.value)}
                  disabled={Boolean(exporting)}
                >
                  <option value="vertical">Vertical · 9:16</option>
                  <option value="landscape">Landscape · 16:9</option>
                </select>
              </label>

              <label>
                Video duration
                <select
                  value={videoDuration}
                  onChange={e => setVideoDuration(e.target.value)}
                  disabled={Boolean(exporting)}
                >
                  <option value="6">6 seconds</option>
                  <option value="8">8 seconds</option>
                  <option value="12">12 seconds</option>
                </select>
              </label>

              <label>
                Optional background music
                <input
                  type="file"
                  accept="audio/*"
                  disabled={Boolean(exporting)}
                  onChange={e => {
                    const file = e.target.files?.[0] || null;

                    if (musicPreviewUrlRef.current) {
                      URL.revokeObjectURL(musicPreviewUrlRef.current);
                    }

                    const url = file ? URL.createObjectURL(file) : '';
                    musicPreviewUrlRef.current = url;
                    setMusicPreviewUrl(url);
                    setMusicFile(file);
                  }}
                />
              </label>

              {musicPreviewUrl && (
                <div className="bdl-music-preview">
                  <strong>Preview your background music</strong>
                  <audio
                    ref={musicPreviewRef}
                    controls
                    preload="metadata"
                    src={musicPreviewUrl}
                  />
                </div>
              )}

              <label>
                Music volume · {musicVolume}%
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={musicVolume}
                  disabled={Boolean(exporting)}
                  onChange={e => setMusicVolume(Number(e.target.value))}
                />
              </label>

              <label>
                Music fade-in
                <select
                  value={musicFadeIn}
                  onChange={e => setMusicFadeIn(e.target.value)}
                  disabled={Boolean(exporting)}
                >
                  <option value="0">No fade</option>
                  <option value="1">1 second</option>
                  <option value="2">2 seconds</option>
                  <option value="3">3 seconds</option>
                </select>
              </label>

              <label>
                Music fade-out
                <select
                  value={musicFadeOut}
                  onChange={e => setMusicFadeOut(e.target.value)}
                  disabled={Boolean(exporting)}
                >
                  <option value="0">No fade</option>
                  <option value="1">1 second</option>
                  <option value="2">2 seconds</option>
                  <option value="3">3 seconds</option>
                </select>
              </label>

              {musicFile && (
                <button
                  type="button"
                  className="bdl-video-remove-music"
                  onClick={() => {
                    if (musicPreviewUrlRef.current) {
                      URL.revokeObjectURL(musicPreviewUrlRef.current);
                    }
                    musicPreviewUrlRef.current = '';
                    setMusicPreviewUrl('');
                    setMusicFile(null);
                  }}
                  disabled={Boolean(exporting)}
                >
                  Remove music: {musicFile.name}
                </button>
              )}

              <p className="bdl-studio-note">
                Music is mixed into the downloaded video. Use audio files
                you own or have permission to use.
              </p>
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
