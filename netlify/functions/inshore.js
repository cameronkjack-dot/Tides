exports.handler = async () => {
  try {
    const res = await fetch('https://weather.metoffice.gov.uk/specialist-forecasts/coast-and-sea/inshore-waters-forecast');
    const html = await res.text();
    const text = html.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,'\n').replace(/&amp;/g,'&').replace(/\n\s*\n+/g,'\n');
    const start = text.indexOf('Mull of Kintyre to Ardnamurchan Point (15)');
    const end = text.indexOf('The Minch (16)');
    const sec = text.slice(start, end);
    const issued = (text.match(/Issued at:[^\n]*/)||[''])[0];
    const warning = (sec.match(/(Strong winds are forecast|Gale warning[^\n]*|Strong wind warning)/)||[''])[0];
    const grab = (part) => {
      const o = {};
      ['Wind','Sea state','Weather','Visibility'].forEach(k => {
        const m = part.match(new RegExp(k + '\\n([^\\n]+)'));
        o[k] = m ? m[1].trim() : '';
      });
      return o;
    };
    const split = sec.indexOf('Outlook for the following 24 hours');
    const today = grab(sec.slice(0, split));
    const outlook = grab(sec.slice(split));
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ area: 'Mull of Kintyre to Ardnamurchan Point', issued, warning, today, outlook })
    };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: 'fetch failed' }) };
  }
};
