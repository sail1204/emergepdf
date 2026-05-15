import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'EmergePDF — Free PDF Tools Online';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#ffffff',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, sans-serif',
          padding: '60px',
        }}
      >
        {/* Wordmark */}
        <div
          style={{
            fontSize: 72,
            fontWeight: 700,
            color: '#6366f1',
            letterSpacing: '-2px',
            marginBottom: 16,
          }}
        >
          EmergePDF
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: 36,
            fontWeight: 500,
            color: '#1e293b',
            marginBottom: 48,
          }}
        >
          Free PDF Tools Online
        </div>

        {/* Tool pills */}
        <div
          style={{
            display: 'flex',
            gap: 16,
            marginBottom: 56,
          }}
        >
          {['Split', 'Merge', 'Compress', 'PDF to Word', 'Fill PDF'].map((tool) => (
            <div
              key={tool}
              style={{
                background: '#f1f5f9',
                color: '#475569',
                fontSize: 22,
                fontWeight: 500,
                padding: '10px 24px',
                borderRadius: 100,
              }}
            >
              {tool}
            </div>
          ))}
        </div>

        {/* Trust line */}
        <div
          style={{
            fontSize: 20,
            color: '#94a3b8',
            letterSpacing: '0.5px',
          }}
        >
          No signup · Files never stored · 100% private
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
