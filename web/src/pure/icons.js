const paths={
 voice:'<path d="M3 16v-4a9 9 0 0 1 18 0v4M3 12h4v8H5a2 2 0 0 1-2-2zm18 0h-4v8h2a2 2 0 0 0 2-2z"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
 spark:'<path d="M10 3c1.2 5.9 2.5 7.5 8 9-5.5 1.4-6.8 3-8 9-1.4-6-2.6-7.6-8-9 5.4-1.5 6.6-3.1 8-9ZM19 2v6m-3-3h6m-3 12v4m-2-2h4"/>',
 leaf:'<path d="M3 21c3-5 6-8.2 12-11M6 18C-1 6 14 6 20 3c1 10-1 18-11 16"/>',
 house:'<path d="M2 10c3-.5 7-3.7 10-7 3 3.3 7 6.5 10 7M3 12h18M6 12v8m12-8v8M3 20h18M10 20v-5h4v5"/>',
 aperture:'<circle cx="12" cy="12" r="9.3"/><path d="m6 5 6 10m3.8-11.2-6 10.4M21 12H10m8 7L12 9M8 20l6-10M3 12h11"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.65"/>',
 xr:'<path d="M7 5h10c2 0 3 1 3.4 3l1.2 7c.4 2-1.1 3.8-3 3.8H16c-1.7 0-2.7-2.7-4-2.7s-2.3 2.7-4 2.7H5.4a3 3 0 0 1-3-3.8l1.2-7C4 6 5 5 7 5Z"/><circle cx="8" cy="12" r="1.8"/><circle cx="16" cy="12" r="1.8"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M11 11h1v5h1M12 7.4v.2"/>',
 next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',
 up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 walk:'<circle cx="14" cy="4" r="1.6"/><path d="m7 12 1-3 4-2 3 4 3 1m-6-5-1.4 7 4.4 3v4m-5-7-1 4-3 3"/>',
 rise:'<path d="M3 16 12 11l9 5-9 5-9-5Zm9-8V2m-3 3 3-3 3 3"/>',
 door:'<path d="M13 5V3H4v18h9v-2m-3-7h11m-4-4 4 4-4 4"/>',
 eye:'<path d="M2 12c5-9 15-9 20 0-5 9-15 9-20 0Z"/><circle cx="12" cy="12" r="3"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 arrow:'<path d="M3 12h18m-6-6 6 6-6 6"/>',
 play:'<path d="M6 4 20 12 6 20Z"/>',pause:'<path d="M8 5v14m8-14v14"/>',
 chart:'<path d="M4 20V9m5 11V4m6 16v-6m5 6V7"/>',
 route:'<path d="M5 6h11c6 0 6 6 1 6H7c-5 0-5 6 1 6h10"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>'
}
export const icon=name=>'<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.72" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'
export const drawIcons=(root=document)=>root.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon)})
