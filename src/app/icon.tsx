import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: '#e8a020',
          borderRadius: 7,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 22 22"
          fill="none"
        >
          <rect x="3" y="2" width="13" height="17" rx="2" stroke="white" stroke-width="1.8" />
          <path d="M6 7h7M6 10.5h7M6 14h4.5" stroke="white" stroke-width="1.6" stroke-linecap="round" />
          <path d="M13 2v4h4" stroke="white" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
    ),
    { width: 32, height: 32 }
  );
}
