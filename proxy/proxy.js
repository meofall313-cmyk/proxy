/**
 * Netlify Function — URL Proxy
 * Deploy: Netlify → Add new site → Upload assets
 * File structure:
 *   netlify.toml (config)
 *   public/index.html (minimal, required by Netlify)
 *   functions/proxy.js  (this file)
 *
 * Endpoint: https://<site-name>.netlify.app/.netlify/functions/proxy?url=<encoded-target-url>
 */

exports.default = async (request, context) => {
  const url = new URL(request.url).searchParams.get('url');

  if (!url) {
    return Response.json(
      { error: 'Missing url parameter' },
      { status: 400 }
    );
  }

  if (!url.startsWith('https://')) {
    return Response.json(
      { error: 'Only HTTPS URLs are allowed' },
      { status: 400 }
    );
  }

  try {
    const resp = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 ' +
          'Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json',
      },
      redirect: 'follow',
    });

    const body = await resp.text();
    const contentType =
      resp.headers.get('Content-Type') || 'application/json';

    return new Response(body, {
      status: resp.status,
      headers: {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': '*',
      },
    });
  } catch (e) {
    return Response.json(
      { error: String(e), url: url },
      { status: 500 }
    );
  }
};
