
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const ip = req.headers['x-forwarded-for']
      ?.split(',')[0]
      ?.trim();

    const country = req.headers['x-vercel-ip-country'] || null;
    const region = req.headers['x-vercel-ip-country-region'] || null;
    const city = req.headers['x-vercel-ip-city']
      ? decodeURIComponent(req.headers['x-vercel-ip-city'])
      : null;

    const ua = req.headers['user-agent'] || '';

    const device = /mobile|android|iphone/i.test(ua)
      ? 'Mobile'
      : /tablet|ipad/i.test(ua)
      ? 'Tablet'
      : 'Desktop';

    const browser = /Edg\//.test(ua)
      ? 'Edge'
      : /Chrome\//.test(ua)
      ? 'Chrome'
      : /Firefox\//.test(ua)
      ? 'Firefox'
      : /Safari\//.test(ua)
      ? 'Safari'
      : 'Other';

    const operating_system = /Windows/i.test(ua)
      ? 'Windows'
      : /Android/i.test(ua)
      ? 'Android'
      : /iPhone|iPad|iPod/i.test(ua)
      ? 'iOS'
      : /Mac OS/i.test(ua)
      ? 'macOS'
      : /Linux/i.test(ua)
      ? 'Linux'
      : 'Other';

    const { page_path, referrer } = req.body || {};

    const response = await fetch(
      `${process.env.SUPABASE_URL}/rest/v1/visitor_logs`,
      {
        method: 'POST',
        headers: {
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({
          ip_address: ip || null,
          country,
          region,
          city,
          device,
          browser,
          operating_system,
          page_path: String(page_path || '/').slice(0, 500),
          referrer: String(referrer || '').slice(0, 1000) || null,
          user_agent: ua.slice(0, 2000)
        })
      }
    );

    if (!response.ok) {
      throw new Error(await response.text());
    }

    return res.status(200).json({ success: true });

  } catch (error) {
    console.error('Visitor tracking error:', error);
    return res.status(500).json({ error: 'Tracking failed' });
  }
}
