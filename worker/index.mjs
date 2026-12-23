// De Worker gebruikt dezelfde HTML en afbeeldingen als de gekoppelde Pages-site.
const origin = 'https://tollenaerecleaningservice.pages.dev';

export default {
  async fetch(request) {
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response('Methode niet toegestaan', {
        status: 405,
        headers: { Allow: 'GET, HEAD' }
      });
    }
    const url = new URL(request.url);
    const destination = new URL(origin);
    destination.pathname = url.pathname;
    const headers = new Headers();
    for (const key of ['accept', 'if-none-match', 'if-modified-since', 'range']) {
      if (request.headers.has(key)) headers.set(key, request.headers.get(key));
    }
    const res = await fetch(destination, { method:request.method, headers, redirect:'manual' });
    const output = new Headers(res.headers);
    output.delete('set-cookie');
    output.set('X-Robots-Tag','noindex, nofollow');
    output.set('X-Content-Type-Options','nosniff');
    if (output.has('location')) {
      const redirect = new URL(output.get('location'), destination);
      if (redirect.origin !== origin || redirect.pathname.startsWith('//')) {
        return new Response('Ongeldige omleiding', {status:502});
      }
      url.pathname = redirect.pathname;
      output.set('location', url.href);
    }
    return new Response(res.body, { status:res.status, headers:output });
  }
};
