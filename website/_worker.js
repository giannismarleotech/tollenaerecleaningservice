// Centraal beheer van de gepubliceerde pagina's. Statische bestanden en
// de oorspronkelijke pagina's blijven als terugval beschikbaar op Pages.
const dashboard='https://cleaning-beheer.giannismarleotech.workers.dev'
const site='tcs'
const routes=new Set(["/","/onswerk/","/projects-8/","/overons/","/gratis-offerte/","/onzediensten/","/book-online/","/service-page/ramen-wassen/"])
export default {
  async fetch(request,env){
    const u=new URL(request.url)
    if(!['GET','HEAD'].includes(request.method))return new Response('Methode niet toegelaten.',{status:405,headers:{Allow:'GET, HEAD'}})
    if(/^\/(beheer|dashboard)\/?$/.test(u.pathname))return Response.redirect(dashboard+'/',302)
    const page=u.pathname.replace(/\/index\.html$/,'/').replace(/\.html$/,'').replace(/\/?$/,'/')
    if(!routes.has(page))return env.ASSETS.fetch(request)
    if(page!==u.pathname){
      u.pathname=page
      return Response.redirect(u.href,308)
    }
    try{
      const response=await fetch(dashboard+'/render/'+site+page,{method:request.method,redirect:'manual',signal:AbortSignal.timeout(7000)})
      if(response.ok&&response.headers.get('X-Cleaning-Site')===site){
        const headers=new Headers({
          'Content-Type':'text/html; charset=utf-8',
          'Cache-Control':'no-store',
          'X-Robots-Tag':'noindex, nofollow',
          'Referrer-Policy':'strict-origin-when-cross-origin',
          'X-Content-Type-Options':'nosniff',
          'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
          'X-Site-Version':response.headers.get('X-Site-Version')||'0',
          'X-Cleaning-Site':site
        })
        if(!u.hostname.endsWith('.pages.dev')&&!u.hostname.endsWith('.workers.dev'))headers.delete('X-Robots-Tag')
        const live=new Response(request.method==='HEAD'?null:response.body,{headers})
        if(page!=='/'||request.method!=='GET'||Date.now()>=Date.parse('2027-01-03T23:00:00Z'))return live
        return new HTMLRewriter().on("body",{element(el){el.append('<script defer src="/feest26.js"></script>',{html:true})}}).transform(live)
      }
    }catch{ /* Gebruik de statische kopie als de beheerdienst niet reageert. */ }
    const original=await env.ASSETS.fetch(request)
    const fallback=new Response(original.body,original)
    fallback.headers.set('X-Cleaning-Fallback','static')
    fallback.headers.set('Cache-Control','no-store')
    return fallback
  }
}
