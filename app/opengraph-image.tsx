import { ImageResponse } from 'next/og';
import { SITE } from '@/src/lib/site';

export const alt = SITE.title;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          background: '#0c100f',
          color: '#f0ede5',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 30, color: '#929b95' }}>
          <div
            style={{ width: 16, height: 16, borderRadius: 8, marginRight: 18, background: '#b7dc58' }}
          />
          Full-stack developer
        </div>
        <div style={{ display: 'flex', maxWidth: 860, fontSize: 92, lineHeight: 1.08, letterSpacing: -3 }}>
          I build simple, reliable web apps.
        </div>
        <div style={{ display: 'flex', fontSize: 38 }}>{SITE.name}</div>
      </div>
    ),
    size
  );
}
